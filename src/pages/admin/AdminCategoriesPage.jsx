import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';

import { useCategories } from '../../hooks/useCategories';
import { deleteCategory, reorderCategories, getCategoryErrorMessage } from '../../services/categoryService';

import '../../styles/AdminCategories.css';

function CategoryRow({
  category, childCount = 0, parentActive = true, index, siblingCount,
  disabled, onMove, onEdit, onAddChild, onDelete, t,
}) {
  const isRoot = category.parentId === null;
  const visible = category.active && parentActive;
  const canReorder = siblingCount > 1;

  const statusKey = !category.active
    ? 'categories.hidden'
    : !parentActive
      ? 'categories.hiddenByParent'
      : 'categories.visible';

  return (
    <div className={`lart-admin-category-row ${canReorder ? 'has-order' : ''}`}>
      {canReorder && (
        <div className="lart-admin-category-order">
          <button
            type="button"
            className="lart-admin-category-button is-icon"
            disabled={disabled || index === 0}
            onClick={() => onMove(category, -1)}
            aria-label={t('categories.actions.moveUp')}
            title={t('categories.actions.moveUp')}
          >
            <i className="bi bi-chevron-up" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="lart-admin-category-button is-icon"
            disabled={disabled || index === siblingCount - 1}
            onClick={() => onMove(category, 1)}
            aria-label={t('categories.actions.moveDown')}
            title={t('categories.actions.moveDown')}
          >
            <i className="bi bi-chevron-down" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="lart-admin-category-info">
        <div className="lart-admin-category-name">
          <i className={`bi ${isRoot ? 'bi-folder' : 'bi-folder2-open'}`} aria-hidden="true" />
          <strong>{category.name}</strong>
        </div>

        <div className="lart-admin-category-meta">
          <span className={`lart-admin-category-status ${visible ? 'is-visible' : 'is-hidden'}`}>
            {t(statusKey)}
          </span>

          {isRoot && (
            <span className="lart-admin-category-count">
              {t('categories.childCount', { count: childCount })}
            </span>
          )}
        </div>

        {category.description && (
          <p className="lart-admin-category-description">{category.description}</p>
        )}
      </div>

      <div className="lart-admin-category-actions">
        {isRoot && (
          <button
            type="button"
            className="lart-admin-category-button is-add-child"
            disabled={disabled}
            onClick={() => onAddChild(category.id)}
          >
            <i className="bi bi-plus-lg" aria-hidden="true" />
            {t('categories.actions.addSubcategory')}
          </button>
        )}

        <button type="button" className="lart-admin-category-button" disabled={disabled} onClick={() => onEdit(category.id)}>
          <i className="bi bi-pencil" aria-hidden="true" />
          {t('categories.actions.edit')}
        </button>

        <button
          type="button"
          className="lart-admin-category-button is-danger"
          disabled={disabled || childCount > 0}
          title={childCount > 0 ? t('categories.errors.hasChildren') : t('categories.actions.delete')}
          onClick={() => onDelete(category)}
        >
          <i className="bi bi-trash" aria-hidden="true" />
          {t('categories.actions.delete')}
        </button>
      </div>
    </div>
  );
}

function DeleteDialog({ category, busy, error, onCancel, onConfirm, t }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="lart-admin-category-dialog"
      aria-labelledby="category-delete-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) onCancel();
      }}
    >
      <h2 id="category-delete-title">{t('categories.deleteDialog.title')}</h2>

      <p>{t('categories.deleteDialog.description', { name: category.name })}</p>

      {error && <p className="lart-admin-error" role="alert">{error}</p>}

      <div className="lart-admin-category-dialog-actions">
        <button type="button" className="lart-admin-category-button" onClick={onCancel} disabled={busy}>
          {t('categories.actions.cancel')}
        </button>

        <button type="button" className="lart-admin-category-button is-danger-solid" onClick={onConfirm} disabled={busy}>
          {t(busy ? 'categories.actions.deleting' : 'categories.actions.delete')}
        </button>
      </div>
    </dialog>
  );
}

