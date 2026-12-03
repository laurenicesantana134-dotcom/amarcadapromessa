import { describe, expect, it } from "vitest";
import { mostrarAvisoMigracao, NOVO_ENDERECO } from "@/lib/migracao";

describe("Aviso de migração", () => {
  it("aparece no endereço antigo da Lovable", () => {
    expect(mostrarAvisoMigracao("amarcadapromessa.lovable.app")).toBe(true);
  });

  it("não aparece no novo endereço da Vercel", () => {
    expect(mostrarAvisoMigracao("amarcadapromessa.vercel.app")).toBe(false);
  });

  it("não aparece em outros endereços", () => {
    expect(mostrarAvisoMigracao("outra-barbearia.lovable.app")).toBe(false);
    expect(mostrarAvisoMigracao("amarcadapromessa.lovable.app.example.com")).toBe(false);
  });

  it("leva ao endereço HTTPS informado pela proprietária", () => {
    expect(NOVO_ENDERECO).toBe("https://amarcadapromessa.vercel.app");
  });
});