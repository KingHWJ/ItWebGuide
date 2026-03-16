import { defaultCategories, defaultSites } from './data/defaultSites';
import styles from './App.module.css';
import { buildCategoryMap, groupSitesByCategory, sortSitesByTitle } from './utils/site';

function App() {
  const categoryMap = buildCategoryMap(defaultCategories);
  const groupedSites = groupSitesByCategory(sortSitesByTitle(defaultSites));

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <p className={styles.badge}>IT Web Guide</p>
        <h1>个人技术导航站</h1>
        <p className={styles.description}>
          这里将逐步汇总你常用的技术站点、文档和学习入口，第一版优先完成本地可用、可维护、可扩展的导航体验。
        </p>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2>默认技术站点</h2>
          <p>先把你的核心技术入口沉淀为一份可维护的种子数据，后续再接搜索、导入和本地存储。</p>
        </div>

        <div className={styles.categoryGrid}>
          {defaultCategories.map((category) => (
            <article key={category.id} className={styles.categoryCard}>
              <p className={styles.categoryMeta}>#{category.sortOrder}</p>
              <h3>{category.name}</h3>
              <p>{category.description}</p>
              <strong>{groupedSites.get(category.name)?.length ?? 0} 个站点</strong>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        {[...groupedSites.entries()].map(([categoryName, sites]) => (
          <article key={categoryName} className={styles.categoryBlock}>
            <div className={styles.sectionHeader}>
              <h2>{categoryName}</h2>
              <p>{categoryMap.get(categoryName)?.description}</p>
            </div>
            <div className={styles.siteGrid}>
              {sites.map((site) => (
                <a
                  key={site.id}
                  className={styles.siteCard}
                  href={site.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <div className={styles.siteCardTop}>
                    <h3>{site.title}</h3>
                    <span>{site.source}</span>
                  </div>
                  <p>{site.description}</p>
                  <div className={styles.tagList}>
                    {site.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </a>
              ))}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

export default App;
