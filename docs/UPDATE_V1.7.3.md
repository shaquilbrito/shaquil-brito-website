# V1.7.3 — Photographic Journal

Actualização da V1.7.2. A página About contém agora uma galeria de 12 fotografias, com filtros, miniaturas locais WebP, visualização ampliada, navegação por teclado e legendas em português e inglês. A linha temporal inclui quatro novos acontecimentos; o currículo inclui a FACIM e a visita à TVM. A página de detalhe do Sistema QI inclui a fotografia dos bastidores, com o texto do código desfocado. As restantes experiências e as optimizações anteriores permanecem.

## Fontes e contexto

- 19/12/2023: visita ao local onde o amigo estudava. Não se atribui nome à instituição nem formação profissional ao titular.
- FACIM 2025: acompanhou um engenheiro, antigo estudante da UEM, que pretendia apresentar a sua máquina. A experiência envolveu mentoria e contacto com outros projectos. Não se atribui a autoria da máquina ao titular. O dia exacto da actividade não foi confirmado.
- 30/10/2026: visita à TVM, na cadeira de Sistemas de Multimédia. As fotografias mostram o estúdio e as instalações; não se afirma ter trabalhado na TVM ou apresentado um noticiário.
- Sistema QI: fotografia do editor e terminal durante o desenvolvimento. Não se publicam credenciais nem o código privado; o original não está no ZIP.
- Retrato e outra fotografia de ambiente informático: sem data ou contexto adicional atribuído.

## Antes de publicar

Esta é uma revisão local. Confirma a autorização das pessoas identificáveis nas fotografias de grupo e a autorização para divulgar imagens das instalações e da máquina, quando necessária. Se não estiver disponível, elimina os registos relevantes de `data/memories.json`, `data/timeline.json` e os correspondentes ficheiros em `assets/images/memories/` (não basta ocultá-los da interface). Revê também a imagem desfocada do Sistema QI antes da publicação. As fotos são armazenadas sem metadados EXIF; a versão anterior e o retrato principal foram preservados.

## Testes

Executados: `python3 tests/static.py` e os cinco scripts `node tests/*.mjs` (individualmente), incluindo filtros e navegação circular da galeria. A revisão visual e a interacção no navegador real continuam a precisar de validação. Não foi alterado o motor de partículas ou de desempenho.
