export function embedRequested(): boolean {
  const value = new URLSearchParams(window.location.search).get("embed");
  if (value === "0" || value === "false") return false;
  if (value !== null) return true;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/** Current height of the app. Uses the element box, so the value falls when content gets shorter. */
export function embedContentHeight(element: { getBoundingClientRect(): { height: number } } | null): number {
  if (!element) return 0;
  return Math.ceil(element.getBoundingClientRect().height);
}

export function watchEmbedHeight(embedded: boolean): () => void {
  document.documentElement.classList.toggle("is-embed", embedded);
  if (window.self === window.top) return () => {};

  const send = () => {
    const height = embedContentHeight(document.getElementById("root"));
    window.parent.postMessage(
      { source: "leeph-quote-estimator", type: "leeph-estimator-resize", height },
      "*",
    );
  };

  const root = document.getElementById("root");
  const observer = new ResizeObserver(send);
  if (root) observer.observe(root);
  send();
  return () => observer.disconnect();
}
