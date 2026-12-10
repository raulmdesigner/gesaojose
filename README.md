# Grêmio Esportivo São José — Site Oficial (Esqueleto)

Esqueleto pronto para upload no GitHub Pages com domínio customizado **`gesaojose.rauldesigner.com.br`**.

## Como atualizar Notícias, Elenco, Museu e Links (sem precisar de servidor)
Edite diretamente os arquivos na pasta `data/` (pode editar pelo próprio site do GitHub clicando no ícone de lápis):
- `data/news.json` — Notícias
- `data/players.json` — Jogadores / Elenco
- `data/museum.json` — Títulos e fotos do Museu
- `data/links.json` — Central de Links

## Como publicar em `gesaojose.rauldesigner.com.br`
1. Crie um repositório no GitHub (ex: `gesaojose`) e envie **todo o conteúdo desta pasta** para a branch `main`.
2. Em **Settings → Pages**, ative **Deploy from a branch** (`main`, `/ (root)`). O arquivo `CNAME` já está configurado com `gesaojose.rauldesigner.com.br`.
3. No painel DNS do seu domínio `rauldesigner.com.br`, crie um registro:
   - **Tipo:** `CNAME`
   - **Nome / Host:** `gesaojose`
   - **Destino / Valor:** `<seu-usuario>.github.io`
