import { vi } from 'vitest';

type IntersectionCallback = (entries: [{ isIntersecting: boolean }]) => void;

class FakeIntersectionObserver {
  static readonly all: FakeIntersectionObserver[] = [];
  isDisconnected = false;
  private readonly callback: IntersectionCallback;

  constructor(callback: IntersectionCallback) {
    this.callback = callback;
    FakeIntersectionObserver.all.push(this);
  }

  observe() {}
  disconnect() {
    this.isDisconnected = true;
  }
  report(isIntersecting: boolean) {
    this.callback([{ isIntersecting }]);
  }
}

class FakeResizeObserver {
  static readonly all: FakeResizeObserver[] = [];
  isDisconnected = false;

  constructor() {
    FakeResizeObserver.all.push(this);
  }

  observe() {}
  disconnect() {
    this.isDisconnected = true;
  }
}

/** The browser features jsdom lacks that the simulation canvas needs. Call inside beforeEach. */
export const installCanvasBrowser = () => {
  FakeIntersectionObserver.all.length = 0;
  FakeResizeObserver.all.length = 0;
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  vi.stubGlobal('matchMedia', () => ({ addEventListener: () => {}, removeEventListener: () => {} }));
  Object.defineProperty(document, 'fonts', { configurable: true, value: { load: () => Promise.resolve([]) } });

  const context = { setTransform: vi.fn() } satisfies Partial<CanvasRenderingContext2D>;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D);

  return {
    /** Tells every canvas whether it is in view. Call inside act. */
    setOnScreen: (isIntersecting: boolean) => FakeIntersectionObserver.all.forEach((observer) => observer.report(isIntersecting)),
    intersectionObservers: FakeIntersectionObserver.all,
    resizeObservers: FakeResizeObserver.all,
  };
};

/** Makes document.hidden follow the given value and tells listeners. Call inside act. */
export const setPageHidden = (isHidden: boolean) => {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(isHidden);
  document.dispatchEvent(new Event('visibilitychange'));
};
