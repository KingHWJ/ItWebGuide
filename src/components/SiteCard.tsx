import type { NavSite } from '../types/nav';
import styles from './SiteCard.module.css';

interface SiteCardProps {
  site: NavSite;
}

function SiteCard({ site }: SiteCardProps) {
  const hostname = new URL(site.url).hostname;

  return (
    <a className={styles.card} href={site.url} target="_blank" rel="noreferrer">
      <div className={styles.cardGlow} />
      <div className={styles.cardHeader}>
        <div>
          <p className={styles.category}>{site.category}</p>
          <h3>{site.title}</h3>
        </div>
        <span className={styles.source}>{getSourceLabel(site.source)}</span>
      </div>

      <p className={styles.description}>{site.description}</p>

      <p className={styles.domain}>{hostname}</p>

      <div className={styles.footer}>
        <div className={styles.tags}>
          {site.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <span className={styles.linkHint}>打开站点</span>
      </div>
    </a>
  );
}

function getSourceLabel(source: NavSite['source']) {
  if (source === 'manual') {
    return '手工';
  }

  if (source === 'imported') {
    return '导入';
  }

  if (source === 'edited-seed') {
    return '覆盖';
  }

  return '默认';
}

export default SiteCard;
