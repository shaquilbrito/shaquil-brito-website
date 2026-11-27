# Testes e limitações — v1.0

## Testes efectivamente executados

| Verificação | Resultado |
|---|---|
| Sintaxe dos módulos JavaScript (`node --check`) | Passou |
| JSON válido, XML/SVG válido, sitemap, IDs HTML e recursos locais | Passou |
| Paridade das 200 chaves dos dicionários e referências HTML | Passou |
| Conversão decimal/binária/hexadecimal, zero, valores grandes e entradas inválidas | Passou (Node) |
| Pesquisa normalizada, validação de URLs/e-mail e tempo estimado de leitura | Passou (Node) |
| Idioma persistente, LIFO, FIFO e reset | Passou (DOM simulado) |
| Pesquisa e filtros de projectos por tecnologia e categoria | Passou (DOM simulado) |
| Contacto com e sem e-mail configurado | Passou (DOM simulado) |
| Teste no Chromium real | Bloqueado: `ERR_BLOCKED_BY_ADMINISTRATOR` ao abrir HTTP local neste ambiente |

Os testes simulados exercitam a lógica real dos módulos, mas não comprovam o funcionamento de todo o DOM num navegador, o aspecto visual, o contraste ou a acessibilidade. Não foi enviado e-mail nem realizado deploy. Não foram testados Safari, Firefox ou dispositivos físicos. Não foi efectuada uma auditoria WCAG ou Lighthouse.

## Repetir testes locais

Opcional, sem dependências de runtime. Dentro da pasta:

```bash
python3 tests/static.py
node tests/logic.mjs
```

No Windows usa `py` em vez de `python3`, se necessário. Node 22+ é usado apenas para testes; o website não exige Node. O script de testes de lógica usa uma pequena simulação de elementos do DOM.

## Checklist de aceitação no teu navegador (pendente)

1. Arranca o servidor HTTP conforme README. Abre todas as páginas e verifica a consola (F12).
2. Testa menu desktop/mobile, tecla Escape, foco e ligações internas; acede a `project-details.html?id=not-found` e `article.html?id=not-found`.
3. Alterna PT/EN e claro/escuro; muda de página e recarrega para confirmar persistência.
4. Em Projects procura History, filtra categoria Databases e tecnologia HTML, tenta uma pesquisa sem resultados e abre detalhes.
5. No Journal pesquisa, filtra, abre artigo, copia link e testa artigos relacionados.
6. Nos Labs: converte 255 para FF e 11111111, testa 101 em binário, rejeita 102 binário; insere A/B na pilha e retira B, insere X/Y na fila e retira X, limpa. Testa o limite de oito valores.
7. Resume: confirma indicação de PDF indisponível, adiciona PDF real e verifica download e impressão.
8. Contact: configura e-mail, verifica campos obrigatórios e validação, confirma que abre um rascunho local, não que envia mensagens. Verifica os links reais.
9. Testa a 320, 390, 768, 1024 e 1440 px, incluindo ambas as línguas e temas. Confirma que não há scroll horizontal indesejado, contraste adequado, texto legível, funcionamento com teclado e redução de movimento. Testa em telemóvel real.
10. Simula imagem em falta e verifica fallback. Desliga `showDrafts` e confirma que rascunhos deixam de aparecer; lembra que continuam acessíveis nos JSON até serem removidos.
11. Antes de publicar, verifica os metadados, sitemap, robots, caminhos relativos e comportamento no URL real.

## Decisões e pendências

As imagens são ilustrações originais, não screenshots. As referências de projectos e artigos estão marcadas como rascunho quando não verificadas. A fotografia, CV, e-mail, links sociais e domínio reais não foram fornecidos. Os contactos não configurados ficam ocultos. O formulário permanece desactivado até configurar e-mail. Fontes de sistema substituem as fontes propostas quando não instaladas. SEO de detalhes dinâmicos é básico; domínio, canonicals e sitemap definitivo ficam para publicação. A página 404 com caminhos relativos pode precisar de ajuste no alojamento para URLs profundamente aninhados. O site permanece em modo de revisão não indexável.

## Validação v1.1 (actualização do perfil)

- `python3 tests/static.py`: passou, 10 páginas HTML, JSON/SVG/XML, referências locais, 214 chaves de tradução e etiquetas bilingues de competências/estados.
- `node --check` para todos os módulos JS: passou.
- `node tests/logic.mjs`: passou, incluindo 4 projectos visíveis, ordem dos 3 destaques, filtro Django, pesquisa em português, ligação externa para o jogo no cartão e detalhe, presença do evento no perfil, além dos testes anteriores.
- Chromium headless: nova tentativa de acesso ao servidor HTTP local bloqueada por `ERR_BLOCKED_BY_ADMINISTRATOR`. A revisão visual, interacções completas e dimensões móveis ainda requerem teste no computador do utilizador. O jogo externo não foi executado.
- Checklist adicional: confirma os três destaques e o botão de jogo na Home, as nove categorias de competências em About e Resume, a participação no hackathon no percurso e no currículo; muda PT/EN e testa ambos os temas. Em Projects, confirma que os rascunhos antigos não aparecem e pesquisa `Django` ou `missões espaciais` na respectiva língua. O Journal mantém rascunhos demonstrativos até desactivar `showArticleDrafts`.

