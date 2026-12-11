# App Fotos de Ativos (offline)

- Abra `index.html` pelo Chrome do Android (hospedado, ex.: Cloudflare Pages / GitHub Pages) e use **⋮ → Instalar app / Adicionar à tela inicial**. Depois funciona **sem internet**.
- Lista atual: 2 moinhos (MO_2305SA_01/02), 4 peneiras (PN_2305SA_01..04) , 4 transportadores (TR_2305SA_02/03/04 e TR_2313SA_01) e 2 torres de resfriamento (TO_2305SA_01 e TO_2305SA_03). Ao abrir esta versão pela 1ª vez, fotos e status antigos são apagados (o app pergunta antes).
- Cada ativo mostra o equipamento (ex.: Moinho de bolas) e cada subnível mostra sua descrição (ex.: BAS001 — BASE DO ROLO), vindas da planilha Moagem.xlsx. A busca também procura pela descrição.
- Botão **📷 Foto** abre a câmera e salva a foto direto no subnível. Marque ☐ para concluir. Aba **O que resta** mostra os pendentes.
- Aba **Salvar**: grava na memória interna em `Fotos_Ativos/ATIVO/SUBNÍVEL/foto.jpg` (ZIP na pasta Download, ou direto numa pasta quando o navegador permitir) + `status.csv`.
- Talhas (Relatório.xlsx, status Pendente ou Em Andamento na aba Assets): talhas manuais sem 6º nível (uma pasta GERAL por talha); talhas elétricas com 6º nível RCA001 rádio, MTE001/002 motor elevação/translação, FRE001/002 freio elevação/translação, RDT001/002 redutor elevação/translação, CBA001 cabo de aço, PBT001/002 painel elétrico 1/2, TRL001 trilho, BAT001 batente.
