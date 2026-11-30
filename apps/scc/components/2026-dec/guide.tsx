import Image from "next/image";
import Link from "next/link";
import styles from "./guide.module.css";
import { shortlistWorks } from "./works";

/** The visitor's index of the exhibition: every work's screen, name and act. */
export default function ShortlistGuide() {
  return (
    <main className={styles.page} lang="ko">
      <div className={styles.inner}>
        <header className={styles.head}>
          <h1 className={styles.name}>SCC</h1>
          <p className={styles.lead}>작품을 눌러 들어가세요. 모바일에서 보는 것을 권합니다.</p>
        </header>
        <ul className={styles.works}>
          {shortlistWorks.map((work, index) => (
            <li key={work.slug}>
              <Link className={styles.work} href={`/${work.slug}`}>
                <Image
                  className={styles.screen}
                  src={`/images/2026-dec/${work.slug}.webp`}
                  alt={`${work.title}의 모바일 화면`}
                  width={585}
                  height={1266}
                  sizes="(min-width: 640px) 240px, 50vw"
                  priority={index < 4}
                />
                <h2 className={styles.title}>{work.title}</h2>
                <p className={styles.description}>{work.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
