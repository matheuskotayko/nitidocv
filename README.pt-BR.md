<h1 align="center">NítidoCV</h1>

<p align="center">
  <a href="README.md">English</a> · <strong>Português</strong>
</p>

> Um editor de currículos para quem se candidata por sistemas que leem o PDF antes de qualquer
> pessoa. Preencha um formulário, veja o currículo se montar ao lado e baixe um PDF A4 com texto
> que esses sistemas (ATS) conseguem ler.

**[Use em nitidocv.vercel.app](https://nitidocv.vercel.app)** ou [abra o editor com um exemplo preenchido](https://nitidocv.vercel.app/editor?example).

[![Checks](https://github.com/matheuskotayko/nitidocv/actions/workflows/checks.yml/badge.svg)](https://github.com/matheuskotayko/nitidocv/actions/workflows/checks.yml)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Node](https://img.shields.io/badge/node-24-blue)](.nvmrc)

<p align="center">
  <img src=".github/assets/editor.pt-BR.jpg" alt="Editor com as seções, o formulário e o preview do currículo lado a lado" width="820" />
</p>

**Tecnologias:** TypeScript, React, Node.js, Express, Puppeteer, Docker, Vercel, GitHub Actions.

## Por que usar

- **Feito para ser lido por máquina.** Uma coluna, títulos de seção de verdade e texto selecionável. Nenhuma informação existe só em imagem.
- **Sem conta.** O currículo fica salvo no seu navegador. Exporte para JSON para ter uma cópia e importe esse arquivo para continuar em outro computador.
- **Em português e inglês.** Trocar o idioma no editor traduz a interface e os títulos padrão das seções. O texto que você escreveu não é traduzido.

## Decisões técnicas

Cada item aponta para os testes que o verificam.

- **O serviço de PDF não confia no que recebe.** Ele aceita os dados do currículo, não HTML, e escapa o texto antes de montar a página. O Chromium imprime com scripts desligados e chamadas de rede bloqueadas, então um currículo não executa código nem alcança a rede do servidor. Testes: [`pdfRenderer.test.ts`](apps/pdf/test/pdfRenderer.test.ts), [`page.test.ts`](packages/core/test/render/page.test.ts).
- **O preview e o PDF saem do mesmo HTML.** Um único renderizador monta a página em um pacote que não depende de React. Um teste verifica que o serviço imprime essa mesma página, e outro a abre no Chromium para confirmar que as linhas quebram no mesmo lugar na tela e no papel. Testes: [`createApp.test.ts`](apps/pdf/test/createApp.test.ts), [`layout.test.ts`](apps/pdf/test/layout.test.ts).
- **As exportações esperam a extração do Chromium.** No primeiro uso, a biblioteca (`@sparticuz/chromium`) extrai o navegador e trata como pronto um arquivo ainda pela metade, então um segundo pedido nesse intervalo falhava. Agora o serviço faz esse pedido esperar a extração terminar. Teste: [`pdfRenderer.test.ts`](apps/pdf/test/pdfRenderer.test.ts).
- **A importação aproveita os campos válidos de um arquivo com erro.** O JSON é validado campo a campo, e o editor lista o que ignorou e por quê. Teste: [`parseResume.test.ts`](packages/core/test/model/parseResume.test.ts).
- **O conteúdo do currículo fica fora dos logs.** Quando uma exportação falha, o serviço registra só o tipo do erro, porque a mensagem poderia conter parte do currículo. Teste: [`createApp.test.ts`](apps/pdf/test/createApp.test.ts).

Cada pull request roda mais de 200 testes, constrói a imagem Docker do serviço de PDF e exporta um PDF de verdade com ela.

## Como funciona

```
formulário ──> currículo em JSON ──┬──> renderizador ──> preview
                                   ├──> serviço de PDF ──> renderizador ──> cv.pdf
                                   └──> resume.json
```

O editor roda no navegador. Só a exportação de PDF sai dele: o currículo vai para o serviço de
PDF, que monta a mesma página e a imprime com o Chromium.

| Pasta                            | O que tem                                                     |
| -------------------------------- | ------------------------------------------------------------- |
| [`packages/core`](packages/core) | Modelo do currículo e renderizador de JSON para HTML          |
| [`apps/web`](apps/web)           | Página inicial e editor em React, além das funções de métrica |
| [`apps/pdf`](apps/pdf)           | Serviço Express + Puppeteer que transforma o currículo em PDF |

## Começando

Para rodar na sua máquina, você precisa de Node 24, pnpm 10 (`corepack enable` instala) e, para exportar PDF, Docker.

```bash
git clone https://github.com/matheuskotayko/nitidocv.git
cd nitidocv
pnpm install
cp apps/web/.env.example apps/web/.env.local
pnpm dev
```

Abra <http://localhost:5173/editor> e clique em **Ver exemplo**. Em outro terminal, suba o serviço de PDF:

```bash
docker build -t nitidocv-pdf -f apps/pdf/Dockerfile .
docker run --rm -p 3000:3000 nitidocv-pdf
```

## Uso

- **Escolher o idioma:** selecione português ou inglês na barra do topo. Trocar o idioma no editor também altera os títulos padrão das seções do currículo. Para fazer o currículo no outro idioma, mude o idioma do currículo em **Títulos e ordem**.
- **Mudar títulos e ordem:** em **Títulos e ordem**, escreva seus títulos e mova as seções com as setas.
- **Guardar o trabalho:** o editor salva no seu navegador enquanto você digita. Clique em **Exportar JSON** para ter uma cópia ou mudar de aparelho.
- **Apagar:** clique em **Limpar tudo**. Faça isso antes de sair de um computador compartilhado.
- **Continuar depois:** clique em **Importar JSON** e escolha o arquivo.
- **Baixar o currículo:** clique em **Baixar PDF**.

## Configuração

| Variável                               | Onde                           | Para que serve                                                                            |
| -------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------- |
| `VITE_PDF_SERVICE_URL`                 | `apps/web/.env.local` e Vercel | Endereço do serviço de PDF. Obrigatória para exportar.                                    |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | serviço de PDF e Vercel        | Upstash Redis dos contadores da home. Opcional.                                           |
| `PORT`                                 | serviço de PDF                 | Porta do serviço. Padrão: `3000`.                                                         |
| `ALLOWED_ORIGINS`                      | serviço de PDF                 | Sites que podem pedir PDF, separados por vírgula. Padrão: `http://localhost:5173`.        |
| `EXPORTS_PER_MINUTE`                   | serviço de PDF                 | PDFs por minuto para cada IP. Padrão: `10`.                                               |
| `MAX_CONCURRENT_EXPORTS`               | serviço de PDF                 | PDFs ao mesmo tempo. Cada um abre um navegador. Padrão: `2`.                              |
| `TRUST_PROXY_HOPS`                     | serviço de PDF                 | Quantos proxies existem na frente do serviço, para identificar o IP correto. Padrão: `0`. |

## Publicação

O site e o serviço de PDF são publicados separadamente.

1. **Serviço de PDF:** importe o repositório na Vercel com `apps/pdf` como pasta raiz. O resto vem do [`vercel.json`](apps/pdf/vercel.json). Defina `TRUST_PROXY_HOPS` como `1`. No **Firewall** do projeto, crie um limite por IP para `/export-pdf`, porque cada cópia do serviço conta os pedidos sozinha.
2. **Site:** importe o repositório de novo, como um segundo projeto, com `apps/web` como pasta raiz. O resto vem do [`vercel.json`](apps/web/vercel.json). Defina `VITE_PDF_SERVICE_URL` com o domínio de produção do serviço de PDF e ponha o mesmo domínio no `connect-src` do `vercel.json`: o navegador bloqueia qualquer outro. No **Firewall** do projeto, crie um limite por IP para `/api/metrics-user`.
3. **Ligar os dois:** no projeto do serviço de PDF, defina `ALLOWED_ORIGINS` com o domínio de produção do site e publique de novo. As prévias do site têm outro endereço, então o serviço recusa exportar a partir delas.
4. **Contadores (opcional):** crie um Redis na Upstash e defina `KV_REST_API_URL` e `KV_REST_API_TOKEN` no serviço de PDF e na Vercel. Sem eles, a home não mostra número. Com eles, a quantidade de PDFs aparece a partir de 50.

O serviço de PDF também roda em qualquer hospedagem que aceite contêineres, com a mesma imagem Docker de [Começando](#começando). Nesse caso, `TRUST_PROXY_HOPS` depende da hospedagem.

## Privacidade e segurança

- O conteúdo do currículo fica salvo no seu navegador (`localStorage`), sem criptografia, e só sai dele quando você exporta o PDF. **Limpar tudo** apaga a cópia salva.
- A home gera um ID aleatório por navegador para contar visitantes. Com o Redis configurado, esse ID é guardado por um ano e não é vinculado ao currículo.
- O site tem uma página de privacidade em `/privacy`, escrita para a LGPD. Se publicar sua própria cópia, troque o nome do responsável e o endereço do repositório em [`site.ts`](apps/web/src/features/home/site.ts) e confira se o texto continua valendo.
- O serviço de PDF não tem login. Antes de publicá-lo, defina `ALLOWED_ORIGINS` com o endereço do seu site e `TRUST_PROXY_HOPS` conforme a hospedagem. O limite por IP e o de PDFs simultâneos reduzem o abuso, mas não substituem a proteção da hospedagem.
- Achou uma vulnerabilidade? [Avise em particular](https://github.com/matheuskotayko/nitidocv/security/advisories/new).

## Contribuindo

Leia o [AGENTS.md](AGENTS.md): ele tem o mapa do projeto, os invariantes e o padrão de código,
para pessoas e para agentes. Antes de abrir um PR:

```bash
pnpm test
pnpm build
pnpm lint
pnpm format:check
```

## Créditos

Inspirado na ideia do [ats-resume-generator-html](https://github.com/fabriciotrinndade/ats-resume-generator-html), de Fabricio Trindade.

## Licença

[MIT](LICENSE)
