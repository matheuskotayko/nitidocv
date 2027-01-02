<h1 align="center">NítidoCV</h1>

<p align="center">
  <strong>English</strong> · <a href="README.pt-BR.md">Português</a>
</p>

> A resume editor for applications screened by Applicant Tracking Systems (ATS), the software
> that parses a PDF before a person reads it. Fill in a form, watch the preview update next to it,
> and download an A4 PDF whose text those systems can read.

**[Try it at nitidocv.vercel.app](https://nitidocv.vercel.app)**, or [open the editor with an example filled in](https://nitidocv.vercel.app/editor?example).

[![Checks](https://github.com/matheuskotayko/nitidocv/actions/workflows/checks.yml/badge.svg)](https://github.com/matheuskotayko/nitidocv/actions/workflows/checks.yml)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Node](https://img.shields.io/badge/node-24-blue)](.nvmrc)

<p align="center">
  <img src=".github/assets/editor.jpg" alt="Editor with the sections, the form and the resume preview side by side" width="820" />
</p>

**Stack:** TypeScript, React, Node.js, Express, Puppeteer, Docker, Vercel, GitHub Actions.

## Why use it

- **Made to be read by machines.** One column, real section headings and selectable text. No information is shown only as an image.
- **No account required.** The resume is saved in your browser. Export it as JSON for a backup, and import that file to continue on another computer.
- **English and Portuguese.** Switching the language in the editor translates the interface and the default section titles. The text you wrote is not translated.

## Engineering decisions

Each item links to the tests that verify it.

- **The PDF service does not trust what it receives.** It accepts resume data, not HTML, and escapes the text before building the page. Chromium prints with scripts turned off and network requests blocked, so a resume cannot run code or reach the server's network. Tests: [`pdfRenderer.test.ts`](apps/pdf/test/pdfRenderer.test.ts), [`page.test.ts`](packages/core/test/render/page.test.ts).
- **The preview and the PDF come from the same HTML.** A single renderer builds it, in a package with no React dependency. One test verifies that the service prints that same page, and another opens it in Chromium to confirm that lines break in the same places on screen and on paper. Tests: [`createApp.test.ts`](apps/pdf/test/createApp.test.ts), [`layout.test.ts`](apps/pdf/test/layout.test.ts).
- **Exports wait while Chromium is unpacking.** The library (`@sparticuz/chromium`) unpacks the browser on first use and treats a half-written file as ready, so a second request during that time failed. The service now makes that request wait until unpacking finishes. Test: [`pdfRenderer.test.ts`](apps/pdf/test/pdfRenderer.test.ts).
- **Importing keeps valid fields from damaged files.** The JSON is validated field by field, and the editor lists what it ignored and why. Test: [`parseResume.test.ts`](packages/core/test/model/parseResume.test.ts).
- **Resume content stays out of the logs.** When an export fails, the service logs only the error type, because the error message could contain part of the resume. Test: [`createApp.test.ts`](apps/pdf/test/createApp.test.ts).

Every pull request runs over 200 tests, builds the PDF service Docker image, and exports a real PDF with it.

## How it works

```
form ──> resume JSON ──┬──> renderer ──> preview
                       ├──> PDF service ──> renderer ──> cv.pdf
                       └──> resume.json
```

The editor runs in the browser. Only PDF export leaves it: the resume is sent to the PDF service,
which builds the same page and prints it with Chromium.

| Folder                           | What is in it                                             |
| -------------------------------- | --------------------------------------------------------- |
| [`packages/core`](packages/core) | Resume model and JSON-to-HTML renderer                    |
| [`apps/web`](apps/web)           | Home page and editor in React, plus the metrics functions |
| [`apps/pdf`](apps/pdf)           | Express + Puppeteer service that renders a resume to PDF  |

## Quick start

To run it on your machine, you need Node 24, pnpm 10 (`corepack enable` installs it), and Docker for PDF export.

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

- **Choose the language:** switch the interface between English and Portuguese in the top bar. In the editor, this also updates the default section titles. To write a resume in the other language, change the resume language in **Titles and order**.
- **Change titles and order:** open **Titles and order** to write custom titles and reorder sections with the arrows.
- **Keep your work:** the editor saves in your browser as you type. Click **Export JSON** to keep a copy or move to another device.
- **Erase it:** click **Clear All**. Do this before leaving a shared computer.
- **Pick up later:** click **Import JSON** and choose the file.
- **Download the resume:** click **Export PDF**.

## Configuration

| Variable                               | Where                            | What it is for                                                                           |
| -------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------- |
| `VITE_PDF_SERVICE_URL`                 | `apps/web/.env.local` and Vercel | URL of the PDF service. Required to export.                                              |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | PDF service and Vercel           | Upstash Redis credentials for the home page counters. Optional.                          |
| `PORT`                                 | PDF service                      | Service port. Default: `3000`.                                                           |
| `ALLOWED_ORIGINS`                      | PDF service                      | Comma-separated origins allowed to request a PDF. Default: `http://localhost:5173`.      |
| `EXPORTS_PER_MINUTE`                   | PDF service                      | Maximum PDFs per minute per IP. Default: `10`.                                           |
| `MAX_CONCURRENT_EXPORTS`               | PDF service                      | Maximum simultaneous PDF exports; each opens a browser. Default: `2`.                    |
| `TRUST_PROXY_HOPS`                     | PDF service                      | Number of proxies in front of the service, used to identify the client IP. Default: `0`. |

## Publishing

The site and the PDF service are deployed separately.

1. **PDF service:** import the repository into Vercel with `apps/pdf` as the root directory. The rest of the configuration comes from [`vercel.json`](apps/pdf/vercel.json). Set `TRUST_PROXY_HOPS` to `1`. In the project's **Firewall**, add a rate limit per IP for `/export-pdf`, because each running copy of the service keeps its own count.
2. **Site:** import the repository again, as a second project, with `apps/web` as the root directory. The rest of the configuration comes from [`vercel.json`](apps/web/vercel.json). Set `VITE_PDF_SERVICE_URL` to the production domain of the PDF service, and put the same domain in `connect-src`, in `vercel.json`: the browser blocks any other. In the project's **Firewall**, add a rate limit per IP for `/api/metrics-user`.
3. **Connect them:** in the PDF service project, set `ALLOWED_ORIGINS` to the production domain of the site and redeploy. Previews of the site have another address, so the service refuses to export from them.
4. **Counters (optional):** create an Upstash Redis database and set `KV_REST_API_URL` and `KV_REST_API_TOKEN` on both sides. Without them, the home page shows no number. With them, the number of PDFs appears from 50 up.

The PDF service also runs on any host that accepts containers, with the same Docker image as in [Quick start](#quick-start). There, `TRUST_PROXY_HOPS` depends on the host.

## Privacy and security

- Resume content is stored unencrypted in your browser (`localStorage`) and leaves the browser only when you export a PDF. **Clear All** erases the saved copy.
- The home page generates a random ID per browser to count visitors. When Redis is configured, that ID is kept for one year. It is not linked to the resume.
- The site has a privacy page at `/privacy`, written for Brazilian data protection law (LGPD). If you deploy your own copy, update the name of who is responsible and the repository address in [`site.ts`](apps/web/src/features/home/site.ts) and check whether the text still applies.
- The PDF service has no authentication. Before deploying it, set `ALLOWED_ORIGINS` to your site and `TRUST_PROXY_HOPS` to match your hosting setup. Per-IP rate limits and concurrency caps reduce abuse, but they do not replace host-level protection.
- Found a vulnerability? [Report it in private](https://github.com/matheuskotayko/nitidocv/security/advisories/new).

## Contributing

Read [AGENTS.md](AGENTS.md) (in Portuguese) for the code map, invariants, and code style for people and agents. Before opening a PR:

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
