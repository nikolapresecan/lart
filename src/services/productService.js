import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';

import { db, functions } from '../firebase/firebase';

const createProductCallable = httpsCallable(functions, 'createProduct');
const updateProductCallable = httpsCallable(functions, 'updateProduct');
const reorderProductsCallable = httpsCallable(functions, 'reorderProducts');
const deleteProductCallable = httpsCallable(functions, 'deleteProduct');

const expectedErrorCodes = new Set([
  'functions/invalid-argument',
  'functions/already-exists',
  'functions/not-found',
  'functions/failed-precondition',
  'functions/resource-exhausted',
]);

export function getProductErrorMessage(error, fallback) {
  return expectedErrorCodes.has(error?.code) && error.message ? error.message : fallback;
}

export async function getProducts(categoryId) {
  const productQuery = query(collection(db, 'products'), where('categoryId', '==', categoryId));
  const snapshot = await getDocs(productQuery);

  return snapshot.docs
    .map((doc) => ({ ...doc.data(), id: doc.id }))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
}

export async function getProduct(productId) {
  const snapshot = await getDoc(doc(db, 'products', productId));

  return snapshot.exists() ? { ...snapshot.data(), id: snapshot.id } : null;
}

export async function createProduct(product) {
  const result = await createProductCallable(product);
  return result.data;
}

export async function updateProduct(productId, product) {
  const result = await updateProductCallable({ ...product, productId });
  return result.data;
}

export async function reorderProducts(categoryId, productIds) {
  const result = await reorderProductsCallable({ categoryId, productIds });
  return result.data;
}

export async function deleteProduct(productId) {
  const result = await deleteProductCallable({ productId });
  return result.data;
}