## v1.2 — Verificação desta actualização

Executados com sucesso: `python3 tests/static.py` (10 HTML, JSON, SVG, caminhos, 214 chaves de tradução, categorias e estados); `node tests/logic.mjs` (regressões anteriores, 13 projectos, cinco novos rascunhos, classificação de competências e beta QI); verificação de sintaxe de todos os módulos JS com `node --input-type=module --check`.

Não foi realizada nova validação visual ou teste de interacção em navegador real nesta versão. O conteúdo fornecido não foi auditado contra os repositórios dos projectos. Não foram testados pagamentos nem o jogo externo.

## V1.4
Passaram `python3 tests/static.py`, `node tests/logic.mjs` (DOM simulado) e `node --check` para todos os módulos JS. Verificados 228 pares de chaves de tradução, 10 páginas, dados, recursos e apresentação dos estudos de caso. Os testes Django não foram executados e a revisão visual no navegador não foi realizada nesta versão.

## V1.5
- Executados `python3 tests/static.py` e `node tests/logic.mjs`: passaram, incluindo 231 chaves bilingues e renderização simulada das novas secções.
- Não foram executados os sistemas Django nem uma revisão visual em navegador real nesta versão.

## V1.6
- `python3 tests/static.py`: passou (10 HTML, 260 chaves de tradução, referências, JSON e SVG).
- `node tests/logic.mjs`: regressões anteriores passaram.
- `node tests/motion.mjs`: passou (geometria, resposta matemática ao cursor, progresso, conversão, selecção de percurso, pausa e preferência de movimento reduzido em DOM simulado).
- Sintaxe de todos os módulos JS: verificada com `node --input-type=module --check`.
- A revisão visual e o desempenho real ainda não foram validados no Chromium devido à política administrativa de navegação. Seguir a checklist em `UPDATE_V1.6.md` no computador do titular.

## V1.6.1
Validação estática (265 chaves bilingues), regressão de lógica, rede em DOM simulado e sintaxe. Chromium: navegação bloqueada por política administrativa; confirmação visual local pendente.

## V1.7 — Immersive Experience

Testes estáticos e de regressão aprovados; testes novos em `tests/immersive.mjs` aprovados (DOM e canvas simulados). Chromium: `ERR_BLOCKED_BY_ADMINISTRATOR` ao tentar abrir a página. Revisão visual, toque real, teclado real, desempenho e responsividade continuam pendentes no dispositivo do titular. Ver `docs/UPDATE_V1.7.md` para checklist.

## V1.7.1
Testes estáticos, regressões, sintaxe e `tests/performance.mjs` passaram. Projecção optimizada do globo comparada numericamente com a original. O teste de Canvas/RAF simulado verifica 30/60 desenhos num segundo simulado e até oito operações de stroke para as ligações em repouso; não mede FPS real.

Chromium: tentativa de navegação bloqueada por ERR_BLOCKED_BY_ADMINISTRATOR; validação visual e medição de FPS real continuam pendentes.

## v1.7.2 — Arquivo pessoal
- Executados `python3 tests/static.py` e os quatro scripts `tests/*.mjs` com Node (`--experimental-default-type=module`): todos passaram. 11 páginas, 383 chaves bilingues, caminhos das imagens da timeline e legenda de 2020 em EN/PT verificados.
- Sintaxe de todos os módulos JS verificada com Node. Teste de fotografia no capítulo 2020 em DOM simulado, navegação até certificado e regressão das animações/optimizações passaram.
- Não foi efectuada uma revisão visual em navegador real; confirmar enquadramento nas páginas About e Explore e autorização da pessoa fotografada antes da publicação.

## V1.7.3
Passaram `python3 tests/static.py` (11 HTML e 403 chaves bilingues) e os cinco scripts de testes JavaScript, incluindo `tests/memories.mjs` (filtros, navegação circular, metadados e caminhos). A revisão visual da galeria num navegador real permanece pendente.

## v1.7.4
Testes estáticos (11 HTML, 404 chaves bilingues), cinco scripts Node, sintaxe dos módulos JS e exportações com e sem URL de teste passaram. O URL de exemplo foi usado apenas num directório temporário e não consta do ZIP. Chromium abriu mas bloqueou a navegação local (ERR_BLOCKED_BY_ADMINISTRATOR); revisão visual e testes reais ainda pendentes. Não houve publicação.

## v1.9.1
Testes estáticos, SEO, seis scripts Node (incluindo prefetch e Canvas em DOM simulado), sintaxe JS e geração do CSS verificados. Chromium bloqueou a navegação local; não foram medidos Lighthouse, LCP, INP, CLS ou FPS em dispositivo real. Ver UPDATE_V1.9.1.md.
