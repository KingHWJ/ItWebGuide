import styles from './SearchBar.module.css';

interface SearchBarProps {
  keyword: string;
  resultCount: number;
  totalCount: number;
  isManagePanelOpen: boolean;
  onKeywordChange: (value: string) => void;
  onToggleManagePanel: () => void;
  onOpenImportPanel: () => void;
}

function SearchBar({
  keyword,
  resultCount,
  totalCount,
  isManagePanelOpen,
  onKeywordChange,
  onToggleManagePanel,
  onOpenImportPanel,
}: SearchBarProps) {
  return (
    <section className={styles.panel}>
      <div className={styles.content}>
        <p className={styles.kicker}>快速查找</p>
        <h2>更快打开常用技术站点</h2>
        <p className={styles.description}>
          支持按站点标题、域名、分类、标签和简介搜索，也可以直接从这里进入导入和站点管理。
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
        <div className={styles.count}>
          <strong>{resultCount}</strong>
          <span>/ {totalCount} 个站点匹配当前条件</span>
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onOpenImportPanel}
          >
            导入站点
          </button>
          <button
            type="button"
            className={styles.manageButton}
            onClick={onToggleManagePanel}
          >
            {isManagePanelOpen ? '收起管理面板' : '站点管理'}
          </button>
        </div>
      </div>
    </section>
  );
}

export default SearchBar;
