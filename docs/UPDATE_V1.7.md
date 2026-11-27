# V1.7 — Immersive Experience

Base: ZIP original V1.6.1. Não inclui alterações locais feitas pelo titular. Não foi publicado nada na Internet.

## O que mudou

1. **SB Terminal**: comandos simulados (`help`, `whoami`, `about`, `projects`, `skills`, `philosophy`, `poetry`, `vision`, `contact`, `journey`, `globe`, `labs`, `clear`). Atalhos por clique/toque, histórico com ↑/↓, ligações internas. Não executa código, não recolhe os comandos e não necessita de backend.
2. **My Universe**: constelação com seis interesses seleccionáveis; descrição e ligação para cada interesse. Funciona por rato, toque e teclado.
3. **From Mozambique to the World**: esfera matemática com projecção ortográfica (canvas 2D, sem WebGL), pontos de terra e graticulado. Arrasta para rodar, usa setas/botões ou Home para voltar a Maputo. O marcador indica a posição aproximada de Maputo (32,58° E, 25,97° S) e só aparece no hemisfério visível. O desenho é feito em resposta a mudanças, não em ciclo contínuo. Os dados não representam fronteiras políticas nem têm precisão cartográfica profissional.
4. **Journey Through Time**: seis etapas provenientes de `data/timeline.json`, com navegação anterior/seguinte e selecção directa. A imagem de 2020 com outra pessoa continua fora da distribuição; não são inventadas fotografias de eventos. O certificado e o retrato reais são identificados, tal como as ilustrações de projectos.
5. **The Thinking Room**: filosofia, poesia e ética. Sete pensadores com temas breves (não são crenças atribuídas ao titular). A secção de poesia fica à espera de conteúdo autorizado.
6. **Magnetic Interactions**: deslocamento suave e limitado do conteúdo dos botões, preservando a área clicável. Efeitos de profundidade/partículas da V1.6.1 mantidos. Movimento decorativo respeita pausa e `prefers-reduced-motion`; controlos explícitos do globo e restantes experiências continuam utilizáveis.

## Personalizar

- Textos: `locales/en.json` e `locales/pt.json` (`immersive.*`).
- Percurso: `data/timeline.json`; campos opcionais `image` (caminho em assets), `caption` (chave `immersive.journey.*`), `related` (projects.html ou documento em assets), `relatedLabel` (chave `immersive.journey.*`).
- Design: `css/immersive.css`, cores globais em `css/variables.css`.
- Comandos, posições das estrelas e controlos: `js/immersive.js`, `immersive.html`.
- Entrada: link **Explore/Explorar** no menu e na Home; ligações adicionais em About e SB Labs.

## Dados geográficos

`data/globe-land.json` contém 2081 pontos aproximados amostrados da camada de países Natural Earth low resolution (1:110m), a partir da cópia distribuída na fixture `naturalearth_lowres` do pyogrio. Dados Natural Earth em domínio público: https://www.naturalearthdata.com/about/terms-of-use/ . O ficheiro derivado é local e não envia pedidos a serviços de mapas. Trata-se de uma experiência visual simplificada, não de um mapa para navegação.

## Verificações

- `python3 tests/static.py` — estrutura HTML, IDs, recursos locais, JSON/SVG e chaves bilingues.
- `node tests/logic.mjs` — funcionalidades existentes e estudos de caso (DOM simulado).
- `node tests/motion.mjs` — rede, preferências e animações existentes (DOM simulado).
- `node tests/immersive.mjs` — projecção esférica, rotação/reset, comandos e histórico, selecção de estrelas/temas, timeline/certificado, idioma e botões magnéticos (DOM/canvas simulado).
- `node --check` em todos os módulos JS.

O Chromium deste ambiente bloqueou a navegação com `ERR_BLOCKED_BY_ADMINISTRATOR`, incluindo o ensaio com recursos locais interceptados. Por isso, não foi possível validar visualmente a composição, a fluidez, a experiência táctil, a acessibilidade real ou a responsividade no navegador. Testar localmente no CachyOS antes de publicação. O teste simulado não substitui uma auditoria visual/funcional completa.

## Checklist local

- Abrir Home: confirmar a rede de partículas e a fotografia com profundidade.
- Clicar Explorar: testar comandos `help`, `projects`, `clear`, ↑/↓ e ligações.
- Seleccionar cada estrela; rodar o globo com rato, toque, setas e botão de reposição.
- Percorrer as seis etapas; abrir o certificado de 2026.
- Alternar Filosofia, Poesia e Ética; abrir cada pensador.
- Mudar PT/EN e claro/escuro em cada experiência; pausar movimento.
- Testar em 360 px, 768 px e desktop; confirmar ausência de scroll horizontal fora da própria timeline.
- Confirmar as páginas anteriores, as ferramentas SB Labs, filtros, contactos e imagens.
