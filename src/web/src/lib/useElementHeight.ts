import { useLayoutEffect, useState, type RefObject } from "react";

/** Tracks an element's client height so the work chart can scale to fill its pane without scrolling. */
export function useElementHeight(ref: RefObject<HTMLElement>): number {
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setHeight(el.clientHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return height;
}
