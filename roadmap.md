# Roadmap — Atualização atual

- [x] Aviso de migração na página inicial e login apenas no endereço antigo, com link para o novo site; testes aprovados e exibição/destino verificados em celular e computador com endereços simulados

- [x] Adicionar cancelamento em Meus agendamentos para clientes e donos; testes de interação aprovados
- [x] Esclarecer envio da alteração à Vercel (depende da sincronização GitHub e implantação automática; não verificada nesta sessão)

- [x] Aplicar grade 07:00–18:00 com slots de 1h (ter–dom, almoço 12–13) em barbearia.ts + testes
- [x] Chave ativar/desativar dono: coluna `ativo` em user_roles, has_role atualizado, política de UPDATE, botão em Minha conta
- [x] Painel do dono em Minha conta: agenda completa, concluir/cancelar/observação
- [x] Lembrete automático 2h antes (rota + agendamento cron a cada 15 min)
- [x] Webhook do WhatsApp (/api/public/whatsapp/webhook)
- [x] Rodar testes e verificar o site no navegador
- [ ] Conectar WhatsApp da barbearia (bloqueado: depende do usuário concluir o cartão de conexão)

- [x] Diagnosticar recuperação na Vercel: credencial de servidor ausente e erro não tratado; corrigir aviso, impedir redefinição pública sem identidade confirmada e testar encaminhamento ao WhatsApp (6 testes aprovados; celular/computador verificados na prévia).
- [ ] Concluir redefinição verificada: aguarda escolha da proprietária sobre confirmação de identidade e configuração correspondente; atualização na Vercel ainda depende da implantação pelo GitHub.
