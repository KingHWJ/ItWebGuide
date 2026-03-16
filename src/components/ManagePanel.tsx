import { useEffect, useState } from 'react';
import type { NavCategory, NavSite, SiteFormInput } from '../types/nav';
import {
  createImportPreview,
  parseImportContent,
  type ImportPreviewData,
} from '../utils/importers';
import styles from './ManagePanel.module.css';

const emptyFormState = {
  title: '',
  url: '',
  category: '',
  tags: '',
  description: '',
};

interface ManagePanelProps {
  categories: NavCategory[];
  allSites: NavSite[];
  customSites: NavSite[];
  hiddenSeedSites: NavSite[];
  visibleSeedSites: NavSite[];
  onCreateManualSite: (siteFormInput: SiteFormInput) => void;
  onUpdateCustomSite: (siteId: string, siteFormInput: SiteFormInput) => void;
  onDeleteCustomSite: (siteId: string) => void;
  onHideSeedSite: (siteId: string) => void;
  onRestoreSeedSite: (siteId: string) => void;
  onImportSites: (sites: NavSite[]) => void;
}

function ManagePanel({
  categories,
  allSites,
  customSites,
  hiddenSeedSites,
  visibleSeedSites,
  onCreateManualSite,
  onUpdateCustomSite,
  onDeleteCustomSite,
  onHideSeedSite,
  onRestoreSeedSite,
  onImportSites,
}: ManagePanelProps) {
  const [formState, setFormState] = useState(emptyFormState);
  const [editingSiteId, setEditingSiteId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedImportFile, setSelectedImportFile] = useState<File | null>(
    null,
  );
  const [importPreview, setImportPreview] = useState<ImportPreviewData | null>(
    null,
  );
  const [importMessage, setImportMessage] = useState('');

  useEffect(() => {
    if (!editingSiteId) {
      setFormState(emptyFormState);
      return;
    }

    const editingSite = customSites.find((site) => site.id === editingSiteId);

    if (!editingSite) {
      setEditingSiteId(null);
      setFormState(emptyFormState);
      return;
    }

    setFormState({
      title: editingSite.title,
      url: editingSite.url,
      category: editingSite.category,
      tags: editingSite.tags.join(', '),
      description: editingSite.description,
    });
  }, [editingSiteId, customSites]);

  function handleFieldChange(field: keyof typeof formState, value: string) {
    setFormState((currentFormState) => ({
      ...currentFormState,
      [field]: value,
    }));
  }

  function resetForm() {
    setEditingSiteId(null);
    setErrorMessage('');
    setFormState(emptyFormState);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage('');

    try {
      new URL(formState.url);
    } catch {
      setErrorMessage('请输入合法的网址，例如：https://react.dev/');
      return;
    }

    const normalizedInput = {
      title: formState.title.trim(),
      url: formState.url.trim(),
      category: formState.category.trim(),
      tags: formState.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      description: formState.description.trim(),
    };

    if (
      !normalizedInput.title ||
      !normalizedInput.url ||
      !normalizedInput.category ||
      !normalizedInput.description
    ) {
      setErrorMessage('标题、网址、分类和简介是必填项。');
      return;
    }

    if (editingSiteId) {
      onUpdateCustomSite(editingSiteId, normalizedInput);
    } else {
      onCreateManualSite(normalizedInput);
    }

    resetForm();
  }

  async function handlePreviewImport() {
    if (!selectedImportFile) {
      setImportMessage('请先选择一个 HTML 或 JSON 文件。');
      return;
    }

    try {
      const fileContent = await selectedImportFile.text();
      const parsedImportData = parseImportContent(
        selectedImportFile.name,
        fileContent,
      );
      const previewData = createImportPreview(allSites, parsedImportData);
      setImportPreview(previewData);
      setImportMessage(
        `已解析 ${previewData.sourceLabel}，可导入 ${previewData.result.imported} 条，重复 ${previewData.result.duplicated} 条。`,
      );
    } catch (error) {
      setImportPreview(null);
      setImportMessage(
        error instanceof Error
          ? error.message
          : '文件解析失败，请检查导入文件格式。',
      );
    }
  }

  function handleConfirmImport() {
    if (!importPreview) {
      setImportMessage('请先完成预览，再确认导入。');
      return;
    }

    onImportSites(importPreview.sites);
    setImportMessage(
      `导入完成，本次写入 ${importPreview.result.imported} 条站点。`,
    );
    setSelectedImportFile(null);
    setImportPreview(null);
  }

  function handleExportAllSites() {
    const exportData = JSON.stringify(allSites, null, 2);
    const fileBlob = new Blob([exportData], {
      type: 'application/json;charset=utf-8',
    });
    const downloadUrl = window.URL.createObjectURL(fileBlob);
    const anchorElement = document.createElement('a');
    anchorElement.href = downloadUrl;
    anchorElement.download = `it-web-guide-export-${new Date().toISOString().slice(0, 10)}.json`;
    anchorElement.click();
    window.URL.revokeObjectURL(downloadUrl);
  }

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <p className={styles.kicker}>数据管理</p>
          <h2>手工维护个人导航数据</h2>
        </div>
        <p className={styles.description}>
          默认站点来自仓库种子数据；你自己新增或后续导入的站点会保存在本地浏览器中。
        </p>
      </div>

      <div className={styles.layout}>
        <form className={styles.formCard} onSubmit={handleSubmit}>
          <div className={styles.formHeader}>
            <h3>{editingSiteId ? '编辑个人站点' : '新增个人站点'}</h3>
            {editingSiteId ? (
              <button
                type="button"
                className={styles.ghostButton}
                onClick={resetForm}
              >
                取消编辑
              </button>
            ) : null}
          </div>

          <label>
            <span>站点标题</span>
            <input
              value={formState.title}
              onChange={(event) =>
                handleFieldChange('title', event.target.value)
              }
              placeholder="例如：Java 17 API"
            />
          </label>

          <label>
            <span>站点网址</span>
            <input
              value={formState.url}
              onChange={(event) => handleFieldChange('url', event.target.value)}
              placeholder="例如：https://docs.oracle.com/en/java/"
            />
          </label>

          <label>
            <span>分类</span>
            <input
              list="category-options"
              value={formState.category}
              onChange={(event) =>
                handleFieldChange('category', event.target.value)
              }
              placeholder="例如：前端与文档"
            />
            <datalist id="category-options">
              {categories.map((category) => (
                <option key={category.id} value={category.name} />
              ))}
            </datalist>
          </label>

          <label>
            <span>标签</span>
            <input
              value={formState.tags}
              onChange={(event) =>
                handleFieldChange('tags', event.target.value)
              }
              placeholder="使用英文逗号分隔，例如：React, Hooks, 文档"
            />
          </label>

          <label>
            <span>简介</span>
            <textarea
              rows={4}
              value={formState.description}
              onChange={(event) =>
                handleFieldChange('description', event.target.value)
              }
              placeholder="简单说明这个网站适合在什么场景下使用"
            />
          </label>

          {errorMessage ? (
            <p className={styles.errorMessage}>{errorMessage}</p>
          ) : null}

          <button type="submit" className={styles.primaryButton}>
            {editingSiteId ? '保存修改' : '新增站点'}
          </button>
        </form>

        <div className={styles.listColumn}>
          <section className={styles.listCard}>
            <div className={styles.formHeader}>
              <h3>导入与导出</h3>
              <span>书签 HTML / JSON</span>
            </div>

            <div className={styles.importControls}>
              <label className={styles.fileInput}>
                <span>选择导入文件</span>
                <input
                  type="file"
                  accept=".html,.json"
                  onChange={(event) => {
                    const nextFile = event.target.files?.[0] ?? null;
                    setSelectedImportFile(nextFile);
                    setImportPreview(null);
                    setImportMessage(
                      nextFile ? `已选择文件：${nextFile.name}` : '',
                    );
                  }}
                />
              </label>

              <div className={styles.itemActions}>
                <button
                  type="button"
                  className={styles.ghostButton}
                  onClick={handlePreviewImport}
                >
                  解析并预览
                </button>
                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={handleConfirmImport}
                >
                  确认导入
                </button>
                <button
                  type="button"
                  className={styles.ghostButton}
                  onClick={handleExportAllSites}
                >
                  导出 JSON
                </button>
              </div>
            </div>

            {importMessage ? (
              <p className={styles.tipText}>{importMessage}</p>
            ) : null}

            {importPreview ? (
              <div className={styles.previewCard}>
                <p>
                  预览结果：总计 {importPreview.result.total} 条，可导入{' '}
                  {importPreview.result.imported} 条， 重复{' '}
                  {importPreview.result.duplicated} 条，非法{' '}
                  {importPreview.result.invalid} 条。
                </p>
                {importPreview.result.errors.length > 0 ? (
                  <ul className={styles.errorList}>
                    {importPreview.result.errors.slice(0, 5).map((error) => (
                      <li key={error}>{error}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </section>

          <section className={styles.listCard}>
            <div className={styles.formHeader}>
              <h3>我的站点</h3>
              <span>{customSites.length} 条</span>
            </div>

            {customSites.length === 0 ? (
              <p className={styles.emptyHint}>
                这里会展示你手工新增或后续导入的站点。
              </p>
            ) : (
              <div className={styles.itemList}>
                {customSites.map((site) => (
                  <article key={site.id} className={styles.item}>
                    <div>
                      <strong>{site.title}</strong>
                      <p>{site.category}</p>
                    </div>
                    <div className={styles.itemActions}>
                      <button
                        type="button"
                        className={styles.ghostButton}
                        onClick={() => setEditingSiteId(site.id)}
                      >
                        编辑
                      </button>
                      <button
                        type="button"
                        className={styles.warnButton}
                        onClick={() => onDeleteCustomSite(site.id)}
                      >
                        删除
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className={styles.listCard}>
            <div className={styles.formHeader}>
              <h3>默认站点可隐藏</h3>
              <span>{visibleSeedSites.length} 条</span>
            </div>

            <div className={styles.itemList}>
              {visibleSeedSites.map((site) => (
                <article key={site.id} className={styles.item}>
                  <div>
                    <strong>{site.title}</strong>
                    <p>{site.category}</p>
                  </div>
                  <button
                    type="button"
                    className={styles.ghostButton}
                    onClick={() => onHideSeedSite(site.id)}
                  >
                    隐藏
                  </button>
                </article>
              ))}
            </div>
          </section>

          <section className={styles.listCard}>
            <div className={styles.formHeader}>
              <h3>已隐藏默认站点</h3>
              <span>{hiddenSeedSites.length} 条</span>
            </div>

            {hiddenSeedSites.length === 0 ? (
              <p className={styles.emptyHint}>
                隐藏后的默认站点会出现在这里，随时可以恢复显示。
              </p>
            ) : (
              <div className={styles.itemList}>
                {hiddenSeedSites.map((site) => (
                  <article key={site.id} className={styles.item}>
                    <div>
                      <strong>{site.title}</strong>
                      <p>{site.category}</p>
                    </div>
                    <button
                      type="button"
                      className={styles.ghostButton}
                      onClick={() => onRestoreSeedSite(site.id)}
                    >
                      恢复
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </section>
  );
}

export default ManagePanel;
