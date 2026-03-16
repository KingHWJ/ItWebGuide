import type { NavSite } from '../types/nav';
import styles from './SiteCard.module.css';

interface SiteCardProps {
  site: NavSite;
}

function SiteCard({ site }: SiteCardProps) {
  return (
    <a className={styles.card} href={site.url} target="_blank" rel="noreferrer">
      <div className={styles.cardHeader}>
        <div>
          <p className={styles.category}>{site.category}</p>
          <h3>{site.title}</h3>
        </div>
        <span className={styles.source}>{site.source}</span>
      </div>

      <p className={styles.description}>{site.description}</p>

      <p className={styles.domain}>{new URL(site.url).hostname}</p>

      <div className={styles.tags}>
        {site.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
    </a>
  );
}

export default SiteCard;
