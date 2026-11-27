# V1.6 — Living Portfolio

Actualização da V1.5 focada na exploração e no movimento, sem substituir o conteúdo pessoal, fotografias, certificados ou estudos de caso. Não inclui código dos repositórios privados. Não necessita de bibliotecas, fontes externas, npm ou backend.

## Novidades
- Rede de partículas desenhada em Canvas na Home, com ligações, movimento suave e reacção à posição do cursor. O canvas é exclusivamente decorativo e não intercepta cliques. A animação pára fora da área visível, em separadores ocultos e quando desactivada. Até 46 nós, resolução limitada a 1.5x.
- Retrato com inclinação 3D limitada, iluminação localizada nos cartões e bandas, ampliação discreta das capas, animações de entrada e indicador de progresso de leitura. O ponteiro nativo mantém-se visível.
- Três percursos exploráveis na Home (projectos, história, laboratório) com botões semânticos, estados seleccionados e ligações verdadeiras.
- Demonstração funcional de conversão decimal/binário/hexadecimal na Home, com slider de 0 a 255 e oito bits que respondem ao valor. Também funciona com teclado e toque.
- Botão de pausa junto ao selector de tema em todas as páginas, com preferência guardada localmente; a preferência de movimento reduzido do sistema prevalece. A pausa não desactiva a navegação ou as ferramentas.
- Traduções EN/PT e interacções não dependentes do cursor em telemóveis. Não há bloqueios à leitura se as animações estiverem desactivadas.

## Ficheiros principais
`css/motion.css`: apresentação, intensidade, responsividade e estilos de movimento. `js/motion.js`: Canvas, inclinação, luz localizada, progresso, percursos e mini demonstração. `js/preflight.js`: preferência antes da primeira renderização. `index.html`: novas secções e elementos. `locales`: textos.

## Rever no navegador local
1. Abre a Home através de HTTP; move o cursor entre texto e fotografia e observa a rede e o retrato.
2. Passa sobre os projectos, muda o idioma e filtra a listagem; confirma que os cartões continuam a responder.
3. Percorre a página, testa os três caminhos e abre as ligações de destino.
4. Na demonstração binária, arrasta para 0, 42 e 255 e usa as setas do teclado; compara com o conversor no laboratório.
5. Pausa as animações, recarrega e muda de página; confirma persistência. Activa a preferência de movimento reduzido no sistema e verifica que é respeitada.
6. Testa modo escuro e claro, janela estreita e ecrã táctil. Verifica contraste, posição dos elementos, fluidez e ausência de scroll horizontal.

## Limitações
Os testes estáticos, de sintaxe, regressão e lógica de movimento em DOM simulado foram executados. A política administrativa do Chromium neste ambiente impede a revisão visual via servidor local; não foram medidos FPS nem confirmada a fluidez em dispositivos reais. A revisão local é necessária. Esta versão não contém alterações que o titular tenha feito à sua cópia da V1.5. Continua em modo de revisão, não publicada.
