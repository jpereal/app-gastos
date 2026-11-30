// Simulación de APIs de navegador no soportadas por jsdom (D-40, D-43, T227)

// Simulación de ResizeObserver para Spartan Brain y CDK (D-40)
(globalThis as unknown as { ResizeObserver?: unknown }).ResizeObserver ??= class ResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
};

// Simulación de IntersectionObserver para @defer (on viewport) de Angular (D-44)
(globalThis as unknown as { IntersectionObserver?: unknown }).IntersectionObserver ??= class IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '';
  readonly thresholds = [];
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] { return []; }
};

// Simulación de Element.prototype.scrollIntoView para Spartan Brain y CDK (D-40)
Element.prototype.scrollIntoView ??= function (): void {};

// Simulación de window.matchMedia para BreakpointObserver del CDK (D-43)
window.matchMedia ??= (query: string): MediaQueryList => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
});
