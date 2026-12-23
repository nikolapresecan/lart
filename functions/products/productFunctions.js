const {onCall, HttpsError} = require("firebase-functions/v2/https");
const {FieldValue} = require("firebase-admin/firestore");

const {requireAdmin} = require("../shared/requireAdmin");
const {validateId} = require("../categories/categoryHelpers");

const {
  MAX_PRODUCTS_PER_CATEGORY,
  validateProductId,
  validateProduct,
  validateImageColors,
  retainImageColors,
} = require("./productHelpers");

const {
  products,
  getProduct,
  ensureCategoryExists,
  getProductsInCategory,
  getNextProductOrder,
  swapProductOrder,
  runProductTransaction,
} = require("./productRepository");

const createProduct = onCall((request) => {
  const data = requireAdmin(request);
  const input = validateProduct(data);
  const imageColors = validateImageColors(data.imageColors, [], input.colors);
  const reference = products.doc();

  if (input.active) {
    throw new HttpsError(
        "failed-precondition",
        "Proizvod mora imati fotografiju prije objavljivanja.",
    );
  }

  return runProductTransaction(async (transaction) => {
    await ensureCategoryExists(transaction, input.categoryId);

    const siblings = await getProductsInCategory(
        transaction, input.categoryId,
    );

    if (siblings.length >= MAX_PRODUCTS_PER_CATEGORY) {
      throw new HttpsError(
          "resource-exhausted",
          "Dosegnut je maksimalan broj proizvoda u kategoriji.",
      );
    }

    transaction.set(reference, {
      ...input,
      images: [],
      imageColors,
      sortOrder: getNextProductOrder(siblings),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return {id: reference.id};
  });
});

const updateProduct = onCall((request) => {
  const data = requireAdmin(request);
  const productId = validateProductId(data.productId);
  const input = validateProduct(data);

  return runProductTransaction(async (transaction) => {
    const current = await getProduct(transaction, productId);

    await ensureCategoryExists(transaction, input.categoryId);

    const images = Array.isArray(current.images) ? current.images : [];

    if (input.active && images.length === 0) {
      throw new HttpsError(
          "failed-precondition",
          "Proizvod mora imati fotografiju prije objavljivanja.",
      );
    }

    const imageColors = data.imageColors === undefined ?
      retainImageColors(current.imageColors, images, input.colors) :
      validateImageColors(data.imageColors, images, input.colors);

    const moved = current.categoryId !== input.categoryId;
    let sortOrder = current.sortOrder;

    if (moved) {
      const siblings = await getProductsInCategory(
          transaction, input.categoryId,
      );

      if (siblings.length >= MAX_PRODUCTS_PER_CATEGORY) {
        throw new HttpsError(
            "resource-exhausted",
            "Dosegnut je maksimalan broj proizvoda u kategoriji.",
        );
      }

      sortOrder = getNextProductOrder(siblings);
    }

    transaction.update(products.doc(productId), {
      ...input,
      imageColors,
      sortOrder,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return {id: productId};
  });
});

const reorderProducts = onCall((request) => {
  const data = requireAdmin(request);
  const categoryId = validateId(data.categoryId);

  if (!Array.isArray(data.productIds) ||
      data.productIds.length > MAX_PRODUCTS_PER_CATEGORY) {
    throw new HttpsError("invalid-argument", "Neispravan redoslijed.");
  }

  const productIds = data.productIds.map((id) => validateProductId(id));

  if (new Set(productIds).size !== productIds.length) {
    throw new HttpsError("invalid-argument", "Ponovljeni ID proizvoda.");
  }

  return runProductTransaction(async (transaction) => {
    await ensureCategoryExists(transaction, categoryId);

    const siblings = await getProductsInCategory(transaction, categoryId);
    const siblingIds = new Set(siblings.map((item) => item.id));

    if (
      productIds.length !== siblings.length ||
      productIds.some((id) => !siblingIds.has(id))
    ) {
      throw new HttpsError(
          "failed-precondition",
          "Popis proizvoda je promijenjen. Osvježi stranicu.",
      );
    }

    const changedIndexes = [];

    productIds.forEach((id, index) => {
      if (id !== siblings[index].id) {
        changedIndexes.push(index);
      }
    });

    if (changedIndexes.length === 0) {
      return {success: true};
    }

    if (
      changedIndexes.length !== 2 ||
      changedIndexes[1] !== changedIndexes[0] + 1
    ) {
      throw new HttpsError(
          "failed-precondition",
          "Neispravan redoslijed. Osvježi popis proizvoda.",
      );
    }

    const [first, second] = changedIndexes;

    swapProductOrder(transaction, siblings[first], siblings[second]);

    return {success: true};
  });
});

const deleteProduct = onCall((request) => {
  const data = requireAdmin(request);
  const productId = validateProductId(data.productId);

  return runProductTransaction(async (transaction) => {
    const current = await getProduct(transaction, productId);

    if (Array.isArray(current.images) && current.images.length > 0) {
      throw new HttpsError(
          "failed-precondition",
          "Prije brisanja proizvoda potrebno je ukloniti fotografije.",
      );
    }

    transaction.delete(products.doc(productId));

    return {id: productId};
  });
});

module.exports = {
  createProduct,
  updateProduct,
  reorderProducts,
  deleteProduct,
};
