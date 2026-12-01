# v1.9.3 — Preparação para lançamento

## Instalar

O ZIP de actualização é incremental: foi preparado a partir de `shaquil-brito-website-current.zip` (commit a7b8fc8) com as actualizações 1.9.2, favicon PNG e favicon optimizado sobrepostas. Deve ser aplicado sobre essa versão, não sobre uma versão anterior. Preserva `.git`, o domínio, o workflow e as alterações locais não relacionadas. Se alteraste algum dos ficheiros do ZIP posteriormente, compara e integra manualmente em vez de substituir cegamente.

```fish
cd ~/projectos/shaquil-brito-website
git status --short
python3 tests/static.py
python3 tests/seo.py
node tests/contact.mjs
set destino "../sb-release-test-"(date +%s)
python3 tools/build_release.py "$destino" --url https://shaquilbrito.me/
python3 tools/validate_release.py "$destino" --url https://shaquilbrito.me/
python3 tools/indexnow.py "$destino" --dry-run
git diff --stat
```

A compilação de produção cria 26 URLs indexáveis (13 EN e 13 PT com o conteúdo actual). Mantém os endereços ingleses existentes. Exemplo: `/about.html` e `/pt-about.html`. O selector de idioma passa a navegar para a URL equivalente na produção; localmente continua a alternar o conteúdo por JavaScript. Os conteúdos dinâmicos, nomes próprios e elementos da marca continuam a usar o sistema de tradução existente. Os links `hreflang` são recíprocos e cada versão tem canonical próprio. Os 26 endereços são submetidos pelo IndexNow após o deploy, como antes.

O novo validador executa no workflow antes de publicar, sem dependências de terceiros. As imagens de partilha são JPEG 1200×630 e não são descarregadas durante a navegação normal. As imagens dos projectos são as ilustrações originais, não capturas reais.

## Activar envio directo (opcional até configurar)

1. Entra em https://formspree.io/ e cria um formulário para o portfólio. Configura e confirma o endereço de recepção. Verifica condições, limites e filtros anti-spam da conta.
2. Copia o endpoint que o serviço fornecer (`https://formspree.io/f/IDENTIFICADOR`). Abre `data/settings.json` e preenche `contactFormEndpoint` com esse endereço. Não incluas palavras-passe ou chaves privadas.
3. Faz commit, publica e envia uma mensagem de teste. Confirma a recepção na caixa de correio. O botão muda de `Open email app` para `Send message` quando o endpoint válido está configurado.
4. A interface preserva o rascunho quando o pedido falha e só limpa os campos quando o serviço confirma a aceitação. Não garante entrega na caixa de correio. O honeypot ajuda a reduzir spam, não substitui os filtros do serviço. Testa o comportamento de erro, limite e eventual CAPTCHA conforme a configuração.
5. Se não quiseres um serviço externo, deixa `contactFormEndpoint` vazio: o funcionamento original via mailto mantém-se. As ligações de e-mail continuam disponíveis como alternativa.

## Activar estatísticas (opcional)

1. Em https://dash.cloudflare.com/ abre Web Analytics, adiciona `shaquilbrito.me` e escolhe instalação manual. Não alteres DNS, nameservers ou GitHub Pages.
2. Copia o token público do snippet fornecido pelo painel (não um token privado de API). Preenche `analyticsToken` em `data/settings.json` com o token hexadecimal de 32 caracteres do site.
3. Publica e confirma que o painel recebe dados de visitas de teste. O script é carregado depois do carregamento da página e apenas na produção HTTPS; respeita GPC e DNT. Pode ser bloqueado por extensões. Para desactivar, deixa o campo vazio. Revê os avisos de privacidade e requisitos aplicáveis antes de activar o serviço.

Os dois campos vêm vazios: não existe envio directo nem recolha de estatísticas por serviços externos até à configuração explícita. Existe uma secção bilingue de privacidade em Contactos. A revisão de privacidade final deve considerar o tratamento real de dados e os requisitos legais aplicáveis, incluindo retenção e contacto do titular.

## Verificações manuais após publicação

- Abrir a página principal e `/pt-index.html`, navegar para Sobre, Projectos, Labs, Journal e Contactos em ambas as línguas; verificar os temas e o selector de idioma.
- Verificar o formulário com e sem configuração, testar CVs e links externos.
- Testar partilha da página principal e de um projecto nas redes sociais. Os metadados podem ficar em cache.
- Confirmar GitHub Actions verde e estado do IndexNow. O sitemap mantém o mesmo endereço; não é necessário criar outro. A indexação não é garantida.
- Executar PageSpeed Insights em desktop e mobile, verificar contraste e navegação com teclado. A auditoria no navegador não pôde ser executada neste ambiente (política de navegação bloqueada).
- Os artigos existentes continuam como rascunhos. Só publicar artigos revistos e com autoria e datas reais. O `Article` é gerado apenas quando publicados.

## Documentação oficial

- https://developers.google.com/search/docs/specialty/international/localized-versions
- https://help.formspree.io/articles/building-your-form/submit-forms-with-javascript-ajax/
- https://developers.cloudflare.com/web-analytics/get-started/
