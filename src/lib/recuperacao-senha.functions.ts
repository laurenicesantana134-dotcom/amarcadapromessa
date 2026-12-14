import { createServerFn } from "@tanstack/react-start";

// Knowing a phone number does not authorize changing the account's password.
// Keep this RPC non-destructive until a verified recovery method is configured.
export const recuperarSenhaPorWhats = createServerFn({ method: "POST" })
  .inputValidator((input: { whatsapp: string }) => {
    const whatsapp = String(input?.whatsapp ?? "").replace(/\D/g, "");
    if (whatsapp.length < 10 || whatsapp.length > 13) {
      throw new Error("Informe um WhatsApp válido com DDD.");
    }
    return { whatsapp };
  })
  .handler(async () => {
    return {
      ok: false,
      message: "Por segurança, sua senha não foi alterada. Peça ajuda ao profissional pelo WhatsApp para confirmar sua identidade e recuperar o acesso.",
    };
  });
