# v1.7.4 — Estabilização e presença profissional

## Confirmado pelo titular
- LinkedIn criado, com três projectos publicados; URL do perfil e URL/título das três publicações ainda por fornecer.
- O GitHub já tem código de sistemas; os repositórios do Sistema de Gestão de Água e do Sistema QI são privados. Não expor URLs privadas nem código. Os cartões identificam essa condição.
- Facebook, Instagram e YouTube profissionais ainda por criar. Permanecem ocultos enquanto não existirem URLs confirmados. GitHub, e-mail e WhatsApp anteriormente configurados permanecem inalterados.

## Alterações técnicas
- Carregamento independente dos dados secundários por página, para que uma falha de conteúdo não impeça toda a interface de carregar; indicação bilingue em caso de falha.
- Menu móvel com altura limitada e scroll próprio em ecrãs baixos; melhoria preventiva de quebra de texto e impressão do currículo no tema escuro.
- Links externos com credenciais embutidas rejeitados; links de código privado não são apresentados; links de currículo desactualizados removidos ao ficar indisponível.
- Novo utilitário de exportação `tools/build_release.py`, que cria outra pasta sem registos de rascunho, sem documentação/testes, e prepara SEO e 404 quando o URL final é confirmado. Não publica automaticamente. Os rascunhos ficam preservados na edição de trabalho. Confirmar manualmente fotografias, documentos e dados de contacto antes de publicar.
- Referências de versão actualizadas para reduzir o risco de cache antigo.

## Pendências
1. URL real do LinkedIn e dos três posts; URLs públicas dos repositórios/demos e novas imagens, quando fornecidas.
2. Perfis profissionais Facebook, Instagram, YouTube e outros apenas se criados.
3. Currículo em PDF aprovado pelo titular, primeiros artigos aprovados, domínio/URL definitivo e permissões das fotografias.
4. Revisão visual e interacções em browsers reais e dispositivos físicos. Chromium bloqueou navegação local com ERR_BLOCKED_BY_ADMINISTRATOR; não houve deploy nem teste de links externos.

O utilitário de exportação deixa indexação desactivada por defeito. Para preparar indexação, usar `python3 tools/build_release.py ../public-site --url URL_HTTPS_REAL`. Usar destino novo. As páginas de detalhe dinâmico permanecem noindex; metadados específicos de cada estudo de caso exigem futura geração de páginas individuais para SEO completo.
