// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import HomePage from "@/features/home/HomePage";
import { I18nProvider } from "@/i18n/I18n";
import { FakeOfflineNetwork, installBrowserFakes } from "../../browserFakes";

const renderHome = (): void => {
  render(
    <I18nProvider>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </I18nProvider>,
  );
};

/** The two functions of the site, with a number of PDFs already made. */
class FakeCounters {
  visits: string[] = [];
  constructor(private readonly pdfsTotal: number) {}
  readonly fetch = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    if (String(input) === "/api/metrics-user") {
      this.visits.push(JSON.parse(String(init?.body)).clientId);
      return Response.json({ ok: true });
    }
    return Response.json({ usersTotal: 9, pdfsTotal: this.pdfsTotal });
  };
}

beforeEach(() => {
  localStorage.clear();
  installBrowserFakes();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("works without the counters, and shows no number", async () => {
  vi.stubGlobal("fetch", new FakeOfflineNetwork().fetch);
  renderHome();
  await Promise.resolve();
  const start = screen.getAllByRole("link", { name: "Create resume" });
  expect(start[0]!.getAttribute("href")).toBe("/editor");
  expect(screen.queryByText(/PDFs already made/)).toBeNull();
});

it("hides the number of PDFs until there are 50", async () => {
  vi.stubGlobal("fetch", new FakeCounters(49).fetch);
  renderHome();
  // Lets the answer arrive, or the number would be missing for another reason.
  await act(() => new Promise((resolve) => setTimeout(resolve)));
  expect(screen.queryByText(/PDFs already made/)).toBeNull();

  cleanup();
  vi.stubGlobal("fetch", new FakeCounters(50).fetch);
  renderHome();
  await screen.findByText("50 PDFs already made here.");
});

it("shows how many PDFs were made, and counts the browser only once", async () => {
  const counters = new FakeCounters(1234);
  vi.stubGlobal("fetch", counters.fetch);
  renderHome();
  await screen.findByText("1,234 PDFs already made here.");
  cleanup();
  renderHome();
  await screen.findByText("1,234 PDFs already made here.");
  expect(counters.visits).toHaveLength(1);
});

it("shows the example resume", () => {
  vi.stubGlobal("fetch", new FakeOfflineNetwork().fetch);
  renderHome();
  const preview = screen.getByTitle<HTMLIFrameElement>("Resume preview");
  expect(preview.srcdoc).toContain("Data Analyst");
});

it("links to the editor with the example open", () => {
  vi.stubGlobal("fetch", new FakeOfflineNetwork().fetch);
  renderHome();
  const links = screen.getAllByRole("link", { name: "See an example" });
  for (const link of links) {
    expect(link.getAttribute("href")).toBe("/editor?example");
  }
});

it("opens in Portuguese for a browser in Portuguese", () => {
  vi.stubGlobal("fetch", new FakeOfflineNetwork().fetch);
  vi.spyOn(navigator, "language", "get").mockReturnValue("pt-PT");
  renderHome();
  expect(screen.getAllByRole("link", { name: "Criar currículo" })).toHaveLength(
    2,
  );
});
