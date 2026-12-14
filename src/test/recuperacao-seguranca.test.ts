import { describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    inputValidator: () => ({ handler: (handler: () => Promise<unknown>) => handler }),
  }),
}));
vi.mock("@/integrations/supabase/client.server", () => {
  throw new Error("Recuperação não verificada não pode acessar o cliente privilegiado");
});

import { recuperarSenhaPorWhats } from "@/lib/recuperacao-senha.functions";

describe("Segurança da recuperação pública", () => {
  it("não acessa dados nem altera senhas sem confirmação de identidade", async () => {
    const result = await recuperarSenhaPorWhats({ data: { whatsapp: "71900000000" } });
    expect(result.ok).toBe(false);
  });
});