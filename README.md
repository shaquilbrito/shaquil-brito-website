# Shaquil Brito — Personal Brand Website v1.9.3

**Where Logic Meets Art.** Website pessoal estático, bilingue e modular, para revisão local antes da publicação. Oito secções principais (incluindo Explorar), duas páginas de detalhe e uma página 404.

## Começar (Linux, macOS e Windows)

1. Extrai o ZIP e abre a pasta `shaquil-brito-website` no Visual Studio Code (File → Open Folder).
2. Instala a extensão Live Server, abre `index.html` e selecciona Open with Live Server. Em alternativa, no terminal dentro da pasta:

   Linux/macOS: `python3 -m http.server 8000`

   Windows: `py -m http.server 8000` ou `python -m http.server 8000`.
3. Abre `http://localhost:8000/` no navegador. Para parar o servidor, Ctrl+C no terminal.

Não é necessário instalar npm, Node, bases de dados ou dependências para executar o site. Não abras o HTML com duplo clique: módulos ES e fetch de JSON requerem HTTP. Não há serviços externos nem fontes descarregadas.

## Estrutura

- `*.html`: páginas semânticas e navegação; `index.html` é o ponto inicial.
- `css/`: tokens de design, base, layout, componentes, páginas e responsividade; `main.css` é gerado por `python3 tools/build_css.py`; edita os módulos CSS e regenera o bundle.
- `js/`: módulos de comportamento, internacionalização, renderização segura, pesquisa e ferramentas.
- `data/`: perfil, contactos, projectos, artigos, competências, timeline e configuração.
- `locales/`: dicionários EN/PT; campos de conteúdo bilingue também estão em `data/`.
- `assets/`: SVG originais, placeholders e espaço para documentos.
- `docs/`: guias de arquitectura, personalização, publicação e testes.

## Personalizar primeiro

Edita `data/profile.json`, `data/social-links.json`, `data/projects.json` e `data/articles.json`. Consulta [CUSTOMIZATION](docs/CUSTOMIZATION.md). Os três novos projectos estão visíveis; rascunhos antigos de projectos ficam ocultos por `showDrafts: false`. O Journal mantém exemplos ocultos (`showArticleDrafts: false`); antes de publicar, elimina conteúdos privados dos JSON. Não foram incluídos links sociais não confirmados nem fotografia ou CV fictícios.

## Problemas comuns

- Página sem dados: usa HTTP local, verifica o terminal e a consola (F12). Valida os JSON (sem vírgula final).
- Porta 8000 ocupada: usa 8001 e muda o URL.
- Alterações não aparecem: recarrega (Ctrl+Shift+R); preferências do idioma/tema ficam no localStorage.
- Imagem não aparece: confirma caminho relativo, maiúsculas e extensão.
- Formulário desactivado: configura primeiro um e-mail profissional real; o formulário apenas abre o cliente de correio.

## Estado

Versão inicial para revisão, não publicada. Consulta [TESTING](docs/TESTING.md) para testes reais e limitações e [DEPLOYMENT](docs/DEPLOYMENT.md) antes de publicar.

## Testes opcionais de desenvolvimento

`python3 tests/static.py` e `node tests/logic.mjs` (Node 22+ apenas para testes). A abertura do site no Chromium deste ambiente foi bloqueada por política administrativa; os testes no navegador real estão pendentes. Ver a checklist em `docs/TESTING.md`.

## Actualização v1.1

Perfil, competências e projectos actualizados a partir das informações fornecidas pelo titular. Consulta `docs/UPDATE_V1.1.md` para mudanças, pendências e instruções de migração.

## Actualização v1.2

Consulta [UPDATE_V1.2](docs/UPDATE_V1.2.md) para alterações, pressupostos e revisão de competências e projectos antes da publicação.

## Actualização v1.6 — Living Portfolio

Animações opcionais, rede reactiva ao cursor, profundidade do retrato, cartões com luz localizada, progresso de leitura, escolha de percursos e mini conversor binário na Home. Consulta [UPDATE_V1.6](docs/UPDATE_V1.6.md) para detalhes e verificação local. O teste adicional é `node tests/motion.mjs` (apenas para desenvolvimento).

## v1.6.1 — Rede interactiva

Rede mais visível na Home e painel próprio logo abaixo da apresentação. Consulta [UPDATE_V1.6.1](docs/UPDATE_V1.6.1.md).

## v1.7 — Immersive Experience

Abre **Explorar** no menu ou entra pela nova secção da Home. A página `immersive.html` reúne o SB Terminal (simulado), a constelação de interesses, um globo com Maputo, o percurso interactivo e a sala de reflexão. Os botões magnéticos são um sexto elemento, também disponível na Home. O movimento decorativo respeita o botão de pausa e a preferência do sistema. Não há dependências externas.

- `js/immersive.js`: lógica das experiências; nenhum comando é executado no sistema operativo.
- `css/immersive.css`: estilos e adaptações responsivas.
- `data/globe-land.json`: pontos terrestres simplificados Natural Earth; ver `docs/UPDATE_V1.7.md`.
- `data/timeline.json`: imagens e ligações opcionais para cada acontecimento.
- `tests/immersive.mjs`: testes unitários e DOM/canvas simulados; `node tests/immersive.mjs` (Node 22+, apenas para testar).

A fotografia de 2020 com outra pessoa não foi publicada; as imagens sem relação comprovada com um acontecimento são identificadas. Para personalização e limitações de teste, consulta `docs/UPDATE_V1.7.md`.

### V1.7.1 — optimização
Mantém as experiências da V1.7. Ver `docs/UPDATE_V1.7.1.md` e `node tests/performance.mjs` (opcional).

## v1.7.2 — Arquivo pessoal
Fotografia de 2020 incluída em About e Explore; ver [UPDATE_V1.7.2](docs/UPDATE_V1.7.2.md). Confirmar autorização do amigo antes da publicação.

## v1.7.4 — estabilização e preparação profissional
Consulta [UPDATE_V1.7.4](docs/UPDATE_V1.7.4.md). O ZIP continua a ser a edição de trabalho, não a publicação. Para gerar uma cópia pública sem registos de rascunho: `python3 tools/build_release.py ../public-site` (sem indexação por defeito).

## v1.8.0 — Maison SB
Nova identidade visual, logótipo vectorial adaptado aos temas, favicon e slogan bilingue na Home. Ver `docs/BRAND.md`.

## Actualização v1.8.1

Ligação pública do LinkedIn integrada a partir da captura fornecida pelo titular.

## v1.8.2
Updated social links, bilingual CV downloads and portfolio records. Existing visual identity preserved.

## v1.9.0 — Digital Identity & Search Visibility

SEO pessoal, metadados, ProfilePage/Person, páginas de projecto estáticas, links públicos e CVs sem telefone pessoal. Mantém o design e os idiomas. Consulta [guia de publicação](docs/SEO_PUBLICACAO.md).

## v1.9.1 — Performance & Responsiveness

Consulta `docs/UPDATE_V1.9.1.md` para as alterações, testes e checklist de publicação.

## v1.9.2 — Delivery refinements
See `docs/UPDATE_V1.9.2.md`.

## v1.9.3 — Launch readiness

See `docs/UPDATE_V1.9.3.md` for bilingual production routes, share cards, optional contact and analytics configuration, deployment validation and manual checks.
