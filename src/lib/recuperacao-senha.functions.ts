import { createServerFn } from "@tanstack/react-start";

export const recuperarSenhaPorWhats = createServerFn({ method: "POST" })
  .inputValidator((input: { whatsapp: string }) => {
    const whatsapp = String(input?.whatsapp ?? "").replace(/\\D/g, "");
    if (whatsapp.length < 10 || whatsapp.length > 13) {
      throw new Error("Informe um WhatsApp válido com DDD.");
    }
    return { whatsapp };
  })
  .handler(async ({ data }) => {
    // O cliente solicita a troca informando o mesmo WhatsApp usado no cadastro.
    // A senha interna recebe o prefixo MP para cumprir o mínimo de 6 caracteres
    // do Supabase Auth; na tela de login o cliente digita somente os 4 números.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: perfil, error: perfilError } = await supabaseAdmin
      .from("profiles")
      .select("id, whatsapp")
      .eq("whatsapp", data.whatsapp)
      .maybeSingle();

    if (perfilError) {
      console.error("[recuperacao-senha] Falha ao consultar cadastro:", perfilError.message);
      throw new Error("Não foi possível recuperar o acesso agora. Tente novamente.");
    }

    if (!perfil?.id || String(perfil.whatsapp ?? "").replace(/\\D/g, "") !== data.whatsapp) {
      return { ok: false, message: "Não encontramos um cadastro com esse WhatsApp. Confira o número e tente novamente." };
    }

    const finais = data.whatsapp.slice(-4);
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(perfil.id, {
      password: `MP${finais}`,
    });

    if (updateError) {
      console.error("[recuperacao-senha] Falha ao atualizar senha:", updateError.message);
      throw new Error("Não foi possível redefinir sua senha agora. Tente novamente.");
    }

    return { ok: true };
  });
