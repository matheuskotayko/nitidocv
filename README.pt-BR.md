<h1 align="center">NítidoCV</h1>

<p align="center">
  <a href="README.md">English</a> · <strong>Português</strong>
</p>

> Um editor de currículos para quem se candidata por sistemas que leem o PDF antes de qualquer
> pessoa. Preencha um formulário, veja o currículo se montar ao lado e baixe um PDF A4 cujo texto
> esses sistemas (ATS) conseguem ler.

[![Checks](https://github.com/matheuskotayko/nitidocv/actions/workflows/checks.yml/badge.svg)](https://github.com/matheuskotayko/nitidocv/actions/workflows/checks.yml)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Node](https://img.shields.io/badge/node-24-blue)](.nvmrc)

<p align="center">
  <img src=".github/assets/editor.pt-BR.jpg" alt="Editor com as seções, o formulário e o preview do currículo lado a lado" width="820" />
</p>

**Feito com** TypeScript, React, Node.js, Express, Puppeteer, Docker e GitHub Actions.

## Por que usar

- **Feito para ser lido por máquina.** Uma coluna, títulos de seção de verdade e texto selecionável, sem informação presa em imagem.
- **O currículo é seu, em um arquivo.** Não há conta. O currículo fica no seu navegador, e você pode exportar para JSON e importar de novo depois.
- **Em português e inglês.** Trocar o idioma traduz a interface e os títulos das seções. O que você escreveu fica como está.

## Decisões técnicas

Cada uma tem um teste que falha se a decisão for quebrada.

- **O serviço de PDF trata todo pedido como hostil.** Ele recebe os dados do currículo, e nunca uma página pronta. O texto digitado é escapado, e o Chromium imprime com scripts desligados e toda chamada de rede bloqueada. Assim, um currículo não executa código nem alcança a rede do servidor. Testes: [`pdfRenderer.test.ts`](apps/pdf/test/pdfRenderer.test.ts), [`page.test.ts`](packages/core/test/render/page.test.ts).
- **O preview é o PDF.** Um só renderizador, sem depender de React nem do navegador, monta o HTML dos dois. Os testes comparam as duas páginas e conferem, em um Chromium de verdade, que as linhas quebram no mesmo lugar. Testes: [`app.test.ts`](apps/pdf/test/app.test.ts), [`layout.test.ts`](apps/pdf/test/layout.test.ts).
- **Os dois primeiros pedidos podem chegar juntos.** O Chromium é extraído no primeiro uso, e a biblioteca trata como pronto um arquivo pela metade. Um segundo pedido nesse instante falhava. Agora ele espera o primeiro. Teste: [`pdfRenderer.test.ts`](apps/pdf/test/pdfRenderer.test.ts).
- **Um arquivo com erro não perde a parte boa.** O JSON importado é conferido campo a campo. O que é válido entra, e a pessoa vê o que foi ignorado e por quê. Teste: [`parseResume.test.ts`](packages/core/test/model/parseResume.test.ts).
- **Nenhum conteúdo de currículo nos logs.** Quando uma exportação falha, só o tipo do erro é registrado, porque a mensagem poderia citar o currículo. Teste: [`app.test.ts`](apps/pdf/test/app.test.ts).

Cada pull request roda mais de 200 testes, constrói a imagem Docker do serviço de PDF e exporta um PDF de verdade com ela.

## Como funciona

```
formulário ──> currículo em JSON ──┬──> renderizador ──> preview
                                   ├──> serviço de PDF ──> renderizador ──> cv.pdf
                                   └──> resume.json
```

O editor roda no navegador. Só a exportação de PDF sai dele: o currículo vai para o serviço de
PDF que você configurar, que monta a mesma página e a imprime com o Chromium.

| Pasta                            | O que tem                                                     |
| -------------------------------- | ------------------------------------------------------------- |
| [`packages/core`](packages/core) | Modelo do currículo e renderizador de JSON para HTML          |
| [`apps/web`](apps/web)           | Editor em React, Vite e Tailwind, e as funções de métrica     |
| [`apps/pdf`](apps/pdf)           | Serviço Express + Puppeteer que transforma o currículo em PDF |

## Começando

Ainda não há uma versão publicada, então rode na sua máquina. Você precisa de Node 24, pnpm 10 (`corepack enable` instala) e Docker para exportar PDF.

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

- **Escolher o idioma:** a interface tem português e inglês, na barra do topo. Trocar no editor também troca os títulos das seções do currículo. Para fazer um currículo em outro idioma, escolha em **Títulos e ordem**.
- **Mudar títulos e ordem:** em **Títulos e ordem**, escreva seus títulos e mova as seções com as setas.
- **Guardar o trabalho:** o editor salva no seu navegador enquanto você digita. Clique em **Exportar JSON** para ter uma cópia ou mudar de aparelho.
- **Apagar:** clique em **Limpar tudo**. Faça isso antes de sair de um computador compartilhado.
- **Continuar depois:** clique em **Importar JSON** e escolha o arquivo.
- **Baixar o currículo:** clique em **Baixar PDF**.

## Configuração

| Variável                               | Onde                    | Para que serve                                                                     |
| -------------------------------------- | ----------------------- | ---------------------------------------------------------------------------------- |
| `VITE_PDF_SERVICE_URL`                 | `apps/web/.env.local`   | Endereço do serviço de PDF. Obrigatória para exportar.                             |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | serviço de PDF e Vercel | Upstash Redis dos contadores da home. Opcional.                                    |
| `PORT`                                 | serviço de PDF          | Porta do serviço. Padrão: `3000`.                                                  |
| `ALLOWED_ORIGINS`                      | serviço de PDF          | Sites que podem pedir PDF, separados por vírgula. Padrão: `http://localhost:5173`. |
| `EXPORTS_PER_MINUTE`                   | serviço de PDF          | PDFs por minuto para cada IP. Padrão: `10`.                                        |
| `MAX_CONCURRENT_EXPORTS`               | serviço de PDF          | PDFs ao mesmo tempo. Cada um abre um navegador. Padrão: `2`.                       |
| `TRUST_PROXY_HOPS`                     | serviço de PDF          | Quantos proxies existem na frente do serviço, para achar o IP certo. Padrão: `0`.  |

## Publicação

O site e o serviço de PDF são publicados separadamente.

1. **Serviço de PDF:** rode a imagem em uma hospedagem que aceite contêineres. Defina `ALLOWED_ORIGINS` com o endereço do site e `TRUST_PROXY_HOPS` conforme a hospedagem.
2. **Site:** importe o repositório na Vercel com `apps/web` como pasta raiz. O resto vem do [`vercel.json`](apps/web/vercel.json). Defina `VITE_PDF_SERVICE_URL` com o endereço do serviço.
3. **Contadores (opcional):** crie um Redis na Upstash e defina `KV_REST_API_URL` e `KV_REST_API_TOKEN` nos dois lados. Sem eles, os contadores da home ficam sem número.

## Privacidade e segurança

- O conteúdo do currículo fica salvo no seu navegador (`localStorage`), sem criptografia, e só sai dele quando você exporta o PDF. **Limpar tudo** apaga a cópia salva.
- A home gera um ID aleatório por navegador para contar visitantes. Com o Redis configurado, esse ID é guardado por um ano. Ele não é ligado ao currículo.
- O site tem uma página de privacidade, em `/privacy`, escrita para a LGPD. Se publicar sua própria cópia, troque o nome e o endereço em [`site.ts`](apps/web/src/features/home/site.ts) e confira se o texto continua valendo.
- Achou uma vulnerabilidade? [Avise em particular](https://github.com/matheuskotayko/nitidocv/security/advisories/new).
- O serviço não tem login. Antes de publicá-lo, defina `ALLOWED_ORIGINS` com o endereço do seu site e `TRUST_PROXY_HOPS` conforme a hospedagem. O limite por IP e o de PDFs simultâneos reduzem o abuso, mas não substituem a proteção da hospedagem.

## Contribuindo

Leia o [AGENTS.md](AGENTS.md): ele tem o mapa do código, os invariantes e o padrão de código, para
pessoas e para agentes. Antes de abrir um PR:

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
