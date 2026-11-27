# Shaquil Brito — publicação e SEO v1.9.0

## 1. Testar e rever

Na pasta do website (código-fonte):

```bash
python3 -m http.server 8000
```

Abre http://localhost:8000. Verifica a Home, About, Projects, Resume e Contact em ambos os idiomas e no telemóvel. O design não foi reformulado. O número pessoal foi removido dos dois CV públicos e a ligação do WhatsApp pessoal desactivada; os PDFs originais fora deste ZIP não foram alterados. O email continua público. Revê fotografias, certificados e autorização de outras pessoas nas fotografias. Nunca publiques dados de clientes ou participantes.

## 2. Escolher o endereço definitivo

Pode ser um domínio próprio ou o endereço HTTPS de um alojamento estático. Não é necessário comprar um domínio para que o Google possa indexar o website. A disponibilidade de domínios sugeridos não foi verificada.

## 3. Gerar uma cópia pública

Para uma cópia de revisão sem indexação:

```bash
python3 tools/build_release.py ../public-preview
```

Para produção (substitui o endereço abaixo pelo teu endereço real, incluindo o subdirectório se existir):

```bash
python3 tools/build_release.py ../public-site --url https://teu-dominio.example/
```

O endereço `.example` acima é exclusivamente ilustrativo. Não publiques com ele. A pasta de destino deve ser nova, fora da pasta do código-fonte. Publica o conteúdo de `public-site`, não a edição de desenvolvimento. Não alteres manualmente o `robots.txt` e o sitemap do código-fonte. O build com o URL HTTPS real habilita a indexação nas 13 páginas públicas actuais (8 páginas principais e 5 projectos), gera canonicals, sitemap, metadados sociais e ProfilePage/Person com os quatro perfis. Templates de detalhes genéricos e 404 continuam noindex. Os rascunhos e ligações privadas são excluídos. `noindex` e robots.txt não são mecanismos de privacidade: não alojes os rascunhos em locais públicos.

## 4. Google Search Console

1. Acede a https://search.google.com/search-console/ e adiciona a propriedade do teu domínio ou URL prefixado.
2. Verifica a propriedade pelo método disponível (DNS TXT ou método HTML suportado pelo alojamento).
3. Confirma que a página principal e o sitemap carregam por HTTPS e não têm `noindex`.
4. Em Sitemaps, submete `sitemap.xml` (usa o endereço exacto indicado no Search Console).
5. Em Inspecção de URL, testa a Home e solicita indexação. Repete para About e os projectos principais, se necessário.
6. Acompanha os relatórios de páginas indexadas, impressões, cliques e consultas com “Shaquil Brito” e “Shaquil Zurate Brito”. A indexação e o posicionamento não são garantidos.
7. Adiciona o endereço real ao LinkedIn, GitHub, Instagram e Facebook.

Documentação oficial: https://developers.google.com/search/docs/appearance/structured-data/profile-page ; https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview ; https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl .

## 5. Manutenção de conteúdo

Edita `data/projects.json` e `data/articles.json`; gera de novo as páginas de revisão com `python3 tools/seo.py` e a cópia pública com `build_release.py`. As páginas públicas de projecto recebem URLs estáveis como `project-water-management.html`. Mantém os IDs estáveis. Os artigos só são gerados quando `published` for verdadeiro; não foram publicados rascunhos nesta actualização. O SEO tem metadados estáticos em inglês, com a interface bilingue existente; URLs distintas em português com `hreflang` são uma evolução futura, não foram adicionadas anotações falsas para páginas que não existem. As gravações e capturas reais podem ser integradas quando forem fornecidas. Não foi criada marcação VideoObject sem vídeos.

## 6. Testes

```bash
python3 tests/static.py
python3 tests/seo.py
for f in tests/*.mjs; do node --experimental-default-type=module "$f"; done
```

Testes estáticos, testes JS com DOM simulado e geração de preview/produção passaram. A produção foi testada com um domínio fictício reservado, apenas em pasta temporária. O teste visual real por Chromium foi bloqueado pelo ambiente local; falta validar a interface no teu navegador. Não foi realizado alojamento nem submetido um sitemap à Google.
