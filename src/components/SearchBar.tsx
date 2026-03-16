import styles from './SearchBar.module.css';

interface SearchBarProps {
  keyword: string;
  resultCount: number;
  totalCount: number;
  onKeywordChange: (value: string) => void;
}

function SearchBar({ keyword, resultCount, totalCount, onKeywordChange }: SearchBarProps) {
  return (
    <section className={styles.panel}>
      <div>
        <p className={styles.kicker}>快速查找</p>
        <h2>从一个页面直达常用技术站点</h2>
        <p className={styles.description}>
          支持按站点标题、域名、分类、标签和简介搜索。后续这里还会继续接入导入、编辑和导出能力。
        </p>
      </div>

      <label className={styles.searchBox}>
        <span>搜索关键字</span>
        <input
          type="search"
          value={keyword}
          onChange={(event) => onKeywordChange(event.target.value)}
          placeholder="例如：Flink、Java、官方文档、算法"
        />
      </label>

      <div className={styles.stats}>
        <strong>{resultCount}</strong>
        <span>/ {totalCount} 个站点匹配当前条件</span>
      </div>
    </section>
  );
}

export default SearchBar;
