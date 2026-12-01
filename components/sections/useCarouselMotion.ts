import { useEffect, type RefObject } from "react";
import styles from "./ContentVideoCarousel.module.css";

export function useCarouselMotion(viewportRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const viewport = viewportRef.current;
    const frame = viewport?.parentElement;
    const track = viewport?.querySelector<HTMLElement>(`.${styles.track}`);
    if (!viewport || !frame || !track) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let animation: Animation | undefined;
    let nearby = false;
    let lastWidth = 0;
    let lastFrameWidth = 0;

    const updatePlayback = () => {
      if (!animation) return;
      if (document.hidden || !nearby || reducedMotion.matches) animation.pause();
      else animation.play();
    };
    const measure = () => {
      const width = viewport.clientWidth;
      const frameWidth = frame.clientWidth;
      if (!width || !frameWidth || (width === lastWidth && frameWidth === lastFrameWidth)) return;
      lastWidth = width;
      lastFrameWidth = frameWidth;
      const gap = 24;
      const cardWidth = (width - 2 * gap) / 2.6;
      const step = cardWidth + gap;
      const distance = step * Number(viewport.dataset.carouselCount ?? 0);
      const speed = frameWidth / 24 * 3.0517578125;
      const duration = distance / speed * 1000;
      const offset = step * 0.1;
      const previousDuration = Number(animation?.effect?.getTiming().duration) || duration;
      const progress = ((Number(animation?.currentTime) || 0) % previousDuration) / previousDuration;
      viewport.style.setProperty("--card-width", `${cardWidth}px`);
      viewport.style.setProperty("--card-height", `${cardWidth * 4 / 3}px`);
      viewport.style.setProperty("--gap", `${gap}px`);
      viewport.style.setProperty("--distance", `${distance}px`);
      viewport.style.setProperty("--duration", `${duration / 1000}s`);
      const keyframes = [
        { transform: `translate3d(${-offset}px, 0, 0)` },
        { transform: `translate3d(${-distance - offset}px, 0, 0)` },
      ];
      if (animation) {
        const effect = animation.effect as KeyframeEffect;
        effect.setKeyframes(keyframes);
        effect.updateTiming({ duration });
      } else {
        // Transform-only animation runs on the compositor, at the display refresh rate.
        animation = track.animate(keyframes, { duration, iterations: Infinity, easing: "linear" });
      }
      animation.currentTime = progress * duration;
      updatePlayback();
    };

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(viewport);
    resize.observe(frame);
    const visibility = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      updatePlayback();
    }, { rootMargin: "120px 0px" });
    visibility.observe(viewport);
    reducedMotion.addEventListener("change", updatePlayback);
    document.addEventListener("visibilitychange", updatePlayback);
    return () => {
      animation?.cancel();
      resize.disconnect();
      visibility.disconnect();
      reducedMotion.removeEventListener("change", updatePlayback);
      document.removeEventListener("visibilitychange", updatePlayback);
    };
  }, [viewportRef]);
}
