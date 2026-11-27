# v1.9.1 — Performance & Responsiveness

Base: v1.9.0. Não altera identidade, conteúdo, links públicos, SEO ou funcionalidades principais. Nenhuma publicação efectuada.

## Alterações verificáveis
- CSS: 11 pedidos de folhas de estilo (main.css + 10 imports) passam para 1. A ordem original da cascata mantém-se. O script de preferência de tema/movimento já não exige um pedido HTTP separado.
- Dados: os pedidos comuns e específicos da página começam em paralelo, em vez de esperarem por etapas anteriores. About inclui também as memórias no mesmo grupo de pedidos. A mudança de idioma deixa de aplicar as traduções duas vezes.
- Interface: elimina a animação de entrada da página (350 ms); os títulos revelam-se em 180 ms em vez de 680 ms e os painéis em 140 ms em vez de 350 ms. O scroll por âncora é imediato. As animações não bloqueiam cliques.
- Canvas: a rede da Home desenha uma imagem estática em repouso e anima quando o ponteiro interage. No playground mantém-se o movimento em desktop; em dispositivos de toque apenas durante a interacção. A alocação é adiada até estar visível. Fora do ecrã e em separadores ocultos não há ciclos de animação.
- Imagem principal: original 269944 bytes; variantes 480w (81638 bytes) e 720w (165684 bytes). O navegador escolhe conforme tamanho e densidade do ecrã. O original continua disponível.
- Navegação: prefetch opcional de até dois destinos HTML internos por página, apenas após foco/hover intencional (120 ms), sem interceptar os links. Evita redes lentas e poupança de dados quando o navegador disponibiliza essa informação. O navegador pode ignorar a sugestão.
- O globo evita realocar o canvas quando as dimensões não mudam.

## Manutenção e validação
```sh
python3 tools/build_css.py
python3 tests/static.py
python3 tests/seo.py
for t in tests/*.mjs; do node --experimental-default-type=module "$t" || exit 1; done
python3 -m http.server 8000
```

Em CSS, editar os módulos e regenerar main.css. Em publicação, build_release.py regenera automaticamente o bundle. A versão de revisão mantém noindex/robots de desenvolvimento; usar o guia SEO_PUBLICACAO.md para gerar a versão publicada com URL confirmado.

## Teste manual
Abrir http://localhost:8000, recarregar sem cache, testar Home, Projects e filtros, About e galeria, Explore (globo e terminal), Labs, tema e idioma; repetir em largura móvel. No Chrome DevTools > Lighthouse, executar Performance em Mobile e Desktop; comparar em condições idênticas. Em Network verificar uma folha CSS, a variante da fotografia e o carregamento simultâneo dos JSON. Metas de referência em produção: LCP <= 2,5 s, INP <= 200 ms e CLS <= 0,1 no percentil 75. São metas, não medições efectuadas. O navegador Chromium do ambiente de revisão bloqueou o localhost (ERR_BLOCKED_BY_ADMINISTRATOR), pelo que a validação visual e o desempenho real ficam por confirmar.
