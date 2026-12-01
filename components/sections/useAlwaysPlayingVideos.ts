import { useEffect, type RefObject } from "react";

export function useAlwaysPlayingVideos(viewportRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const videos = Array.from(viewport.querySelectorAll("video"));
    const visible = new Set<HTMLVideoElement>();
    let nearby = false;
    let origin: number | undefined;
    let disposed = false;
    const active = (video: HTMLVideoElement) => !disposed && nearby && !document.hidden && visible.has(video);
    const play = (video: HTMLVideoElement) => {
      if (!active(video)) return;
      void video.play().catch(() => undefined);
    };
    const align = (video: HTMLVideoElement) => {
      if (!active(video) || !Number.isFinite(video.duration) || !video.duration) return;
      // Copies of a card share the same clock, including at the loop seam.
      const time = ((performance.now() - (origin ?? performance.now())) / 1000) % video.duration;
      if (Math.abs(video.currentTime - time) > 0.08) video.currentTime = time;
      play(video);
    };
    const sync = () => {
      if (nearby && !document.hidden) origin ??= performance.now();
      videos.forEach(video => {
        if (active(video)) align(video);
        else video.pause();
      });
    };
    const cardObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const video = entry.target as HTMLVideoElement;
        if (entry.isIntersecting) {
          visible.add(video);
          align(video);
        } else {
          visible.delete(video);
          video.pause();
        }
      }
    }, { root: viewport, rootMargin: "0px 100px", threshold: 0 });
    const viewportObserver = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      sync();
    }, { rootMargin: "120px 0px" });
    const ready = (event: Event) => play(event.currentTarget as HTMLVideoElement);
    const metadata = (event: Event) => align(event.currentTarget as HTMLVideoElement);
    const gesture = () => videos.forEach(play);
    videos.forEach(video => {
      video.pause();
      video.addEventListener("canplay", ready);
      video.addEventListener("loadedmetadata", metadata);
      cardObserver.observe(video);
    });
    viewportObserver.observe(viewport);
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("pointerdown", gesture, { passive: true });
    return () => {
      disposed = true;
      cardObserver.disconnect();
      viewportObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("pointerdown", gesture);
      videos.forEach(video => {
        video.removeEventListener("canplay", ready);
        video.removeEventListener("loadedmetadata", metadata);
        video.pause();
      });
    };
  }, [viewportRef]);
}