function AdminCategoriesPage() {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();
  const location = useLocation();

  const { categories, loading, error: loadError, refresh } = useCategories();

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.noticeKey || '');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const rootCategories = categories.filter((category) => category.parentId === null);
  const disabled = busy || loading;

  const getSiblings = (parentId) => categories.filter((category) => category.parentId === parentId);

  const handleMove = async (category, direction) => {
    if (disabled) return;

    const siblings = getSiblings(category.parentId);
    const categoryIds = siblings.map((item) => item.id);
    const currentIndex = categoryIds.indexOf(category.id);
    const nextIndex = currentIndex + direction;

    if (currentIndex === -1 || nextIndex < 0 || nextIndex >= categoryIds.length) return;

    [categoryIds[currentIndex], categoryIds[nextIndex]] = [categoryIds[nextIndex], categoryIds[currentIndex]];

    setBusy(true);
    setError('');
    setNotice('');

    try {
      await reorderCategories(category.parentId, categoryIds);

      setNotice('categories.messages.reordered');
      refresh();
    } catch (error) {
      setError(getCategoryErrorMessage(error, t('categories.errors.reorder')));
    } finally {
      setBusy(false);
    }
  };

  const handleOpenDelete = (category) => {
    setDeleteError('');
    setSelectedCategory(category);
  };

  const handleDelete = async () => {
    if (!selectedCategory || busy) return;

    setBusy(true);
    setDeleteError('');
    setError('');
    setNotice('');

    try {
      await deleteCategory(selectedCategory.id);

      setSelectedCategory(null);
      setNotice('categories.messages.deleted');
      refresh();
    } catch (error) {
      setDeleteError(getCategoryErrorMessage(error, t('categories.errors.delete')));
    } finally {
      setBusy(false);
    }
  };

  const rowActions = {
    disabled,
    onMove: (category, direction) => handleMove(category, direction),
    onEdit: (id) => navigate(`/admin/categories/${id}/edit`),
    onAddChild: (id) => navigate(`/admin/categories/new?parentId=${encodeURIComponent(id)}`),
    onDelete: handleOpenDelete,
    t,
  };

  return (
    <section>
      <div className="lart-admin-category-toolbar">
        <h1 className="lart-admin-page-title">{t('navigation.categories')}</h1>

        <button
          type="button"
          className="lart-admin-category-button is-primary"
          onClick={() => navigate('/admin/categories/new')}
          disabled={disabled || Boolean(loadError)}
        >
          <i className="bi bi-plus-lg" aria-hidden="true" />
          {t('categories.actions.addCategory')}
        </button>
      </div>

      {notice && <p className="lart-admin-notice" role="status">{t(notice)}</p>}

      {error && <p className="lart-admin-error" role="alert">{error}</p>}

      {loading ? (
        <div className="lart-admin-placeholder">{t('loading')}</div>
      ) : loadError ? (
        <div className="lart-admin-placeholder">
          <p className="lart-admin-error" role="alert">{t('categories.errors.load')}</p>

          <button type="button" className="lart-admin-category-button" onClick={refresh}>
            {t('categories.actions.retry')}
          </button>
        </div>
      ) : rootCategories.length === 0 ? (
        <div className="lart-admin-category-empty">
          <i className="bi bi-folder" aria-hidden="true" />
          <h2>{t('categories.emptyTitle')}</h2>
          <p>{t('categories.emptyDescription')}</p>
        </div>
      ) : (
        <div className="lart-admin-category-list">
          {rootCategories.map((category, index) => {
            const children = getSiblings(category.id);

            return (
              <div key={category.id} className="lart-admin-category-group">
                <CategoryRow category={category} childCount={children.length} index={index} siblingCount={rootCategories.length} {...rowActions} />

                {children.length > 0 && (
                  <div className="lart-admin-category-children">
                    {children.map((child, childIndex) => (
                      <CategoryRow
                        key={child.id}
                        category={child}
                        parentActive={category.active}
                        index={childIndex}
                        siblingCount={children.length}
                        {...rowActions}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {selectedCategory && (
        <DeleteDialog
          key={selectedCategory.id}
          category={selectedCategory}
          busy={busy}
          error={deleteError}
          onCancel={() => setSelectedCategory(null)}
          onConfirm={handleDelete}
          t={t}
        />
      )}
    </section>
  );
}

export default AdminCategoriesPage;