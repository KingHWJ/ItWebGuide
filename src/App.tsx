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

  function openManagePanel(section: ManagePanelSection) {
    setActiveManageSection(section);
    setIsManagePanelOpen(true);
  }

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <p className={styles.badge}>IT Web Guide</p>
        <h1>个人技术导航站</h1>
        <p className={styles.description}>
          面向你个人日常使用的技术导航首页。先在一个页面里集中管理常用技术站点，后续再逐步接入导入、编辑、去重和本地存储。
        </p>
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
