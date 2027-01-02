# NítidoCV: instruções para agentes

Editor web de currículos legíveis por ATS. A pessoa preenche um formulário, vê o preview e exporta
PDF ou JSON. Não há login nem banco com currículos: os dados ficam só no navegador (`localStorage`).

Este arquivo é a fonte única das regras do repo. Vale para qualquer agente e para qualquer pessoa.

## Mapa

| Caminho                        | O que é                                                                                                                                                 |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/core/src/model`      | Currículo (`types.ts`), leitura de JSON (`parseResume.ts`) e títulos padrão (`labels.ts`).                                                              |
| `packages/core/src/render`     | Currículo para HTML: `page.ts` monta a página, `sections.ts` as seções, `html.ts` escapa texto e links.                                                 |
| `packages/core/templates`      | Um modelo de currículo por pasta: `page.html` e `style.css`. O editor e o serviço de PDF leem daqui.                                                    |
| `apps/web/src/app`             | Entrada do site, rotas e estilos globais.                                                                                                               |
| `apps/web/src/features/home`   | Página inicial e página de privacidade.                                                                                                                 |
| `apps/web/src/features/editor` | Editor, uma pasta por assunto: `header`, `sections`, `preview`, `import`, `export` e `storage`. As ações do currículo ficam em `resumeReducer.ts`.      |
| `apps/web/src/resume`          | O que a home e o editor sabem de currículo: o exemplo e a página pronta.                                                                                |
| `apps/web/src/i18n`            | Textos da interface em inglês (`en.ts`) e português (`ptBR.ts`).                                                                                        |
| `apps/web/src/ui` e `lib`      | Componentes e funções que não sabem o que é um currículo.                                                                                               |
| `apps/web/api`                 | Funções da Vercel. Só contam usuários e PDFs, no Upstash Redis.                                                                                         |
| `apps/pdf`                     | Serviço Express + Puppeteer que recebe o currículo em JSON, monta o HTML com o `core` e devolve o PDF. As dependências externas entram por `createApp`. |

Uma `feature` não importa de outra, e `ui` e `lib` não importam de `features` (garantido por `pnpm lint`).

Fluxo: `EditorPage` → `useResumeStore` (reducer) → `usePreviewHtml` → `renderResumeHtml` → iframe.
O editor envia o currículo em JSON ao `apps/pdf`, que monta o **mesmo HTML** do preview.

## Comandos

Exigem `pnpm` no PATH (`corepack enable`).

| Para                               | Rode                                                                                                        |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Testar tudo                        | `pnpm test`                                                                                                 |
| Conferir tipos e build             | `pnpm build`                                                                                                |
| Formatar / conferir formato        | `pnpm format` / `pnpm format:check`                                                                         |
| Conferir as regras de código       | `pnpm lint`                                                                                                 |
| Subir o editor em `localhost:5173` | `pnpm dev`                                                                                                  |
| Subir o serviço de PDF             | `docker build -t nitidocv-pdf -f apps/pdf/Dockerfile .`, depois `docker run --rm -p 3000:3000 nitidocv-pdf` |

Antes de dar uma tarefa por pronta: `pnpm test`, `pnpm build`, `pnpm lint` e `pnpm format:check`.
O GitHub Actions repete essas verificações em cada PR e também constrói a imagem do serviço de PDF.

## Invariantes

1. **`packages/core` não depende de React, DOM nem rede.** Recebe dados e devolve string.
   _Garantido por:_ revisão.
2. **Preview e PDF usam o mesmo HTML.** Nunca criar um segundo renderizador para o PDF.
   _Garantido por:_ `apps/pdf/test/createApp.test.ts`.
3. **O HTML final é autossuficiente**: CSS embutido, nenhum marcador `{{...}}` sobrando.
   _Garantido por:_ `packages/core/test/render/page.test.ts`.
4. **Texto digitado pela pessoa passa por `escapeHtml`** antes de entrar no HTML.
   Link passa por `renderLink`, que só aceita `http` e `https`. _Garantido por:_ teste para o resumo e
   para os links; revisão para os demais campos.
5. **O currículo continua legível por ATS**: coluna única, texto selecionável, títulos em `h2`,
   sem informação que exista só em imagem ou ícone. _Garantido por:_ revisão.
6. **Conteúdo de currículo não vai para log, métrica nem Redis.** _Garantido por:_ teste para os erros
   do serviço de PDF; revisão para o resto.
7. **O serviço de PDF não aceita HTML pronto, não executa scripts e não acessa a rede.**
   _Garantido por:_ `apps/pdf/test/`.

## Antes de…

| Antes de…                                      | Saiba                                                                                                                                                                                                                                              |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| criar uma seção no currículo                   | Mude junto: `types.ts`, `parseResume.ts`, `sections.ts` e `page.ts` (a seção e seu marcador), `page.html`, `resumeReducer.ts` (`ListSection`), um formulário em `sections/` registrado em `EditorSections.tsx`, `resume.example.json` e os testes. |
| mudar o formato do JSON                        | Quem já exportou um arquivo precisa conseguir importá-lo, e quem já tem um rascunho salvo precisa conseguir abri-lo (`resumeDraft.ts`). Campo novo é opcional ou ganha valor padrão em `parseResume`, a única porta de entrada de JSON.            |
| mexer nas fontes do PDF                        | O Chromium do serviço só enxerga `apps/pdf/fonts`, igual em toda hospedagem. O `hintstyle` do `fonts.conf` mantém as quebras de linha iguais às do preview (garantido por `layout.test.ts`).                                                       |
| renomear arquivo em `apps/pdf/src`             | A Vercel escolhe a entrada pelo nome: um `app.ts` ou `index.ts` toma o lugar do `server.ts`, que também precisa importar `express`.                                                                                                                |
| criar outro modelo                             | O nome da pasta (`classic`) está fixo em `usePreviewHtml.ts` e em `resumePage.ts`, no serviço de PDF. Mude os dois.                                                                                                                                |
| guardar ou enviar um dado                      | A página `/privacy` diz tudo que o site guarda, envia e por quanto tempo. Mude o texto em `privacy`, nos dois arquivos de `apps/web/src/i18n`, e a data.                                                                                           |
| testar métricas                                | `/api` só existe na Vercel. No `pnpm dev` as chamadas falham em silêncio, e a home não mostra número.                                                                                                                                              |
| chamar outro endereço ou carregar algo de fora | O navegador bloqueia tudo que não está no `Content-Security-Policy` de `apps/web/vercel.json` (garantido por `securityHeaders.test.ts`). No `pnpm dev` ele não vale: teste na prévia da Vercel.                                                    |
| escrever um texto na tela                      | Ele vai nos dois arquivos de `apps/web/src/i18n`. Faltando em um deles, o build falha.                                                                                                                                                             |
| mudar a aparência                              | Leia o [DESIGN.md](apps/web/DESIGN.md). As cores ficam em `theme.css`.                                                                                                                                                                             |

## Padrão de código

Vale para todo código **novo ou tocado**. Código antigo fora do padrão é corrigido quando a tarefa
passar por ele, não em refatoração avulsa.

**Tamanho e forma**

- Funções de 4 a 20 linhas; divida se passar. Em componente React, o limite vale para a lógica: o
  JSX pode passar, mas acima de umas 80 linhas extraia um componente.
- Arquivos abaixo de 500 linhas (garantido por `pnpm lint`), divididos por responsabilidade.
- Uma coisa por função, uma responsabilidade por módulo.
- Retorno antecipado em vez de `if` aninhado. No máximo 2 níveis de indentação de lógica; o
  aninhamento do JSX não conta.
- Sem duplicação: extraia a lógica comum para uma função ou módulo.

**Nomes e tipos**

- Nomes específicos e únicos, de preferência com menos de 5 resultados no grep. Evite `data`,
  `handler`, `Manager`. Exceção: nomes que a ferramenta exige.
- Tipos explícitos. Nada de `any` (garantido por `pnpm lint`) nem função sem tipo. Dado externo entra como `unknown` e é
  validado. Tipos do currículo vêm de `@ats-resume/core`, nunca redeclarados.
- Mensagem de erro inclui o valor recebido e o formato esperado. Exceção: conteúdo do currículo
  (invariante 6); nesse caso, cite o campo e o tipo recebido.

**Comentários**

- Escreva o PORQUÊ, não o QUÊ. Não apague comentários em refatoração: eles guardam a intenção.
- Função pública tem docstring com a intenção e um exemplo de uso.
- Cite a issue ou o commit quando a linha existe por causa de um bug ou limite externo.

**Testes**

- Tudo roda com `pnpm test` (Vitest). Os testes ficam em `test/`, ao lado de `src/` e com as
  mesmas pastas: dentro de `src/` eles iriam para o `dist`.
- Função nova ganha teste. Correção de bug ganha teste de regressão que falha sem a correção.
- Rede, Redis e navegador são simulados com classes falsas nomeadas (`FakeRedis`), não com stubs
  soltos no teste.
- Rápidos, independentes, repetíveis, autoverificáveis e escritos junto com o código.

**Dependências e estrutura**

- Injete dependências por parâmetro ou construtor, não por import global.
- Biblioteca externa de I/O (Redis, Puppeteer) fica atrás de uma interface pequena do projeto.
  React, Tailwind e ícones são usados direto.
- Organize por assunto, não por tipo de arquivo. O que só o editor usa fica em `features/editor`, na pasta do
  assunto. Vai para `ui/` ou `lib/` só o que não sabe o que é um currículo.

**Formato e log**

- Prettier com a configuração padrão. Estilo não se discute além disso.
- Log de serviço em JSON estruturado. Texto simples só para saída lida por pessoas.

## Commits, PRs e issues

- Assunto curto, no imperativo, em inglês. Uma mudança operacional por commit.
- Sem `Co-Authored-By` e sem assinatura de ferramenta, em commit ou PR. Autor é o do `git config`.
- PR descreve o que mudou no fluxo, os caminhos, configurações e variáveis afetados e os comandos de
  verificação rodados. Screenshot só quando a tela muda.
- Issue nova usa um modelo de [.github/ISSUE_TEMPLATE](.github/ISSUE_TEMPLATE): `bug.md` ou
  `tarefa.md`. Seção sem conteúdo é apagada, não fica vazia.
- O repo vai ser público: nada de segredo, dado pessoal ou caminho de máquina local.

## Manter este contexto atual

- A regra muda no **mesmo PR** que o código que ela descreve.
- O texto diz o estado atual. Histórico fica no git.
- Ao criar um teste ou lint que garanta um invariante, atualize o _Garantido por_.
- Só crie `docs/<tema>.md` quando este arquivo passar de umas 200 linhas.

## Pendências

O que o código ainda não cumpre:

- Quem gera um UUID novo a cada chamada ainda infla o contador de usuários. Na Vercel, o limite por IP do Firewall só torna isso lento.
- O limite por minuto do `apps/pdf` conta na memória de cada cópia. Com mais de uma cópia, o limite se multiplica. Na Vercel, o limite por IP do Firewall cobre isso.
