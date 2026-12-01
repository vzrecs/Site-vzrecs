import { useEffect, type RefObject } from "react";

export function useMobileShowcasePlayback(containerRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const container = containerRef.current;
    const video = container?.querySelector("video");
    if (!container || !video) return;

    let nearby = false;
    let disposed = false;
    const reset = () => {
      video.pause();
      if (video.readyState >= 1 && video.currentTime !== 0) video.currentTime = 0;
    };
    const play = () => {
      if (disposed || !nearby || document.hidden) return;
      video.muted = true;
      void video.play().catch(() => undefined);
    };
    const sync = () => {
      if (nearby && !document.hidden) play();
      else reset();
    };
    const observer = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      sync();
    }, { rootMargin: "80px 0px", threshold: 0 });

    reset();
    observer.observe(container);
    video.addEventListener("loadedmetadata", sync);
    video.addEventListener("canplay", sync);
    video.addEventListener("pause", play);
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("pointerdown", play, { passive: true });
    document.addEventListener("touchstart", play, { passive: true });

    return () => {
      disposed = true;
      observer.disconnect();
      video.removeEventListener("loadedmetadata", sync);
      video.removeEventListener("canplay", sync);
      video.removeEventListener("pause", play);
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("pointerdown", play);
      document.removeEventListener("touchstart", play);
      reset();
    };
  }, [containerRef]);
}
