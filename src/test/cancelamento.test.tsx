import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  dono: false,
  status: "agendado",
  error: false,
  update: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));
vi.mock("@/components/Header", () => ({ Header: () => null }));
vi.mock("@/hooks/useAuth", () => ({
  soDigitos: (value: string) => value,
  useAuth: () => ({ user: { id: "cliente-teste" }, perfil: { nome: "Teste", apelido: "Teste", whatsapp: "71900000000" }, dono: state.dono, carregando: false }),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      let mutation = false;
      const chain = {
        select: () => chain,
        eq: () => chain,
        gte: () => chain,
        neq: () => chain,
        order: () => chain,
        limit: () => chain,
        update: (value: { status: string }) => {
          mutation = true;
          state.update(value);
          if (!state.error) state.status = value.status;
          return chain;
        },
        then: (resolve: (value: unknown) => unknown) => resolve(mutation
          ? { data: state.error ? null : [{ id: "agendamento-teste" }], error: state.error ? { message: "Falha" } : null }
          : { data: table === "agendamentos" ? [{ id: "agendamento-teste", cliente_id: "cliente-teste", cliente_nome: "Teste", cliente_whatsapp: "71900000000", servico_nome: "Social", preco: 30, inicio: "2026-12-10T10:00:00-03:00", status: state.status }] : [] }),
      };
      return chain;
    },
  },
}));

import { Route } from "@/routes/conta";

function mount() {
  const Component = Route.options.component;
  if (!Component) throw new Error("Tela de conta ausente");
  render(<Component />);
}

beforeEach(() => {
  state.dono = false;
  state.status = "agendado";
  state.error = false;
  state.update.mockClear();
  vi.spyOn(window, "confirm").mockReturnValue(true);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Cancelamento em Meus agendamentos", () => {
  it.each([false, true])("permite cancelar o próprio horário, dono=%s", async (dono) => {
    state.dono = dono;
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Cancelar agendamento" }));
    await waitFor(() => expect(state.update).toHaveBeenCalledWith({ status: "cancelado" }));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Cancelar agendamento" })).toBeNull());
    expect(screen.getAllByText("Cancelado").length).toBeGreaterThan(0);
  });

  it("não cancela se a pessoa desistir da confirmação", async () => {
    vi.mocked(window.confirm).mockReturnValue(false);
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Cancelar agendamento" }));
    expect(state.update).not.toHaveBeenCalled();
    expect(state.status).toBe("agendado");
  });

  it("mantém o agendamento e permite tentar novamente quando a gravação falha", async () => {
    state.error = true;
    mount();
    fireEvent.click(await screen.findByRole("button", { name: "Cancelar agendamento" }));
    await screen.findByRole("alert");
    expect(state.status).toBe("agendado");
    expect(screen.getByRole("button", { name: "Cancelar agendamento" })).toBeEnabled();
  });

  it.each(["cancelado", "concluido"])("não oferece cancelamento para horário %s", async (status) => {
    state.status = status;
    mount();
    await screen.findByText("Social", { exact: false });
    expect(screen.queryByRole("button", { name: "Cancelar agendamento" })).toBeNull();
  });
});