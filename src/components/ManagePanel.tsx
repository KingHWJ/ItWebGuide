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

type ManagePanelSection = 'form' | 'import' | 'manage';

type EditingTarget = {
  siteId: string;
  siteType: 'custom' | 'seed';
} | null;

interface ManagePanelProps {
  categories: NavCategory[];
  activeSection: ManagePanelSection;
  allSites: NavSite[];
  customSites: NavSite[];
  hiddenSeedSites: NavSite[];
  visibleSeedSites: NavSite[];
  onSectionChange: (section: ManagePanelSection) => void;
  onCreateManualSite: (siteFormInput: SiteFormInput) => void;
  onUpdateCustomSite: (siteId: string, siteFormInput: SiteFormInput) => void;
  onEditSeedSite: (siteId: string, siteFormInput: SiteFormInput) => void;
  onDeleteCustomSite: (siteId: string) => void;
  onBulkDeleteCustomSites: (siteIds: string[]) => void;
  onHideSeedSite: (siteId: string) => void;
  onRestoreSeedSite: (siteId: string) => void;
  onImportSites: (sites: NavSite[]) => void;
}

function ManagePanel({
  categories,
  activeSection,
  allSites,
  customSites,
  hiddenSeedSites,
  visibleSeedSites,
  onSectionChange,
  onCreateManualSite,
  onUpdateCustomSite,
  onEditSeedSite,
  onDeleteCustomSite,
  onBulkDeleteCustomSites,
  onHideSeedSite,
  onRestoreSeedSite,
  onImportSites,
}: ManagePanelProps) {
  const [formState, setFormState] = useState(emptyFormState);
  const [editingTarget, setEditingTarget] = useState<EditingTarget>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedImportFile, setSelectedImportFile] = useState<File | null>(
    null,
  );
  const [importPreview, setImportPreview] = useState<ImportPreviewData | null>(
    null,
  );
  const [importMessage, setImportMessage] = useState('');
  const [selectedCustomSiteIds, setSelectedCustomSiteIds] = useState<string[]>(
    [],
  );

  useEffect(() => {
    if (!editingTarget) {
      setFormState(emptyFormState);
      return;
    }

    const sourceSites =
      editingTarget.siteType === 'seed' ? visibleSeedSites : customSites;
    const editingSite = sourceSites.find(
      (site) => site.id === editingTarget.siteId,
    );

    if (!editingSite) {
      setEditingTarget(null);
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
  }, [editingTarget, visibleSeedSites, customSites]);

  useEffect(() => {
    setSelectedCustomSiteIds((currentSelectedSiteIds) =>
      currentSelectedSiteIds.filter((siteId) =>
        customSites.some((site) => site.id === siteId),
      ),
    );
  }, [customSites]);

  function handleFieldChange(field: keyof typeof formState, value: string) {
    setFormState((currentFormState) => ({
      ...currentFormState,
      [field]: value,
    }));
  }

  function resetForm() {
    setEditingTarget(null);
    setErrorMessage('');
    setFormState(emptyFormState);
  }

  function openCreateForm() {
    resetForm();
    onSectionChange('form');
  }

  function openCustomEdit(siteId: string) {
    setEditingTarget({
      siteId,
      siteType: 'custom',
    });
    setErrorMessage('');
    onSectionChange('form');
  }

  function openSeedEdit(siteId: string) {
    setEditingTarget({
      siteId,
      siteType: 'seed',
    });
    setErrorMessage('');
    onSectionChange('form');
  }

  function toggleCustomSiteSelection(siteId: string) {
    setSelectedCustomSiteIds((currentSelectedSiteIds) =>
      currentSelectedSiteIds.includes(siteId)
        ? currentSelectedSiteIds.filter(
            (selectedSiteId) => selectedSiteId !== siteId,
          )
        : [...currentSelectedSiteIds, siteId],
    );
  }

  function toggleSelectAllCustomSites() {
    setSelectedCustomSiteIds((currentSelectedSiteIds) =>
      currentSelectedSiteIds.length === customSites.length
        ? []
        : customSites.map((site) => site.id),
    );
  }

  function handleBulkDeleteCustomSites() {
    if (selectedCustomSiteIds.length === 0) {
      return;
    }

    onBulkDeleteCustomSites(selectedCustomSiteIds);
    setSelectedCustomSiteIds([]);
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

    if (editingTarget?.siteType === 'seed') {
      onEditSeedSite(editingTarget.siteId, normalizedInput);
    } else if (editingTarget?.siteType === 'custom') {
      onUpdateCustomSite(editingTarget.siteId, normalizedInput);
    } else {
      onCreateManualSite(normalizedInput);
    }

    resetForm();
    onSectionChange('manage');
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
    onSectionChange('manage');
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
          <p className={styles.kicker}>站点工作台</p>
          <h2>维护内容、导入书签、管理默认站点</h2>
        </div>
        <p className={styles.description}>
          默认站点跟随仓库维护；你在这里做的新增、编辑和导入，都会保存在浏览器本地。
        </p>
      </div>

      <div className={styles.tabBar}>
        <button
          type="button"
          className={`${styles.tabButton} ${activeSection === 'form' ? styles.tabActive : ''}`}
          onClick={openCreateForm}
        >
          手工维护
        </button>
        <button
          type="button"
          className={`${styles.tabButton} ${activeSection === 'import' ? styles.tabActive : ''}`}
          onClick={() => onSectionChange('import')}
        >
          导入导出
        </button>
        <button
          type="button"
          className={`${styles.tabButton} ${activeSection === 'manage' ? styles.tabActive : ''}`}
          onClick={() => onSectionChange('manage')}
        >
          站点管理
        </button>
      </div>

      {activeSection === 'form' ? (
        <div className={styles.layout}>
          <form className={styles.formCard} onSubmit={handleSubmit}>
            <div className={styles.formHeader}>
              <h3>
                {editingTarget?.siteType === 'seed'
                  ? '编辑默认站点'
                  : editingTarget?.siteType === 'custom'
                    ? '编辑个人站点'
                    : '新增个人站点'}
              </h3>
              {editingTarget ? (
                <button
                  type="button"
                  className={styles.ghostButton}
                  onClick={resetForm}
                >
                  取消编辑
                </button>
              ) : null}
            </div>

            {editingTarget?.siteType === 'seed' ? (
              <p className={styles.tipText}>
                当前正在编辑默认站点，保存后会在本地生成一份覆盖版本，你仍然可以随时恢复默认内容。
              </p>
            ) : null}

            <label>
              <span>站点标题</span>
              <input
                aria-label="站点标题"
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
                aria-label="站点网址"
                value={formState.url}
                onChange={(event) =>
                  handleFieldChange('url', event.target.value)
                }
                placeholder="例如：https://docs.oracle.com/en/java/"
              />
            </label>

            <label>
              <span>分类</span>
              <input
                aria-label="分类"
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
                aria-label="标签"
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
                aria-label="简介"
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
              {editingTarget ? '保存修改' : '新增站点'}
            </button>
          </form>

          <section className={styles.sideCard}>
            <h3>使用建议</h3>
            <ul className={styles.tipList}>
              <li>个人新增站点适合放你临时收藏或常用的私人入口。</li>
              <li>默认站点建议只做本地覆盖，不直接改种子数据。</li>
              <li>分类可以直接复用已有分类，也可以输入新的自定义分类。</li>
            </ul>
          </section>
        </div>
      ) : null}

      {activeSection === 'import' ? (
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
                {importPreview.result.imported} 条，重复{' '}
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
      ) : null}

      {activeSection === 'manage' ? (
        <div className={styles.managementColumn}>
          <section className={styles.listCard}>
            <div className={styles.formHeader}>
              <h3>我的站点</h3>
              <span>{customSites.length} 条</span>
            </div>

            {customSites.length > 0 ? (
              <div className={styles.batchToolbar}>
                <label className={styles.selectAll}>
                  <input
                    type="checkbox"
                    checked={
                      selectedCustomSiteIds.length === customSites.length
                    }
                    onChange={toggleSelectAllCustomSites}
                  />
                  <span>全选当前列表</span>
                </label>
                <div className={styles.batchActions}>
                  <span className={styles.batchCount}>
                    已选 {selectedCustomSiteIds.length} 项
                  </span>
                  <button
                    type="button"
                    className={styles.warnButton}
                    disabled={selectedCustomSiteIds.length === 0}
                    onClick={handleBulkDeleteCustomSites}
                  >
                    批量删除
                  </button>
                </div>
              </div>
            ) : null}

            {customSites.length === 0 ? (
              <p className={styles.emptyHint}>
                这里会展示你手工新增、导入，或者本地覆盖后的默认站点。
              </p>
            ) : (
              <div className={styles.itemList}>
                {customSites.map((site) => (
                  <article key={site.id} className={styles.item}>
                    <label className={styles.itemCheck}>
                      <input
                        type="checkbox"
                        checked={selectedCustomSiteIds.includes(site.id)}
                        onChange={() => toggleCustomSiteSelection(site.id)}
                        aria-label={`选择站点 ${site.title}`}
                      />
                    </label>
                    <div className={styles.itemMain}>
                      <strong>{site.title}</strong>
                      <p>{site.category}</p>
                      <span className={styles.itemBadge}>
                        {getSourceLabel(site.source)}
                      </span>
                    </div>
                    <div className={styles.itemActions}>
                      <button
                        type="button"
                        className={styles.ghostButton}
                        onClick={() => openCustomEdit(site.id)}
                      >
                        编辑站点 {site.title}
                      </button>
                      <button
                        type="button"
                        className={styles.warnButton}
                        onClick={() => onDeleteCustomSite(site.id)}
                      >
                        {site.source === 'edited-seed'
                          ? `恢复默认 ${site.title}`
                          : `删除站点 ${site.title}`}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className={styles.listCard}>
            <div className={styles.formHeader}>
              <h3>默认站点</h3>
              <span>{visibleSeedSites.length} 条</span>
            </div>

            <div className={styles.itemList}>
              {visibleSeedSites.map((site) => (
                <article key={site.id} className={styles.item}>
                  <div className={styles.itemMain}>
                    <strong>{site.title}</strong>
                    <p>{site.category}</p>
                    <span className={styles.itemBadge}>默认站点</span>
                  </div>
                  <div className={styles.itemActions}>
                    <button
                      type="button"
                      className={styles.ghostButton}
                      onClick={() => openSeedEdit(site.id)}
                    >
                      编辑站点 {site.title}
                    </button>
                    <button
                      type="button"
                      className={styles.warnButton}
                      onClick={() => onHideSeedSite(site.id)}
                    >
                      隐藏站点 {site.title}
                    </button>
                  </div>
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
                    <div className={styles.itemMain}>
                      <strong>{site.title}</strong>
                      <p>{site.category}</p>
                      <span className={styles.itemBadge}>已隐藏</span>
                    </div>
                    <div className={styles.itemActions}>
                      <button
                        type="button"
                        className={styles.ghostButton}
                        onClick={() => onRestoreSeedSite(site.id)}
                      >
                        恢复站点 {site.title}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : null}
    </section>
  );
}

function getSourceLabel(source: NavSite['source']) {
  if (source === 'manual') {
    return '手工新增';
  }

  if (source === 'imported') {
    return '导入站点';
  }

  if (source === 'edited-seed') {
    return '默认站点覆盖';
  }

  return '默认站点';
}

export default ManagePanel;
