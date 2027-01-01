import { vi } from "vitest";

/** A network where nothing answers. Only the PDF export and the counters should ever need it. */
export class FakeOfflineNetwork {
  requests: string[] = [];
  readonly fetch = async (input: RequestInfo | URL): Promise<Response> => {
    this.requests.push(String(input));
    throw new TypeError("Failed to fetch");
  };
}

class FakeResizeObserver implements ResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

/**
 * Adds what jsdom does not have: the size of elements and the opening of dialogs and popovers.
 *
 * @example beforeEach(installBrowserFakes);
 */
export function installBrowserFakes(): void {
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  HTMLElement.prototype.hidePopover = function () {};
}
