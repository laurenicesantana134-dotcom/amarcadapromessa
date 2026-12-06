import { ArrowUpRight } from "lucide-react";
import logo from "@/assets/logo.jpg";
import { Button } from "@/components/ui/button";
import { NOVO_ENDERECO } from "@/lib/migracao";

export function AvisoMigracao() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
      <section aria-label="Aviso de novo endereço" className="w-full max-w-lg rounded-2xl border border-primary/40 bg-card p-8 text-center">
        <img src={logo} alt="A Marca da Promessa" className="mx-auto h-24 w-24 rounded-full border border-primary/40 object-cover" />
        <p className="mt-5 text-xs uppercase tracking-[0.25em] text-primary">A Marca da Promessa</p>
        <h1 className="mt-3 text-4xl text-foreground sm:text-5xl">Este endereço foi desativado</h1>
        <p className="mt-4 text-sm leading-relaxed text-foreground">
          Mudamos definitivamente para o nosso novo aplicativo. Para evitar horários duplicados, os agendamentos e acessos por este endereço antigo foram bloqueados.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Seu cadastro, senha e agendamentos anteriores já estão lá. Acesse o novo site abaixo para continuar agendando e instalar o aplicativo.
        </p>
        <div className="mt-7 flex flex-col items-center gap-3">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <a href={NOVO_ENDERECO}>Acessar novo site <ArrowUpRight aria-hidden="true" /></a>
          </Button>
          <a href={NOVO_ENDERECO} className="break-all text-sm text-primary underline underline-offset-4">
            amarcadapromessa.vercel.app
          </a>
        </div>
      </section>
    </main>
  );
}