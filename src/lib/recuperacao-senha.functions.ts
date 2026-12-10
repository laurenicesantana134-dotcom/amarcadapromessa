import { createServerFn } from "@tanstack/react-start";

// A recuperação por telefone sem código externo é simples, mas não comprova
// a posse do número. O fluxo foi solicitado pelo responsável pelo projeto.
export const recuperarSenhaPorWhats = createServerFn({ method: "POST" })
  .inputValidator((input: { whatsapp: string }) => {
    const whatsapp = String(input?.whatsapp ?? "").replace(/\D/g, "");
    if (whatsapp.length < 10 || whatsapp.length > 13) {
      throw new Error("Informe um WhatsApp válido com DDD.");
    }
    return { whatsapp };
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: perfil, error } = await supabaseAdmin
      .from("profiles")
      .select("id,whatsapp")
      .eq("whatsapp", data.whatsapp)
      .maybeSingle();

    if (error) {
      console.error("[Recuperação de senha] Erro ao consultar perfil:", error);
      throw new Error("Não foi possível concluir. Tente novamente.");
    }
    if (!perfil) return { ok: true };

    const finais = perfil.whatsapp.replace(/\D/g, "").slice(-4);
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(perfil.id, {
      password: `MP${finais}`,
    });
    if (updateError) {
      console.error("[Recuperação de senha] Erro ao atualizar senha:", updateError);
      throw new Error("Não foi possível concluir. Tente novamente.");
    }
    return { ok: true };
  });
