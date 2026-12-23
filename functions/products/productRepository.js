const {getFirestore, FieldValue} = require("firebase-admin/firestore");
const {HttpsError} = require("firebase-functions/v2/https");

const db = getFirestore();

const products = db.collection("products");
const categories = db.collection("categories");
const mutationRef = db.collection("_internal").doc("catalogMutations");

const getProduct = async (transaction, productId) => {
  const snapshot = await transaction.get(products.doc(productId));

  if (!snapshot.exists) {
    throw new HttpsError("not-found", "Proizvod nije pronađen.");
  }

  return {
    ...snapshot.data(),
    id: snapshot.id,
  };
};

const ensureCategoryExists = async (transaction, categoryId) => {
  const snapshot = await transaction.get(categories.doc(categoryId));

  if (!snapshot.exists) {
    throw new HttpsError("not-found", "Kategorija nije pronađena.");
  }

  return {
    ...snapshot.data(),
    id: snapshot.id,
  };
};

const getProductsInCategory = async (transaction, categoryId) => {
  const query = products.where("categoryId", "==", categoryId);
  const snapshot = await transaction.get(query);

  return snapshot.docs
      .map((doc) => ({...doc.data(), id: doc.id}))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
};

const getNextProductOrder = (items) => {
  if (items.length === 0) return 0;

  return items[items.length - 1].sortOrder + 1;
};

const swapProductOrder = (transaction, first, second) => {
  transaction.update(products.doc(first.id), {
    sortOrder: second.sortOrder,
    updatedAt: FieldValue.serverTimestamp(),
  });

  transaction.update(products.doc(second.id), {
    sortOrder: first.sortOrder,
    updatedAt: FieldValue.serverTimestamp(),
  });
};

const runProductTransaction = (operation) => {
  return db.runTransaction(async (transaction) => {
    await transaction.get(mutationRef);

    const result = await operation(transaction);

    transaction.set(mutationRef, {
      updatedAt: FieldValue.serverTimestamp(),
    }, {merge: true});

    return result;
  });
};

module.exports = {
  products,
  getProduct,
  ensureCategoryExists,
  getProductsInCategory,
  getNextProductOrder,
  swapProductOrder,
  runProductTransaction,
};
