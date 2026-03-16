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
        <h2>分类</h2>
        <p>点击分类快速聚焦你当前想看的知识范围。</p>
      </div>

      <button
        type="button"
        className={`${styles.categoryButton} ${activeCategory === '全部' ? styles.active : ''}`}
        onClick={() => onSelect('全部')}
      >
        <span>全部</span>
        <strong>{allCount}</strong>
      </button>

      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          className={`${styles.categoryButton} ${activeCategory === category.name ? styles.active : ''}`}
          onClick={() => onSelect(category.name)}
        >
          <div>
            <span>{category.name}</span>
            <small>{category.description}</small>
          </div>
          <strong>{categoryCounts.get(category.name) ?? 0}</strong>
        </button>
      ))}
    </aside>
  );
}

export default CategorySidebar;
