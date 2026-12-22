import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';

import { useCategories } from '../../hooks/useCategories';
import { createCategory, updateCategory, getCategoryErrorMessage } from '../../services/categoryService';

import '../../styles/AdminCategories.css';

function CategoryEditor({ category, categories, initialParentId }) {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: category?.name || '',
    description: category?.description || '',
    parentId: category ? category.parentId || '' : initialParentId || '',
    active: category?.active ?? true,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isEditing = Boolean(category);
  const isSubcategory = Boolean(form.parentId);

  const hasChildren = isEditing && categories.some((item) => item.parentId === category.id);

  const parentOptions = categories.filter((item) => item.parentId === null && item.id !== category?.id);

  const selectedParent = categories.find((item) => item.id === form.parentId);

  const titleKey = isEditing
    ? isSubcategory ? 'categories.editSubcategoryTitle' : 'categories.editTitle'
    : isSubcategory ? 'categories.newSubcategoryTitle' : 'categories.newTitle';

  const changeField = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    const name = form.name.normalize('NFC').trim().replace(/\s+/g, ' ');

    if (!name) {
      setError(t('categories.errors.nameRequired'));
      return;
    }

    const parentId = form.parentId || null;
    const normalizedName = name.toLocaleLowerCase('hr-HR');

    const duplicate = categories.some((item) =>
      item.id !== category?.id &&
      item.parentId === parentId &&
      item.name.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('hr-HR') === normalizedName
    );

    if (duplicate) {
      setError(t('categories.errors.duplicateName'));
      return;
    }

    const input = {
      name,
      description: form.description.trim(),
      parentId,
      active: form.active,
    };

    setSaving(true);
    setError('');

    try {
      if (isEditing) {
        await updateCategory(category.id, input);
      } else {
        await createCategory(input);
      }

      navigate('/admin/categories', {
        replace: true,
        state: {
          noticeKey: isEditing ? 'categories.messages.updated' : 'categories.messages.created',
        },
      });
    } catch (error) {
      setError(getCategoryErrorMessage(error, t('categories.errors.save')));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <h1 className="lart-admin-page-title">{t(titleKey)}</h1>

      <form className="lart-admin-category-form" onSubmit={handleSubmit}>
        {error && <p className="lart-admin-error" role="alert">{error}</p>}

        <fieldset disabled={saving}>
          <div className="lart-admin-field">
            <label htmlFor="category-name">{t('categories.form.name')}</label>

            <input
              id="category-name"
              type="text"
              value={form.name}
              onChange={(event) => changeField('name', event.target.value)}
              maxLength={100}
              required
            />
          </div>

          <div className="lart-admin-field">
            <label htmlFor="category-parent">{t('categories.form.parent')}</label>

            <select
              id="category-parent"
              value={form.parentId}
              disabled={hasChildren}
              onChange={(event) => changeField('parentId', event.target.value)}
            >
              <option value="">{t('categories.form.noParent')}</option>

              {parentOptions.map((parent) => (
                <option key={parent.id} value={parent.id}>{parent.name}</option>
              ))}
            </select>

            {hasChildren && (
              <p className="lart-admin-category-help">{t('categories.errors.cannotMoveParent')}</p>
            )}
          </div>

          <div className="lart-admin-field">
            <label htmlFor="category-description">{t('categories.form.description')}</label>

            <textarea
              id="category-description"
              value={form.description}
              onChange={(event) => changeField('description', event.target.value)}
              rows={4}
              maxLength={500}
            />
          </div>

          <label className="lart-admin-category-checkbox">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) => changeField('active', event.target.checked)}
            />

            <span>{t('categories.form.active')}</span>
          </label>

          {form.active && selectedParent && !selectedParent.active && (
            <p className="lart-admin-category-help">
              {t('categories.form.hiddenParentNotice')}
            </p>
          )}
        </fieldset>

        <div className="lart-admin-category-form-actions">
          <button
            type="button"
            className="lart-admin-category-button"
            onClick={() => navigate('/admin/categories')}
            disabled={saving}
          >
            {t('categories.actions.cancel')}
          </button>

          <button type="submit" className="lart-admin-category-button is-primary" disabled={saving}>
            {t(saving ? 'categories.actions.saving' : 'categories.actions.save')}
          </button>
        </div>
      </form>
    </section>
  );
}

function AdminCategoryFormPage() {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();
  const { categoryId } = useParams();
  const [searchParams] = useSearchParams();

  const { categories, loading, error, refresh } = useCategories();

  const parentId = searchParams.get('parentId');
  const category = categoryId ? categories.find((item) => item.id === categoryId) : null;

  if (loading) {
    return <div className="lart-admin-placeholder">{t('loading')}</div>;
  }

  if (error) {
    return (
      <div className="lart-admin-placeholder">
        <p className="lart-admin-error" role="alert">{t('categories.errors.load')}</p>

        <button type="button" className="lart-admin-category-button" onClick={refresh}>
          {t('categories.actions.retry')}
        </button>
      </div>
    );
  }

  const categoryNotFound = categoryId && !category;
  const parentNotFound = !categoryId && parentId &&
    !categories.some((item) => item.id === parentId && item.parentId === null);

  if (categoryNotFound || parentNotFound) {
    return (
      <div className="lart-admin-placeholder">
        <p className="lart-admin-error" role="alert">
          {t(categoryNotFound ? 'categories.errors.notFound' : 'categories.errors.parentNotFound')}
        </p>

        <button type="button" className="lart-admin-category-button" onClick={() => navigate('/admin/categories')}>
          {t('categories.actions.back')}
        </button>
      </div>
    );
  }

  return (
    <CategoryEditor
      key={categoryId || `new-${parentId || ''}`}
      category={category}
      categories={categories}
      initialParentId={parentId}
    />
  );
}

export default AdminCategoryFormPage;