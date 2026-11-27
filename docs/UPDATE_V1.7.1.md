# V1.7.1 — Performance update

Objectivo: reduzir o trabalho por fotograma sem remover nenhuma experiência da V1.7.

- `js/motion.js`: até 85 pontos por rede como anteriormente; agrupa ligações em oito bandas de opacidade, desenha pontos num único caminho, limita a cadência em repouso a 30 fps e permite até 60 fps quando o cursor está sobre a rede. Não redesenha enquanto fora do ecrã ou com o separador oculto. Mantém representação estática em pausa. DPR limitado a 1,25 para reduzir o custo em ecrãs HiDPI; pode reduzir ligeiramente a nitidez do Canvas.
- `js/immersive.js`: converte coordenadas geográficas e grelha em vectores uma vez e projecta com produtos escalares. Preserva a geometria, os pontos de terra e o marcador de Maputo.
- `css/layout.css`: cabeçalho opaco com a cor original, sem `backdrop-filter`, reduzindo trabalho de composição durante o scroll.
- `css/immersive.css`: pulsação da estrela por opacidade em vez de animar sombras.
- As preferências de tema, língua e pausa continuam a funcionar. As fotografias, certificados e dados pessoais permanecem intactos.

## Verificação
`python3 tests/static.py`, `node tests/logic.mjs`, `node tests/motion.mjs`, `node tests/immersive.mjs`, `node tests/performance.mjs` e `node --check` para módulos JS. Os testes de desempenho simulam uma cadência de 60 Hz, verificam operações de desenho e suspensão; não são uma medição de FPS em hardware real.

## Teste no CachyOS
Abre a nova versão com `python3 -m http.server 8000 --bind 127.0.0.1`, actualiza sem cache (Ctrl+Shift+R) e compara o scroll, a rede e a rotação do globo. Se houver lentidão, usa o botão de pausa para comparar. No navegador, o painel Performance das ferramentas de desenvolvimento permite registar o scroll durante alguns segundos e observar os fotogramas. A causa exacta no dispositivo do titular ainda não foi medida.
