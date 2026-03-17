import type { NavCategory } from '../types/nav';
import styles from './CategorySidebar.module.css';

interface CategorySidebarProps {
  categories: NavCategory[];
  activeCategory: string;
  categoryCounts: Map<string, number>;
  onSelect: (categoryName: string) => void;
}

function CategorySidebar({
  categories,
  activeCategory,
  categoryCounts,
  onSelect,
}: CategorySidebarProps) {
  const allCount = [...categoryCounts.values()].reduce(
    (sum, count) => sum + count,
    0,
  );

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <p className={styles.sidebarKicker}>分类导航</p>
        <h2>按主题切换工作视角</h2>
        <p>点击分类快速聚焦你当前想看的知识范围。</p>
      </div>

      <button
        type="button"
        className={`${styles.categoryButton} ${activeCategory === '全部' ? styles.active : ''}`}
        onClick={() => onSelect('全部')}
      >
        <div>
          <span>全部</span>
          <small>浏览所有已整理的技术入口</small>
        </div>
        <strong>{allCount}</strong>
      </button>

      {categories.map((category, index) => (
        <button
          key={category.id}
          type="button"
          className={`${styles.categoryButton} ${activeCategory === category.name ? styles.active : ''}`}
          onClick={() => onSelect(category.name)}
        >
          <div>
            <span>
              <em>{String(index + 1).padStart(2, '0')}</em>
              {category.name}
            </span>
            <small>{category.description}</small>
          </div>
          <strong>{categoryCounts.get(category.name) ?? 0}</strong>
        </button>
      ))}
    </aside>
  );
}

export default CategorySidebar;
