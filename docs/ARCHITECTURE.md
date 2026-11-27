# Arquitectura

`index.html` (ou outra página) → `js/preflight.js` aplica o tema antes do CSS → `css/main.css` importa estilos → `js/main.js` carrega JSON por HTTP e inicializa módulos → DOM actualizado.

`utils.js` concentra selecção de elementos, criação via textContent, armazenamento de preferências, validação básica de URLs e carregamento JSON. `language.js` aplica dicionários a atributos data-i18n e traduz valores de dados {en,pt}. `theme.js` respeita a preferência do sistema até o visitante escolher outra. `navigation.js` controla menu e Escape. `projects.js` e `journal.js` criam cartões e detalhes por ID (`?id=...`). `search.js` filtra dados sem modificar os originais. `contact.js` valida a configuração e cria mailto. `js/labs/` contém experiências independentes. `main.js` coordena o fluxo; não há backend.

## Design
`variables.css`: paleta, tipografia, tema. `base.css`: reset, acessibilidade, tipografia. `layout.css`: navegação e grelhas. `components.css`: botões, cartões e campos. `pages.css`: componentes específicos. `responsive.css`: breakpoints e impressão. Fontes Space Grotesk, Inter e JetBrains Mono são preferências se instaladas; a versão distribuída utiliza fallback de sistema, sem pedidos externos ou ficheiros de fontes.

## Dados e segurança
JSON é público, mesmo se não renderizado. Nunca coloques segredos ou informação privada. Textos são inseridos por textContent; ligações externas aceitam http(s); imagens e currículo devem usar caminhos locais `assets/`. O formulário não guarda nem transmite informações para um servidor. Apenas tema e idioma são armazenados no navegador. Não há cookies de terceiros.

## Limitações
A navegação/estrutura estática é repetida nos HTML para funcionar sem templates de build. Alterações estruturais ao menu exigem editar os HTML. Páginas de detalhe usam JavaScript e query string, pelo que previews sociais individuais e SEO de artigos não são equivalentes a páginas estáticas pré-renderizadas. Para SEO avançado considerar geração estática futura.

## V1.7 — Explorar
O módulo `js/immersive.js` inicializa as cinco experiências somente na página `immersive.html`; o efeito magnético é delegado nas páginas que possuem botões adequados. O globo desenha apenas quando há mudanças, carrega `data/globe-land.json` ao aproximar-se da área visível e limita a resolução do canvas. O terminal usa uma lista explícita de comandos e renderização por `textContent`, sem `eval`, backend ou shell. Os controlos utilizam botões HTML e preservam o idioma e a preferência de movimento através dos mecanismos da V1.6.1.
