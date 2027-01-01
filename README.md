<h1 align="center">NítidoCV</h1>

<p align="center">
  <strong>English</strong> · <a href="README.pt-BR.md">Português</a>
</p>

> A resume editor for people who apply through systems that read the PDF before any person does.
> Fill in a form, watch the resume build next to it, and download an A4 PDF whose text those
> systems (ATS) can read.

[![Checks](https://github.com/matheuskotayko/nitidocv/actions/workflows/checks.yml/badge.svg)](https://github.com/matheuskotayko/nitidocv/actions/workflows/checks.yml)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Node](https://img.shields.io/badge/node-24-blue)](.nvmrc)

<p align="center">
  <img src=".github/assets/editor.jpg" alt="Editor with the sections, the form and the resume preview side by side" width="820" />
</p>

**Built with** TypeScript, React, Node.js, Express, Puppeteer, Docker and GitHub Actions.

## Why use it

- **Made to be read by machines.** One column, real section headings and selectable text, with nothing locked inside an image.
- **Your resume is yours, in one file.** There is no account. The resume stays in your browser, and you can export it to JSON and import it again later.
- **In English and Portuguese.** Switching the language translates the interface and the section titles. What you wrote stays as it is.

## Engineering decisions

Each one has a test that fails if the decision is broken.

- **The PDF service treats every request as hostile.** It takes resume data and never a finished page. Typed text is escaped, and Chromium prints with scripts turned off and every network request blocked, so a resume cannot run code or reach the server's network. Tests: [`pdfRenderer.test.ts`](apps/pdf/test/pdfRenderer.test.ts), [`page.test.ts`](packages/core/test/render/page.test.ts).
- **The preview is the PDF.** One renderer, with no dependency on React or the browser, builds the HTML for both. The tests compare the two pages and check in a real Chromium that the lines break in the same place. Tests: [`app.test.ts`](apps/pdf/test/app.test.ts), [`layout.test.ts`](apps/pdf/test/layout.test.ts).
- **The first two exports can arrive together.** Chromium is unpacked on first use, and the library takes a half-written file as ready. A second request in that moment used to fail. Now it waits for the first one. Test: [`pdfRenderer.test.ts`](apps/pdf/test/pdfRenderer.test.ts).
- **A bad file does not lose the good part.** An imported JSON is checked field by field. What is valid gets in, and the person sees what was ignored and why. Test: [`parseResume.test.ts`](packages/core/test/model/parseResume.test.ts).
- **No resume content in logs.** When an export fails, only the kind of error is recorded, because the message could quote the resume. Test: [`app.test.ts`](apps/pdf/test/app.test.ts).

Every pull request runs more than 200 tests, builds the Docker image of the PDF service and exports a real PDF with it.

## How it works

```
form ──> resume JSON ──┬──> renderer ──> preview
                       ├──> PDF service ──> renderer ──> cv.pdf
                       └──> resume.json
```

The editor runs in the browser. Only the PDF export leaves it: the resume goes to the PDF
service you configure, which builds the same page and prints it with Chromium.

| Folder                           | What is in it                                               |
| -------------------------------- | ----------------------------------------------------------- |
| [`packages/core`](packages/core) | Resume model and the JSON to HTML renderer                  |
| [`apps/web`](apps/web)           | React, Vite and Tailwind editor, plus the metrics functions |
| [`apps/pdf`](apps/pdf)           | Express + Puppeteer service that turns a resume into PDF    |

## Quick start

There is no public version yet, so run it on your machine. You need Node 24, pnpm 10 (`corepack enable` installs it) and Docker for PDF export.

```bash
git clone https://github.com/matheuskotayko/nitidocv.git
cd nitidocv
pnpm install
cp apps/web/.env.example apps/web/.env.local
pnpm dev
```

Open <http://localhost:5173/editor> and click **Load Example**. In another terminal, start the PDF service:

```bash
docker build -t nitidocv-pdf -f apps/pdf/Dockerfile .
docker run --rm -p 3000:3000 nitidocv-pdf
```

## Everyday use

- **Choose the language:** the interface has English and Portuguese, in the top bar. Changing it in the editor also changes the section titles of the resume. To write a resume in another language, choose it in **Titles and order**.
- **Change titles and order:** in **Titles and order**, write your own titles and move the sections with the arrows.
- **Keep your work:** the editor saves in your browser as you type. Click **Export JSON** to have a copy or to move to another device.
- **Erase it:** click **Clear All**. Do it before leaving a shared computer.
- **Pick up later:** click **Import JSON** and choose the file.
- **Download the resume:** click **Export PDF**.

## Configuration

| Variable                               | Where                  | What it is for                                                                       |
| -------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------ |
| `VITE_PDF_SERVICE_URL`                 | `apps/web/.env.local`  | Address of the PDF service. Required to export.                                      |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | PDF service and Vercel | Upstash Redis behind the home page counters. Optional.                               |
| `PORT`                                 | PDF service            | Service port. Default: `3000`.                                                       |
| `ALLOWED_ORIGINS`                      | PDF service            | Sites that may ask for a PDF, separated by commas. Default: `http://localhost:5173`. |
| `EXPORTS_PER_MINUTE`                   | PDF service            | PDFs per minute for each IP. Default: `10`.                                          |
| `MAX_CONCURRENT_EXPORTS`               | PDF service            | PDFs at the same time. Each one opens a browser. Default: `2`.                       |
| `TRUST_PROXY_HOPS`                     | PDF service            | How many proxies sit in front of the service, to find the right IP. Default: `0`.    |

## Publishing

The site and the PDF service are published separately.

1. **PDF service:** run the image on a host that accepts containers. Set `ALLOWED_ORIGINS` to the address of the site and `TRUST_PROXY_HOPS` to match the host.
2. **Site:** import the repository on Vercel with `apps/web` as the root directory. The rest comes from [`vercel.json`](apps/web/vercel.json). Set `VITE_PDF_SERVICE_URL` to the address of the service.
3. **Counters (optional):** create an Upstash Redis and set `KV_REST_API_URL` and `KV_REST_API_TOKEN` on both sides. Without them, the counters of the home page have no number.

## Privacy and security

- Resume content is saved in your browser (`localStorage`), without encryption, and only leaves it when you export the PDF. **Clear All** erases the saved copy.
- The home page creates a random ID per browser to count visitors. With Redis configured, that ID is kept for one year. It is not linked to the resume.
- The site has a privacy page, at `/privacy`, written for the Brazilian law (LGPD). If you publish your own copy, change the name and the address in [`site.ts`](apps/web/src/features/home/site.ts) and check if the text still holds.
- Found a vulnerability? [Report it in private](https://github.com/matheuskotayko/nitidocv/security/advisories/new).
- The service has no login. Before publishing it, set `ALLOWED_ORIGINS` to your site and `TRUST_PROXY_HOPS` to match the hosting. The limits per IP and on simultaneous PDFs reduce abuse, but do not replace the protection of the hosting.

## Contributing

Read [AGENTS.md](AGENTS.md) (in Portuguese): it has the code map, the invariants and the code style,
for people and for agents. Before opening a PR:

```bash
pnpm test
pnpm build
pnpm lint
pnpm format:check
```

## Credits

Inspired by the idea of [ats-resume-generator-html](https://github.com/fabriciotrinndade/ats-resume-generator-html), by Fabricio Trindade.

## License

[MIT](LICENSE)
