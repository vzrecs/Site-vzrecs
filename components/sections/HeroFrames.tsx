import Image from "next/image";
import styles from "./HeroFrames.module.css";

const frames = [
  "frame-01", "savana", "frame-bia", "mgh", "frame-mariam", "angheline",
  "frame-02", "carla", "frame-04", "frame-11", "mateus", "frame-07", "rafael"
];

export function HeroFrames() {
  return (
    <div className={styles.collage} aria-hidden="true">
      {frames.map((id) => (
        <div key={id} className={styles.frame}>
          <Image
            src={`/assets/images/hero-01-12/${id}.webp`}
            alt=""
            fill
            priority
            sizes="(max-width: 767px) 34vw, (max-width: 1125px) 180px, (max-width: 1625px) 16vw, 260px"
            className={styles.image}
          />
        </div>
      ))}
    </div>
  );
}
