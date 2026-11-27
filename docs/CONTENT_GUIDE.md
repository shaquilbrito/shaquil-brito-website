# Adicionar conteúdo

## Projecto
Duplica uma entrada de `data/projects.json`, atribui um ID único (ex. `task-manager`), nome, categoria e descrições EN/PT. Mantém as chaves do modelo. `technologies` é um array de strings. `image` é caminho local; `imageAlt` pode ser `{ "en": "...", "pt": "..." }`. Estados: `draft`, `prototype`, `in-progress`, `completed`, `concept`. `published` determina visibilidade quando `showDrafts` é falso; `featured` determina destaque na Home (máximo três). `date` pode ficar vazio. `team`, `problem`, `solution`, `contribution` são textos bilingues ou null. `features`, `challenges`, `lessons`, `future` são arrays de textos bilingues. Ligações github/demo são opcionais.

Exemplo: `"description": {"en":"A learning project", "pt":"Um projecto de aprendizagem"}`. Página: `project-details.html?id=task-manager`.

## Artigo
Duplica uma entrada de `data/articles.json`. Usa ID único, `title`, `category`, `description` bilingues, `date` (AAAA-MM-DD, se confirmada), `image`, `published`, `featured`. O conteúdo é um array de blocos:

```json
[
  {"type":"heading","text":{"en":"Introduction","pt":"Introdução"}},
  {"type":"paragraph","text":{"en":"Text here.","pt":"Texto aqui."}},
  {"type":"code","text":"console.log('Hello');"},
  {"type":"image","src":"assets/images/journal/my-image.webp","alt":{"en":"Diagram","pt":"Diagrama"}}
]
```

Não uses HTML dentro dos textos; o renderizador trata-os como texto seguro. Tempo de leitura aproximado (220 palavras/minuto). Página: `article.html?id=...`. Revê o conteúdo antes de marcar como publicado.

## SB Labs
Cria módulo em `js/labs/`, adiciona HTML semântico em `labs.html`, traduções nos dois dicionários e inicialização em `js/main.js`. Não uses `eval`. Valida dados e adiciona testes. As duas experiências existentes são executáveis.

## Recursos
Os SVG foram criados para este projecto, não são screenshots reais. Não há assets externos. Substitui os placeholders por material próprio ou devidamente licenciado e regista origem/licença.

Na v1.1, `hackathon` identifica projectos de hackathon, e `documented` identifica um projecto desenvolvido cujo estado final não foi confirmado. `showDrafts` controla os projectos; `showArticleDrafts` controla os artigos. As competências aceitam nomes simples ou objectos EN/PT em `items`, e estados `practical`, `academic`, `learning`, `exploring` (ou `confirmed` para compatibilidade).
