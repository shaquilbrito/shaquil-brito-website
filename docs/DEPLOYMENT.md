# Publicação (ainda não executada)

## Antes de publicar
1. Personaliza foto, CV, contactos, links e conteúdos. Confirma permissões para projectos de grupo. Remove dados privados dos ficheiros, incluindo histórico Git se necessário.
2. Define `showDrafts:false` em `data/settings.json`, revê conteúdos publicados. Confirma que nenhum rascunho privado continua nos JSON.
3. Define `domain` em `data/profile.json` com o URL real para referência. Este campo é documental, não altera automaticamente os metadados. Actualiza títulos, descriptions, Open Graph, `og:url`, `og:image` (URLs absolutas), canonical e JSON-LD nos HTML. Adiciona imagem de partilha real. Se quiseres indexação, remove `noindex` das páginas públicas (mantém nas páginas de rascunho/404), muda `robots.txt` para permitir páginas públicas e preenche `sitemap.xml` com URLs absolutas reais. O domínio shaquilbrito.com não foi adquirido nem verificado. Não indexes esta versão de revisão.
4. Executa os testes, verifica no telemóvel e confirma acessibilidade.

## Git / GitHub Pages
Cria um repositório vazio no GitHub, por exemplo `shaquilbrito.github.io` se esse for efectivamente o username. No terminal na pasta do projecto:

```bash
git init
git add .
git commit -m "Initial personal website"
git branch -M main
git remote add origin URL_REAL_DO_REPOSITORIO
git push -u origin main
```

Configura Settings → Pages → Deploy from a branch → main / root (nomes dos menus podem mudar). Aguarda a confirmação do GitHub e utiliza o URL fornecido. Para um repositório de projecto, o endereço será normalmente `https://USERNAME.github.io/REPOSITORIO/`. Os caminhos relativos estão preparados. A página 404 usa caminhos relativos e pode não encontrar assets em URLs inexistentes profundamente aninhados; se precisares desse caso, ajusta a base ao caminho de publicação real.

GitHub Pages em repositório público é uma opção de alojamento estático; confirma regras/plano antes de publicar. Não guardes conteúdos privados no repositório. Para actualizar: `git add .`, `git commit -m "Describe changes"`, `git push`.

## Domínio e HTTPS
Compra domínio apenas se disponível. Adiciona-o em Settings → Pages → Custom domain, configura DNS segundo documentação oficial (os registos dependem do domínio e fornecedor). Confirma domínio e activa Enforce HTTPS após o certificado. Não adivinhes registos DNS. Actualiza canonical, Open Graph e sitemap após confirmar endereço.

Documentação oficial: https://docs.github.com/en/pages

## Problemas
404: confirma pasta e nome index.html, ramo e maiúsculas. JS/JSON não carrega: verifica consola e raiz. HTTPS pendente: confirma DNS e estado do certificado. Não afirmes que está online sem testar URL.

## Exportação v1.7.4
Em vez de publicar a pasta de desenvolvimento inteira, gera uma cópia com `python3 tools/build_release.py ../public-site` ou, depois de confirmar o endereço final, `python3 tools/build_release.py ../public-site --url URL_HTTPS_REAL`. Revê a cópia, dados pessoais, autorizações e ligações; publica apenas o conteúdo da cópia. A exportação não envia ficheiros para nenhum serviço.
