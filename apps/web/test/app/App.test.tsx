// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import App from "@/app/App";
import { I18nProvider } from "@/i18n/I18n";
import { FakeOfflineNetwork, installBrowserFakes } from "../browserFakes";

class FakeWindowScroll {
  calls: (ScrollToOptions | undefined)[] = [];
  readonly scrollTo = (options?: ScrollToOptions): void => {
    this.calls.push(options);
  };
}

let network: FakeOfflineNetwork;
let scroll: FakeWindowScroll;

const openSite = (address: string): void => {
  render(
    <I18nProvider>
      <MemoryRouter initialEntries={[address]}>
        <App />
      </MemoryRouter>
    </I18nProvider>,
  );
};

beforeEach(() => {
  localStorage.clear();
  installBrowserFakes();
  network = new FakeOfflineNetwork();
  scroll = new FakeWindowScroll();
  vi.stubGlobal("fetch", network.fetch);
  vi.stubGlobal("scrollTo", scroll.scrollTo);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("opens the privacy page at its top, from the end of the home page", () => {
  openSite("/");
  expect(scroll.calls).toEqual([]);
  fireEvent.click(
    screen.getByRole("link", { name: "Privacy and data protection" }),
  );
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Privacy");
  expect(scroll.calls).toEqual([{ top: 0, behavior: "instant" }]);
});

it("does not count or identify who only reads the privacy page", () => {
  openSite("/privacy");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Privacy");
  expect(network.requests).toEqual([]);
  expect(localStorage.length).toBe(0);
});
