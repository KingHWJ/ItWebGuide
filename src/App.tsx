import { useDeferredValue, useState } from 'react';
import CategorySidebar from './components/CategorySidebar';
import ManagePanel from './components/ManagePanel';
import SearchBar from './components/SearchBar';
import SiteGrid from './components/SiteGrid';
import { defaultCategories, defaultSites } from './data/defaultSites';
import { useNavData } from './hooks/useNavData';
import styles from './App.module.css';
import {
  createCategoryList,
  createCategoryCountMap,
  siteMatchesKeyword,
  sortSitesByTitle,
} from './utils/site';

type ManagePanelSection = 'form' | 'import' | 'manage';

function App() {
  const [keyword, setKeyword] = useState('');
  const [activeCategory, setActiveCategory] = useState('全部');
  const [isManagePanelOpen, setIsManagePanelOpen] = useState(false);
  const [activeManageSection, setActiveManageSection] =
    useState<ManagePanelSection>('manage');
  const deferredKeyword = useDeferredValue(keyword);
  const {
    allSites,
    customSites,
    visibleSeedSites,
    hiddenSeedSites,
    createManualSite,
    updateCustomSite,
    editSeedSite,
    deleteCustomSite,
    bulkDeleteCustomSites,
    hideSeedSite,
    restoreSeedSite,
    importSites,
  } = useNavData(defaultSites);

  const sortedSites = sortSitesByTitle(allSites);
  const categoryList = createCategoryList(defaultCategories, sortedSites);
  const categoryCounts = createCategoryCountMap(sortedSites);
  const filteredSites = sortedSites.filter((site) => {
    const matchesCategory =
      activeCategory === '全部' || site.category === activeCategory;
    return matchesCategory && siteMatchesKeyword(site, deferredKeyword);
  });
  const workspaceStats = [
    {
      label: '站点总数',
      value: sortedSites.length,
      description: '默认站点和本地个人站点统一展示',
    },
    {
      label: '分类数量',
      value: categoryList.length,
      description: '按学习主题和使用场景快速聚焦',
    },
    {
      label: '个人维护',
      value: customSites.length,
      description: '包含手工新增、导入和本地覆盖内容',
    },
  ];

  function openManagePanel(section: ManagePanelSection) {
    setActiveManageSection(section);
    setIsManagePanelOpen(true);
  }

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroIntro}>
          <p className={styles.badge}>IT Web Guide</p>
          <h1>你的个人技术工作台</h1>
          <p className={styles.description}>
            把常用技术站点、官方文档和个人收藏压缩到一个有秩序的界面里。首屏优先查找和跳转，管理动作放在一层可达的位置。
          </p>
          <div className={styles.heroMeta}>
            <span>本地优先</span>
            <span>支持书签导入</span>
            <span>持续小步维护</span>
          </div>
        </div>

        <div className={styles.heroStats}>
          {workspaceStats.map((stat) => (
            <article key={stat.label} className={styles.statCard}>
              <p>{stat.label}</p>
              <strong>{stat.value}</strong>
              <span>{stat.description}</span>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <SearchBar
          keyword={keyword}
          resultCount={filteredSites.length}
          totalCount={sortedSites.length}
          isManagePanelOpen={isManagePanelOpen}
          onKeywordChange={setKeyword}
          onOpenImportPanel={() => openManagePanel('import')}
          onToggleManagePanel={() => {
            if (isManagePanelOpen) {
              setIsManagePanelOpen(false);
              return;
            }

            openManagePanel('manage');
          }}
        />
      </section>

      {isManagePanelOpen ? (
        <section className={styles.section}>
          <ManagePanel
            categories={categoryList}
            activeSection={activeManageSection}
            allSites={sortedSites}
            customSites={customSites}
            hiddenSeedSites={hiddenSeedSites}
            visibleSeedSites={visibleSeedSites}
            onSectionChange={setActiveManageSection}
            onCreateManualSite={createManualSite}
            onUpdateCustomSite={updateCustomSite}
            onEditSeedSite={editSeedSite}
            onDeleteCustomSite={deleteCustomSite}
            onBulkDeleteCustomSites={bulkDeleteCustomSites}
            onHideSeedSite={hideSeedSite}
            onRestoreSeedSite={restoreSeedSite}
            onImportSites={importSites}
          />
        </section>
      ) : null}

      <section className={`${styles.section} ${styles.contentLayout}`}>
        <CategorySidebar
          categories={categoryList}
          activeCategory={activeCategory}
          categoryCounts={categoryCounts}
          onSelect={setActiveCategory}
        />

        <div className={styles.contentArea}>
          <div className={styles.contentHeader}>
            <div>
              <p className={styles.contentMeta}>当前分类</p>
              <h2>{activeCategory}</h2>
            </div>
            <p className={styles.contentDescription}>
              {activeCategory === '全部'
                ? '正在展示默认站点与个人站点的合并结果。默认数据跟随仓库维护，个人数据保存在浏览器本地。'
                : categoryList.find(
                    (category) => category.name === activeCategory,
                  )?.description}
            </p>
          </div>

          <SiteGrid sites={filteredSites} />
        </div>
      </section>
    </main>
  );
}

export default App;
