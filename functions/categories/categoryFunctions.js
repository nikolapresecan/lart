const {onCall, HttpsError} = require("firebase-functions/v2/https");
const {FieldValue} = require("firebase-admin/firestore");

const {requireAdmin} = require("../shared/requireAdmin");

const {
  MAX_CATEGORIES,
  validateId,
  validateParentId,
  validateCategory,
  getCategory,
  getSiblings,
  validateParent,
  validateUniqueName,
  generateUniqueSlug,
} = require("./categoryHelpers");

const {
  categories,
  applyOrder,
  hasProducts,
  runCategoryTransaction,
} = require("./categoryRepository");

const createCategory = onCall((request) => {
  const data = requireAdmin(request);
  const input = validateCategory(data);
  const reference = categories.doc();

  return runCategoryTransaction((transaction, items) => {
    if (items.length >= MAX_CATEGORIES) {
      throw new HttpsError(
          "resource-exhausted",
          "Dosegnut je maksimalan broj kategorija.",
      );
    }

    validateParent(items, input.parentId);

    const siblings = getSiblings(items, input.parentId);

    validateUniqueName(siblings, input.name);

    transaction.set(reference, {
      ...input,
      slug: generateUniqueSlug(input.name, siblings),
      sortOrder: siblings.length,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return {id: reference.id};
  });
});

const updateCategory = onCall((request) => {
  const data = requireAdmin(request);
  const categoryId = validateId(data.categoryId);
  const input = validateCategory(data);

  return runCategoryTransaction((transaction, items) => {
    const current = getCategory(items, categoryId);

    validateParent(items, input.parentId, categoryId);

    const siblings = getSiblings(items, input.parentId, categoryId);

    validateUniqueName(siblings, input.name);

    const moved = current.parentId !== input.parentId;
    let slug = current.slug;

    if (moved && siblings.some((item) => item.slug === slug)) {
      slug = generateUniqueSlug(slug, siblings);
    }

    if (moved) {
      const previousSiblings = getSiblings(
          items, current.parentId, categoryId,
      );

      applyOrder(transaction, previousSiblings);
    }

    transaction.update(categories.doc(categoryId), {
      ...input,
      slug,
      sortOrder: moved ? siblings.length : current.sortOrder,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return {id: categoryId};
  });
});

const reorderCategories = onCall((request) => {
  const data = requireAdmin(request);
  const parentId = validateParentId(data.parentId);

  if (!Array.isArray(data.categoryIds) ||
      data.categoryIds.length > MAX_CATEGORIES) {
    throw new HttpsError("invalid-argument", "Neispravan redoslijed.");
  }

  const categoryIds = data.categoryIds.map((id) => validateId(id));

  if (new Set(categoryIds).size !== categoryIds.length) {
    throw new HttpsError("invalid-argument", "Ponovljeni ID kategorije.");
  }

  return runCategoryTransaction((transaction, items) => {
    validateParent(items, parentId);

    const siblings = getSiblings(items, parentId);
    const lookup = new Map(siblings.map((item) => [item.id, item]));

    if (
      categoryIds.length !== siblings.length ||
      categoryIds.some((id) => !lookup.has(id))
    ) {
      throw new HttpsError(
          "failed-precondition",
          "Popis kategorija je promijenjen. Osvježi stranicu.",
      );
    }

    const ordered = categoryIds.map((id) => lookup.get(id));

    applyOrder(transaction, ordered);

    return {success: true};
  });
});

const deleteCategory = onCall((request) => {
  const data = requireAdmin(request);
  const categoryId = validateId(data.categoryId);

  return runCategoryTransaction(async (transaction, items) => {
    const current = getCategory(items, categoryId);

    if (items.some((item) => item.parentId === categoryId)) {
      throw new HttpsError(
          "failed-precondition",
          "Kategorija sadrži potkategorije.",
      );
    }

    if (await hasProducts(transaction, categoryId)) {
      throw new HttpsError(
          "failed-precondition",
          "Kategorija sadrži proizvode.",
      );
    }

    transaction.delete(categories.doc(categoryId));

    const siblings = getSiblings(items, current.parentId, categoryId);

    applyOrder(transaction, siblings);

    return {id: categoryId};
  });
});

module.exports = {
  createCategory,
  updateCategory,
  reorderCategories,
  deleteCategory,
};
