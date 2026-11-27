# Actualização v1.1 — Perfil profissional e portefólio

## Como actualizar

Conserva a v1.0 e extrai a v1.1 para uma pasta diferente. Executa localmente e compara. Se já alteraste dados ou imagens na v1.0, copia manualmente apenas as alterações que pretendes manter (fotografia, CV, links e dados) ou compara as pastas com Git/diff. Não substituas tudo sem guardar uma cópia.

## Conteúdo

As informações provêm da descrição fornecida pelo titular, não de uma verificação independente das competências. A participação no NASA Space Apps Challenge é descrita como trabalho de equipa, sem alegar prémio, classificação, certificação ou emprego na NASA. A ligação https://game.spacemission.earth/ é fornecida pelo titular; a página pública tem o título Space Mission Design Game, mas o conteúdo interactivo não foi verificado. O ano do hackathon, responsabilidades individuais, tecnologias usadas e screenshots reais continuam a confirmar. O estado `hackathon` identifica a natureza colaborativa do jogo, sem avaliar a qualidade ou o grau de conclusão. A classificação `documented` nos sistemas de água e QI não garante que estejam concluídos ou publicados. A stack do QI não foi atribuída sem confirmação específica. Não há alegação de integração real de pagamentos M-Pesa/e-Mola. Lutris, Proton e UMU não são apresentados como competências centrais de engenharia; podem ser adicionados se forem relevantes para um projecto. Não são inventados contactos, datas, links GitHub, experiência profissional ou níveis de domínio.

Os novos SVG são ilustrações originais, não capturas do jogo ou dos sistemas. Substitui-os por screenshots autorizados pela equipa ou teus próprios. Os rascunhos anteriores permanecem no JSON para edição; por defeito não aparecem no portefólio. O Journal ainda contém exemplos assinalados para revisão; desactiva `showArticleDrafts` antes de publicar. Dados ocultos por filtros continuam acessíveis em alojamento estático: remove informação privada antes do deploy.

## Ficheiros principais

- `data/profile.json`: biografia, resumo, interesses, competências pessoais, objectivos e eventos.
- `data/skills.json`: categorias, estados e nomes localizados.
- `data/projects.json`: registos, demonstração e imagens dos projectos.
- `data/timeline.json`: percurso; datas não confirmadas ficam vazias.
- `data/settings.json`: visibilidade dos rascunhos.
- `index.html`, `about.html`, `resume.html`, `js/main.js`, `js/projects.js`, `css/pages.css`, `locales/`: apresentação e funcionalidade.

## Antes de publicar

Confirma todas as descrições, data do hackathon, nome oficial da equipa, contribuição individual, tecnologias dos projectos, estado e links reais. Adiciona fotografia, CV e contactos. Testa todas as páginas em ambas as línguas, temas e ecrãs. Revê o SEO e retira noindex apenas quando o website estiver pronto.
