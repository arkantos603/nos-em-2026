# Nós em 2026

Abra esta pasta no VS Code. Use Node.js 22.12+ e rode no terminal

    npm ci
    npm run dev

Abra o endereço local indicado pelo Vite. Para verificar os tipos e compilar

    npx tsc
    npm run build

## Deploy

Cada push para `main` inicia o workflow do GitHub Actions, que compila o site e publica `dist/` no GitHub Pages. O deploy também pode ser iniciado manualmente pela aba **Actions**.

Site: https://arkantos603.github.io/nos-em-2026/

## Edição

- story.ts contém os IDs das imagens, as mensagens, os 22 filmes em ordem e a carta. Veja fotos.txt para consultar os arquivos de origem. A pasta public/f reúne as imagens convertidas para WebP.
- scenes.tsx organiza os episódios. Em Reel, length indica o percurso de rolagem em centésimos da altura da janela.
- paper.tsx desenha o pedido de 22 de maio inspirado no clipe enviado. A abertura varia de 0 a 1.
- Iniciar jornada em main.tsx abre o coração e reproduz No. 1 Party Anthem e On Melancholy Hill em sequência contínua.
- EyeScroll.tsx utiliza rosto.png, iris.png e 24.webp na raiz de public, separados da nova coleção.
- fx/originals.js compõe títulos em português na textura dos cartazes. style.css define os títulos externos. A tipografia é uma aproximação visual. Não há fontes comerciais de cinema incluídas.

## Referências de lettering e cartazes

- https://fontmeme.com/scream-film-font/
- https://www.impawards.com/2026/project_hail_mary.html
- https://commons.wikimedia.org/wiki/File:Spider-Man_Brand_New_Day_Logo.svg
- https://imprensa.disney.com.br/novidades/a-marvel-studios-apresenta-o-trailer-e-o-p%C3%B4ster-finais-de-vingadores-doutor-destino

## Direção de movimento — 24 de dezembro de 2026

- https://www.reactbits.dev/components/card-swap inspirou a fila compacta com três imagens na cena dos jogos. O intervalo data-delay é em milissegundos.
- https://tympanus.net/codrops/2025/10/29/building-a-layered-zoom-scroll-effect-with-gsap-scrollsmoother-and-scrolltrigger/ inspirou o movimento independente das camadas durante a viagem de junho. O enquadramento mantém o tamanho da foto.
- journey.css concentra os novos estilos. Em scenes.tsx, first delimita o intervalo dos filmes de cada mês na coleção de story.ts.
