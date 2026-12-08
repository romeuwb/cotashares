# Property Share Hub

"Crie um ecossistema completo de Marketplace P2P para multipropriedade imobiliária usando Love Cloud (banco de dados nativo). O sistema deve gerenciar Aluguel de Semanas e Venda de Cotas diretamente entre usuários, com 3 níveis de acesso distintos:

1. PERFIL DO PROPRIETÁRIO (Vendedor/Locador):

Dashboard de Ativos: Lista de cotas cadastradas com fotos, resort, número da unidade e tipo (diamante/ouro/prata).

Gestor de Disponibilidade: Calendário interativo para marcar quais semanas estão disponíveis para aluguel ou se a cota inteira está à venda.

Central de Propostas: Inbox de chat integrado para receber ofertas de interessados, com botões de 'Aceitar', 'Recusar' ou 'Fazer Contra-proposta'.

Carteira (Wallet): Visualização de saldo a receber (em custódia) e saldo disponível para saque, com histórico de transações e extrato de comissões (15% plataforma / 85% dono).

Upload de Documentos: Área para enviar escritura/contrato para validação pelo admin.

2. PERFIL DO COMPRADOR/HÓSPEDE:

Vitrine de Oportunidades: Busca com filtros por Preço, Localização (Resort), Data (para aluguel) ou Investimento (para compra de cota).

Fluxo de Negociação: Chat P2P para tirar dúvidas e enviar propostas de preço diretamente ao dono.

Checkout Seguro (Foco Brasil): Interface de pagamento simulada via Pix, exibindo QR Code e Chave 'Copia e Cola'.

Meus Contratos: Área para baixar o Contrato Gerado Automaticamente e o 'Voucher de Autorização de Check-in' após o pagamento.

3. PAINEL DO ADMINISTRADOR (Gestão Global):

Moderação de Anúncios: Fila de aprovação para novos imóveis e cotas (KYC).

Monitoramento de Chat: Filtro de palavras-chave para evitar troca de contatos externos e fraude.

Gestor Financeiro: Botão para 'Liberar Pagamento' ao vendedor após confirmação de serviço prestado.

Métricas de Negócio: Gráficos de VGV (Volume Geral de Vendas), taxa de conversão e comissões acumuladas.

4. RECURSOS TÉCNICOS E JURÍDICOS:

Gerador de Contrato: Script que cruza dados (Nome, CPF, Valor, Resort) e gera um PDF de 'Termo de Cessão de Uso' ou 'Compromisso de Venda' com carimbo de data/hora e IP.

Lógica de Custódia (Escrow): O status da transação deve passar por: Pendente -> Pago (Retido) -> Em Uso -> Finalizado (Liberado ao Dono).

Segurança: Bloqueio de funcionalidades para usuários não logados.

Design: Use Shadcn/UI, Tailwind CSS, com um tema 'Premium Travel' (azul marinho, branco e dourado). Mobile-first total."

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://cotashares.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/33941e5c-3caa-4009-97d7-fe3a75171de0).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
