import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { emailDoWhats, soDigitos } from "@/hooks/useAuth";
import { CampoNascimento, nascParaISO, type Nasc } from "@/components/CampoNascimento";
import { notificarCadastro } from "@/lib/notificacoes.functions";
import { recuperarSenhaPorWhats } from "@/lib/recuperacao-senha.functions";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { waLink } from "@/lib/barbearia";

export const Route = createFileRoute("/entrar")({
  head: () => ({
    meta: [
      { title: "Entrar ou criar cadastro — A Marca da Promessa" },
      { name: "description", content: "Crie seu cadastro com nome, apelido e WhatsApp ou entre na sua conta." },
      { property: "og:title", content: "Entrar — A Marca da Promessa" },
      { property: "og:description", content: "Crie seu cadastro ou entre na sua conta." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: (s: Record<string, unknown>): { modo?: "entrar" | "cadastro" } =>
    s["modo"] === "entrar" || s["modo"] === "cadastro" ? { modo: s["modo"] } : {},
  component: Entrar,
});

const cadastroSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome").max(100),
  apelido: z.string().trim().min(1, "Informe um apelido").max(40),
  whatsapp: z.string().refine((v) => soDigitos(v).length >= 10 && soDigitos(v).length <= 13, "WhatsApp inválido (com DDD)"),
  senha: z.string().min(6, "A senha precisa de pelo menos 6 caracteres").max(72),
});

const input = "w-full rounded-xl border border-input bg-card px-4 py-3 outline-none focus:border-primary";

function Entrar() {
  const navigate = useNavigate();
  const recuperarSenha = useServerFn(recuperarSenhaPorWhats);
  const busca = Route.useSearch();
  const [modo, setModo] = useState<"entrar" | "cadastro" | "recuperar">(busca.modo ?? "cadastro");
  const [f, setF] = useState({ nome: "", apelido: "", whatsapp: "", senha: "" });
  const [nasc, setNasc] = useState<Nasc>({ dia: "", mes: "", ano: "" });
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    setSucesso("");
    setEnviando(true);
    try {
      if (modo === "recuperar") {
        const whatsapp = soDigitos(f.whatsapp);
        if (whatsapp.length < 10 || whatsapp.length > 13) {
          setErro("Informe o WhatsApp cadastrado com DDD.");
          return;
        }
        const resultado = await recuperarSenha({ data: { whatsapp } });
        if (!resultado.ok) {
          setErro(resultado.message);
        } else {
          setSucesso("Sua senha foi redefinida! Para entrar, use os quatro últimos números do WhatsApp cadastrado.");
          setModo("entrar");
          setF((atual) => ({ ...atual, senha: "" }));
        }
        return;
      }
      if (modo === "cadastro") {
        const r = cadastroSchema.safeParse(f);
        if (!r.success) { setErro(r.error.issues[0]?.message ?? "Dados inválidos"); return; }
        const nascimento = nascParaISO(nasc);
        if (!nascimento) { setErro("Informe sua data de aniversário (dia, mês e ano)"); return; }
        const w = soDigitos(r.data.whatsapp);
        const { error } = await supabase.auth.signUp({
          email: emailDoWhats(w),
          password: r.data.senha,
          options: { emailRedirectTo: window.location.origin, data: { nome: r.data.nome, apelido: r.data.apelido, whatsapp: w, nascimento } },
        });
        if (error) { setErro(error.message.includes("registered") ? "Esse WhatsApp já tem cadastro. Use Entrar." : error.message); return; }
        notificarCadastro().catch(() => {});
      } else {
        let { error } = await supabase.auth.signInWithPassword({ email: emailDoWhats(f.whatsapp), password: f.senha });
        // Senhas definidas pela recuperação usam um prefixo técnico invisível,
        // mantendo os quatro dígitos como senha que o cliente digita.
        if (error && /^\d{4}$/.test(f.senha)) {
          const tentativaInterna = await supabase.auth.signInWithPassword({ email: emailDoWhats(f.whatsapp), password: `MP${f.senha}` });
          error = tentativaInterna.error;
        }
        if (error) { setErro("WhatsApp ou senha incorretos."); return; }
      }
      navigate({ to: "/conta" });
    } catch {
      setErro(modo === "recuperar"
        ? "Não foi possível recuperar o acesso agora. Tente novamente ou peça ajuda ao profissional pelo WhatsApp."
        : "Não foi possível entrar em contato com a plataforma. Tente novamente.");
    } finally { setEnviando(false); }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-md px-5 py-14">
        <h1 className="text-5xl">{modo === "cadastro" ? "Criar cadastro" : modo === "recuperar" ? "Recuperar senha" : "Entrar"}</h1>
        <div className="mt-6 grid grid-cols-2 rounded-full border border-border p-1 text-sm">
          {(["cadastro", "entrar"] as const).map((m) => (
            <button key={m} type="button" onClick={() => { setModo(m); setErro(""); setSucesso(""); }} className={`rounded-full py-2 font-semibold ${modo === m ? "bg-gradient-gold text-primary-foreground" : "text-muted-foreground"}`}>
              {m === "cadastro" ? "Criar cadastro" : "Já tenho conta"}
            </button>
          ))}
        </div>
        <form onSubmit={enviar} className="mt-8 space-y-3">
          {modo === "cadastro" && (
            <>
              <input className={input} placeholder="Nome completo" value={f.nome} onChange={set("nome")} />
              <input className={input} placeholder="Apelido" value={f.apelido} onChange={set("apelido")} />
              <CampoNascimento valor={nasc} onChange={setNasc} />
            </>
          )}
          <input className={input} placeholder="WhatsApp com DDD" inputMode="tel" value={f.whatsapp} onChange={set("whatsapp")} />
          {modo !== "recuperar" && <input className={input} placeholder="Senha" type="password" value={f.senha} onChange={set("senha")} />}
          {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
          {sucesso && <p role="status" className="rounded-xl border border-primary/30 bg-primary/10 p-3 text-sm text-foreground">{sucesso}</p>}
          {modo === "entrar" && <Button type="button" variant="link" onClick={() => { setModo("recuperar"); setErro(""); setSucesso(""); setF((atual) => ({ ...atual, senha: "" })); }} className="px-0">Esqueci minha senha</Button>}
          {modo === "recuperar" && <>
            <p className="text-sm text-muted-foreground">Informe o mesmo WhatsApp usado no cadastro. Se o número estiver correto, sua nova senha será formada pelos quatro últimos números dele.</p>
            <Button asChild variant="outline" className="h-auto w-full whitespace-normal py-3 text-center">
              <a href={waLink(`Olá! Preciso de ajuda para recuperar meu acesso à A Marca da Promessa. Meu WhatsApp de cadastro é ${soDigitos(f.whatsapp)}.`)} target="_blank" rel="noopener noreferrer">Pedir ajuda pelo WhatsApp</a>
            </Button>
            <Button type="button" variant="link" onClick={() => { setModo("entrar"); setErro(""); setSucesso(""); }} className="px-0 text-muted-foreground">Voltar para entrar</Button>
          </>}
          <Button type="submit" disabled={enviando} className="h-auto w-full rounded-full bg-gradient-gold px-7 py-4 font-semibold text-primary-foreground shadow-gold disabled:opacity-50">
            {enviando ? "Aguarde..." : modo === "cadastro" ? "Criar cadastro" : modo === "recuperar" ? "Redefinir minha senha" : "Entrar"}
          </Button>
        </form>
      </main>
    </div>
  );
}
