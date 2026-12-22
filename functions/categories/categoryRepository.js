const {getFirestore, FieldValue} = require("firebase-admin/firestore");

const db = getFirestore();
const categories = db.collection("categories");
const mutationRef = db.collection("_internal").doc("catalogMutations");

const applyOrder = (transaction, items) => {
  items.forEach((item, index) => {
    if (item.sortOrder !== index) {
      transaction.update(categories.doc(item.id), {
        sortOrder: index,
        updatedAt: FieldValue.serverTimestamp(),
      });
    }
  });
};

const hasProducts = async (transaction, categoryId) => {
  const products = db.collection("products");
  const query = products.where("categoryId", "==", categoryId).limit(1);
  const snapshot = await transaction.get(query);

  return !snapshot.empty;
};

const runCategoryTransaction = (operation) => {
  return db.runTransaction(async (transaction) => {
    await transaction.get(mutationRef);

    const snapshot = await transaction.get(categories);
    const items = snapshot.docs.map((doc) => ({...doc.data(), id: doc.id}));

    const result = await operation(transaction, items);

    transaction.set(mutationRef, {
      updatedAt: FieldValue.serverTimestamp(),
    }, {merge: true});

    return result;
  });
};

module.exports = {
  categories,
  applyOrder,
  hasProducts,
  runCategoryTransaction,
};
