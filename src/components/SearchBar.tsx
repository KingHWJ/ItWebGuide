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
  const suggestedKeywords = ['Flink', 'Java', '前端', '官方文档'];

  return (
    <section className={styles.panel}>
      <div className={styles.content}>
        <p className={styles.kicker}>快速查找</p>
        <h2>搜索、导入、管理都在这一层</h2>
        <p className={styles.description}>
          先搜索，再筛选，再进入管理。把高频动作集中在同一个工作台，减少切换成本。
        </p>
        <div className={styles.quickPills}>
          {suggestedKeywords.map((suggestedKeyword) => (
            <button
              key={suggestedKeyword}
              type="button"
              className={styles.quickPill}
              onClick={() => onKeywordChange(suggestedKeyword)}
            >
              试试 {suggestedKeyword}
            </button>
          ))}
        </div>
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
