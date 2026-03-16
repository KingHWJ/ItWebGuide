import type { NavSite } from '../types/nav';
import SiteCard from './SiteCard';
import styles from './SiteGrid.module.css';

interface SiteGridProps {
  sites: NavSite[];
}

function SiteGrid({ sites }: SiteGridProps) {
  if (sites.length === 0) {
    return (
      <section className={styles.emptyState}>
        <h2>当前没有匹配结果</h2>
        <p>可以尝试缩短搜索关键字，或者切换左侧分类看看。</p>
      </section>
    );
  }

  return (
    <section className={styles.grid}>
      {sites.map((site) => (
        <SiteCard key={site.id} site={site} />
      ))}
    </section>
  );
}

export default SiteGrid;
