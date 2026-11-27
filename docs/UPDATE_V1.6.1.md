# V1.6.1 — Correcção de visibilidade da rede

- Na V1.6, a rede tinha poucos pontos, linhas pouco contrastantes, opacidade e máscara; com movimento reduzido ou pausa desaparecia. A causa exacta no computador do titular ainda não foi confirmada.
- A V1.6.1 aumenta a densidade (até 85 nós por área), o contraste, o tamanho dos pontos e a reacção ao cursor. A rede continua atrás dos conteúdos da Hero, sem bloquear cliques.
- Novo painel `Everything is connected` / `Tudo está ligado`, imediatamente abaixo da apresentação, com fundo escuro, rede visível e estado de movimento. Responde ao rato e ao toque. Sem animações, apresenta uma rede estática; existe um SVG de fallback caso o canvas não inicialize.
- A preferência de movimento reduzido do sistema continua a prevalecer. O botão junto ao tema pausa/retoma o movimento. Não são necessárias novas dependências.

## Verificar
Extrai a nova versão para outra pasta e inicia o servidor HTTP. Abre a Home, faz Ctrl+Shift+R e procura o painel. Em caso de dúvida, na consola do navegador executa `matchMedia('(prefers-reduced-motion: reduce)').matches` e `localStorage.getItem('sb-motion')` para diagnosticar. O estado `true` no primeiro ou `off` no segundo explica a ausência de animação. Não alteres preferências de acessibilidade sem desejar fazê-lo.

## Testes
Testes estáticos, regressão JavaScript e lógica de movimento aprovados. O Chromium bloqueou a navegação (`ERR_BLOCKED_BY_ADMINISTRATOR`), pelo que a aparência e a fluidez reais devem ser verificadas no computador do titular. Não foi publicada nenhuma versão. Alterações locais não incluídas.
