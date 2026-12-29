# Site do Upvo remote

Página de apresentação, download e tutorial do [Upvo remote](https://github.com/devstoks/upvo-remote).
HTML, CSS e JavaScript puros, sem instalação nem etapa de build.

| Arquivo | O que é |
| --- | --- |
| `index.html` | Todo o conteúdo |
| `style.css` | Aparência |
| `app.js` | Botões de download, abas do tutorial e a simulação do topo |
| `animacao.js`, `antes.js` | Todas as animações. Sem elas o site continua completo |
| `bibliotecas` | [GSAP](https://gsap.com) 3.15.1 ([licença padrão](https://gsap.com/standard-license), grátis) e [Lenis](https://github.com/darkroomengineering/lenis) 1.3.32 (MIT) |
| `imagens`, `fontes`, `icone.svg` | Telas do app, marca e a fonte Outfit ([OFL-1.1](fontes/OFL.txt)) |
| `vercel.json` | Cabeçalhos de segurança |

Os botões de download buscam a versão mais nova no GitHub sozinhos: publicar uma versão do app não exige mexer no site.

## Ver no computador
```sh
python3 -m http.server 8000
```
Abra <http://localhost:8000>.

## Publicar na Vercel
1. Envie esta pasta para um repositório seu:
   ```sh
   git init -b main && git add . && git commit -m "Site do Upvo remote"
   gh repo create upvo-remote-site --public --source . --push
   ```
2. Em <https://vercel.com/new>, entre com o GitHub e importe `upvo-remote-site`.
3. Em **Framework Preset**, deixe **Other**. Não preencha comando de build. Escolha **Deploy**.

Cada `git push` publica o site de novo.
