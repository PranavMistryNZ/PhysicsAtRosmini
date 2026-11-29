const MEASUREMENT_ID = 'G-SY24GC7K0S';

type GtagWindow = Window & { dataLayer?: unknown[] };

// gtag.js only reads Arguments objects from dataLayer, not arrays, so this cannot be a rest-parameter arrow.
function gtag(..._args: unknown[]) {
  const target: GtagWindow = window;
  target.dataLayer ??= [];
  target.dataLayer.push(arguments);
}

/** Loads Google Analytics in production only. Page views are sent per route by trackPageView. */
export const initAnalytics = () => {
  if (!import.meta.env.PROD) return;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.append(script);

  gtag('js', new Date());
  gtag('config', MEASUREMENT_ID, { send_page_view: false });
};

export const trackPageView = (path: string) => {
  if (!import.meta.env.PROD) return;

  gtag('event', 'page_view', { page_path: path, page_location: window.location.href, page_title: document.title });
};
