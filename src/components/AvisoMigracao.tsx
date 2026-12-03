import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mostrarAvisoMigracao, NOVO_ENDERECO } from "@/lib/migracao";

export function AvisoMigracao() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    setVisivel(mostrarAvisoMigracao(window.location.hostname));
  }, []);

  if (!visivel) return null;

  return (
    <aside aria-label="Aviso de novo endereço" className="border-y border-primary/40 bg-gold-soft">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-3xl text-primary">Estamos de casa nova!</h2>
          <p className="text-sm leading-relaxed">Nos próximos dias, o acesso à A Marca da Promessa passará a ser feito pelo novo endereço. Acesse com o mesmo WhatsApp e senha, sem criar outro cadastro.</p>
          <p className="text-sm text-muted-foreground">Seus agendamentos anteriores foram levados para lá. Faça seus próximos agendamentos no novo site e instale o aplicativo por lá.</p>
        </div>
        <div className="flex min-w-0 flex-col items-start gap-2">
          <Button asChild size="lg" className="w-full md:w-auto">
            <a href={NOVO_ENDERECO}>Acessar novo site <ArrowUpRight aria-hidden="true" /></a>
          </Button>
          <a href={NOVO_ENDERECO} className="break-all text-sm text-primary underline underline-offset-4">amarcadapromessa.vercel.app</a>
        </div>
      </div>
    </aside>
  );
}