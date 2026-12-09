# App Fotos de Ativos (offline)

- Abra `index.html` pelo Chrome do Android (hospedado, ex.: Cloudflare Pages / GitHub Pages) e use **⋮ → Instalar app / Adicionar à tela inicial**. Depois funciona **sem internet**.
- Cada ativo (ex.: `COSB-BC3-MOA-EST01-AL_2313SA_01`) é uma pasta; cada subnível (ex.: `BAS001`) é uma subpasta.
- Cada ativo mostra o equipamento (ex.: Moinho de bolas) e cada subnível mostra sua descrição (ex.: BAS001 — BASE DO ROLO), vindas da planilha Moagem.xlsx. A busca também procura pela descrição.
- Botão **📷 Foto** abre a câmera e salva a foto direto no subnível. Marque ☐ para concluir. Aba **O que resta** mostra os pendentes.
- Aba **Salvar**: grava na memória interna em `Fotos_Ativos/ATIVO/SUBNÍVEL/foto.jpg` (ZIP na pasta Download, ou direto numa pasta quando o navegador permitir) + `status.csv`.
