# Personalização

Abre a pasta no VS Code e modifica os seguintes ficheiros. Faz uma alteração de cada vez e recarrega o navegador.

| Informação | Ficheiro / chave |
|---|---|
| Nome, biografia, universidade, slogan, localização | `data/profile.json` |
| Foto | copia para `assets/images/profile/`, define `portrait` e `portraitIsPlaceholder:false` |
| E-mail e redes | `data/social-links.json` (e-mail sem mailto, URLs completas https) |
| CV PDF | copia para `assets/documents/`, define `resumePdf` |
| Competências | `data/skills.json`, estados `practical`, `academic`, `learning`, `exploring` ou `confirmed` |
| Timeline | `data/timeline.json`, datas opcionais |
| Projectos | `data/projects.json` |
| Artigos | `data/articles.json` |
| Textos da interface | `locales/en.json` e `locales/pt.json` |
| Cores/fontes | `css/variables.css` |
| Logótipo | `assets/logos/`, `favicon.svg` e marca textual nos HTML |
| Rascunhos / idioma inicial | `data/settings.json` |

Exemplo: depois de copiar `foto.webp`, coloca `"portrait": "assets/images/profile/foto.webp", "portraitIsPlaceholder": false` no perfil. Usa uma imagem comprimida. O monograma é um desenho abstracto, não um retrato.

Preenche `certifications`, `experience`, `languages` e `events` apenas com informação real. Cada item pode ser uma string ou objecto com `en` e `pt`. O CV mostra essas secções quando preenchidas. Actualiza também título, descrições, JSON-LD e nome de marca estático nos HTML se alterares a identidade; os dados principais são renderizados dinamicamente, os metadados iniciais não.

Antes de publicar confirma os links, direitos sobre imagens e informação dos projectos de grupo. Apaga rascunhos privados dos JSON (ocultação visual não é privacidade).
