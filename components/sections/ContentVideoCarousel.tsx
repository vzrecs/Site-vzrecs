"use client";

import { useEffect, useRef, useState } from "react";
import { useCarouselMotion } from "./useCarouselMotion";
import { useAlwaysPlayingVideos } from "./useAlwaysPlayingVideos";
import { useMobileShowcasePlayback } from "./useMobileShowcasePlayback";
import styles from "./ContentVideoCarousel.module.css";

const mediaPath = "/assets/videos/carrossel-01-12-v4";
const videos = ["savana", "mgh", "nadia", "angheline", "diego", "carla", "mateus"];
// Cover the full 2.6-card viewport and entry offset when the loop wraps.
const renderedVideos = [...videos, ...videos.slice(0, 3)];

function DesktopCarousel() {
  const viewportRef = useRef<HTMLDivElement>(null);
  useCarouselMotion(viewportRef);
  useAlwaysPlayingVideos(viewportRef);

  return (
    <div ref={viewportRef} className={styles.viewport} data-video-carousel data-carousel-count={videos.length} aria-hidden="true">
      <div className={styles.track}>
        <div className={styles.sequence}>
          {renderedVideos.map((file, index) => (
            <div key={`${file}-${index}`} className={styles.slide} style={{ backgroundImage: `url(${mediaPath}/${file}.webp)` }}>
              <video
                className={styles.video}
                src={`${mediaPath}/${file}.mp4`}
                poster={`${mediaPath}/${file}.webp`}
                width={720} height={1280}
                loop muted playsInline controls={false} controlsList="nodownload nofullscreen noplaybackrate" preload="metadata" disablePictureInPicture disableRemotePlayback
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MobileShowcaseVideo() {
  const videoRef = useRef<HTMLDivElement>(null);
  useMobileShowcasePlayback(videoRef);

  return (
    <div ref={videoRef} className={styles.mobileAsset} data-mobile-showcase aria-hidden="true">
      <video
        className={styles.video}
        src={`${mediaPath}/mobile.mp4`}
        poster={`${mediaPath}/savana.webp`}
        width={720} height={1280}
        loop muted playsInline controls={false} controlsList="nodownload nofullscreen noplaybackrate" preload="metadata" disablePictureInPicture disableRemotePlayback
      />
      <span className={styles.watermark}>@vz.recs</span>
    </div>
  );
}

export function ContentVideoCarousel() {
  const [mobile, setMobile] = useState<boolean | null>(null);

  useEffect(() => {
    const query = matchMedia("(max-width: 767px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  if (mobile === null) return <div className={styles.mediaPlaceholder} aria-hidden="true" />;
  return mobile ? <MobileShowcaseVideo /> : <DesktopCarousel />;
}
