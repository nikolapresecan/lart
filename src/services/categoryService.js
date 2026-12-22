import { collection, getDocs } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';

import { db, functions } from '../firebase/firebase';

const createCategoryCallable = httpsCallable(functions, 'createCategory');
const updateCategoryCallable = httpsCallable(functions, 'updateCategory');
const reorderCategoriesCallable = httpsCallable(functions, 'reorderCategories');
const deleteCategoryCallable = httpsCallable(functions, 'deleteCategory');

const expectedErrorCodes = new Set([
  'functions/invalid-argument',
  'functions/already-exists',
  'functions/not-found',
  'functions/failed-precondition',
  'functions/resource-exhausted',
]);

export function getCategoryErrorMessage(error, fallback) {
  return expectedErrorCodes.has(error?.code) && error.message ? error.message : fallback;
}

export async function getCategories() {
  const snapshot = await getDocs(collection(db, 'categories'));

  return snapshot.docs
    .map((doc) => ({ ...doc.data(), id: doc.id }))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'hr'));
}

export async function createCategory(category) {
  const result = await createCategoryCallable(category);
  return result.data;
}

export async function updateCategory(categoryId, category) {
  const result = await updateCategoryCallable({ ...category, categoryId });
  return result.data;
}

export async function reorderCategories(parentId, categoryIds) {
  const result = await reorderCategoriesCallable({ parentId, categoryIds });
  return result.data;
}

export async function deleteCategory(categoryId) {
  const result = await deleteCategoryCallable({ categoryId });
  return result.data;
}