import { vi } from 'vitest';

type IntersectionCallback = (entries: { isIntersecting: boolean }[]) => void;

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
  /** One batch of entries, oldest first, like the browser delivers them. */
  report(...batch: boolean[]) {
    this.callback(batch.map((isIntersecting) => ({ isIntersecting })));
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

/** jsdom does no layout, so the canvas reports these sizes. */
const FAKE_LAYOUT = { frameWidth: 700, canvasHeight: 300 };

/** The browser features jsdom lacks that the simulation canvas needs. Call inside beforeEach. */
export const installCanvasBrowser = () => {
  FakeIntersectionObserver.all.length = 0;
  FakeResizeObserver.all.length = 0;
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  // MUI's colour scheme hook still subscribes through the old addListener.
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
  const fonts = { load: vi.fn<(font: string) => Promise<unknown[]>>(() => Promise.resolve([])) };
  Object.defineProperty(document, 'fonts', { configurable: true, value: fonts });

  const layout = { ...FAKE_LAYOUT };
  vi.spyOn(HTMLCanvasElement.prototype, 'clientWidth', 'get').mockImplementation(() => layout.frameWidth);
  vi.spyOn(HTMLCanvasElement.prototype, 'clientHeight', 'get').mockImplementation(() => layout.canvasHeight);

  const context = { setTransform: vi.fn() } satisfies Partial<CanvasRenderingContext2D>;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D);

  return {
    /** Tells every canvas whether it is in view. Call inside act. */
    setOnScreen: (...batch: boolean[]) => FakeIntersectionObserver.all.forEach((observer) => observer.report(...batch)),
    /** The width and height the browser's layout would give. */
    layout,
    fonts,
    intersectionObservers: FakeIntersectionObserver.all,
    resizeObservers: FakeResizeObserver.all,
  };
};

export type CanvasCall = { readonly name: string; readonly args: readonly unknown[] };

/** A canvas context that accepts every call and records the methods called. */
export const recordingContext = (calls: CanvasCall[]) =>
  new Proxy({} as Record<string | symbol, unknown>, {
    get: (target, name) =>
      name in target
        ? target[name]
        : name === 'measureText'
          ? () => ({ width: 0, actualBoundingBoxAscent: 0, actualBoundingBoxDescent: 0 })
          : name === 'createLinearGradient' || name === 'createRadialGradient'
            ? () => ({ addColorStop: () => undefined })
            : (...args: unknown[]) => calls.push({ name: String(name), args }),
    set: (target, name, value) => {
      target[name] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;

/** Makes localStorage refuse a write that would take the total of all keys and values over the limit, like a real quota. Call inside a test. */
export const limitStorage = (maxCharacters: number) => {
  const originalSetItem = Storage.prototype.setItem;
  const sizeOf = (storage: Storage) => Object.keys(storage).reduce((total, key) => total + key.length + (storage.getItem(key) ?? '').length, 0);

  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
    const replaced = this.getItem(key);
    const after = sizeOf(this) - (replaced === null ? 0 : key.length + replaced.length) + key.length + value.length;
    if (after > maxCharacters) throw new DOMException('quota exceeded', 'QuotaExceededError');
    originalSetItem.call(this, key, value);
  });
};

/** Makes document.hidden follow the given value and tells listeners. Call inside act. */
export const setPageHidden = (isHidden: boolean) => {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(isHidden);
  document.dispatchEvent(new Event('visibilitychange'));
};
