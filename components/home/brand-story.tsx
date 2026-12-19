import Image from "next/image";
import Link from "next/link";
import styles from "./brand-story.module.css";

export function BrandStory() {
  return (
    <section className={styles.section} aria-labelledby="brand-story-heading">
      <div className={styles.story}>
        <div className={styles.photograph}>
          <Image
            src="/images/story/kurma-incense-craft-v2.webp"
            alt="Illustrative scene of bamboo-free incense being hand-rolled at a wooden workbench with botanical ingredients and brass bowls"
            fill
            className={styles.image}
            sizes="(max-width: 800px) 100vw, (max-width: 1440px) 55vw, 775px"
          />
        </div>
        <div className={styles.content}>
          <p className={styles.label}>The Kurma story</p>
          <h2 id="brand-story-heading" className={styles.heading}>
            A quieter moment,<br /><em>a deeper connection.</em>
          </h2>
          <div className={styles.copy}>
            <p>
              Kurma brings the essence of Mysore into the everyday. Inspired by
              Earth, Water, Fire, Air, and Space, our precision-crafted botanical
              incense turns a familiar gesture into a moment to pause, breathe, and reconnect.
            </p>
            <p>
              From machine-crafted, charcoal-free incense to brass accessories and
              thoughtful keepsake boxes, each piece has a place in your ritual.
              A quiet morning, an evening at home, or a gift for someone who matters.
            </p>
          </div>
          <p className={styles.signature}>Five elements. One everyday ritual.</p>
          <Link href="/about" className={styles.storyLink}>Read our full story</Link>
        </div>
      </div>
    </section>
  );
}
