import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ recuperar: vi.fn(), login: vi.fn(), cadastro: vi.fn(), navigate: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options, useSearch: () => ({ modo: "entrar" }) }),
  useNavigate: () => state.navigate,
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => state.recuperar }));
vi.mock("@/lib/recuperacao-senha.functions", () => ({ recuperarSenhaPorWhats: vi.fn() }));
vi.mock("@/lib/notificacoes.functions", () => ({ notificarCadastro: vi.fn() }));
vi.mock("@/components/Header", () => ({ Header: () => null }));
vi.mock("@/hooks/useAuth", () => ({
  soDigitos: (value: string) => value.replace(/\D/g, ""),
  emailDoWhats: (value: string) => `${value}@teste.local`,
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { signInWithPassword: state.login, signUp: state.cadastro } },
}));

import { Route } from "@/routes/entrar";

function mountRecovery() {
  const Component = Route.options.component;
  if (!Component) throw new Error("Tela de acesso ausente");
  render(<Component />);
  fireEvent.click(screen.getByRole("button", { name: "Esqueci minha senha" }));
  fireEvent.change(screen.getByPlaceholderText("WhatsApp com DDD"), { target: { value: "(71) 90000-0000" } });
}

beforeEach(() => { vi.clearAllMocks(); });
afterEach(cleanup);

describe("Recuperação de acesso", () => {
  it("captura falhas de servidor, libera nova tentativa e não autentica", async () => {
    state.recuperar.mockRejectedValue(new Error("Missing private credential"));
    mountRecovery();
    fireEvent.click(screen.getByRole("button", { name: "Redefinir minha senha" }));
    await screen.findByRole("alert");
    expect(screen.getByRole("button", { name: "Redefinir minha senha" })).toBeEnabled();
    expect(state.recuperar).toHaveBeenCalledWith({ data: { whatsapp: "71900000000" } });
    expect(state.login).not.toHaveBeenCalled();
    expect(state.navigate).not.toHaveBeenCalled();
  });

  it("não informa sucesso ou navega quando a recuperação não foi autorizada", async () => {
    state.recuperar.mockResolvedValue({ ok: false, message: "Identidade não confirmada" });
    mountRecovery();
    fireEvent.click(screen.getByRole("button", { name: "Redefinir minha senha" }));
    await screen.findByRole("alert");
    expect(screen.queryByRole("status")).toBeNull();
    expect(state.navigate).not.toHaveBeenCalled();
    expect(state.cadastro).not.toHaveBeenCalled();
  });

  it("não envia solicitação com telefone incompleto", async () => {
    mountRecovery();
    fireEvent.change(screen.getByPlaceholderText("WhatsApp com DDD"), { target: { value: "71" } });
    fireEvent.click(screen.getByRole("button", { name: "Redefinir minha senha" }));
    await screen.findByRole("alert");
    expect(state.recuperar).not.toHaveBeenCalled();
  });

  it("mantém a senha escolhida no login normal", async () => {
    state.login.mockResolvedValue({ error: null });
    const Component = Route.options.component;
    if (!Component) throw new Error("Tela de acesso ausente");
    render(<Component />);
    fireEvent.change(screen.getByPlaceholderText("WhatsApp com DDD"), { target: { value: "71900000000" } });
    fireEvent.change(screen.getByPlaceholderText("Senha"), { target: { value: "senhaEscolhida" } });
    fireEvent.click(screen.getByRole("button", { name: /^Entrar$/ }));
    await waitFor(() => expect(state.navigate).toHaveBeenCalledWith({ to: "/conta" }));
    expect(state.login).toHaveBeenCalledWith({ email: "71900000000@teste.local", password: "senhaEscolhida" });
  });
});