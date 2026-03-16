import styles from './App.module.css';

function App() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <p className={styles.badge}>IT Web Guide</p>
        <h1>个人技术导航站</h1>
        <p className={styles.description}>
          这里将逐步汇总你常用的技术站点、文档和学习入口，第一版优先完成本地可用、可维护、可扩展的导航体验。
        </p>
      </section>
    </main>
  );
}

export default App;
