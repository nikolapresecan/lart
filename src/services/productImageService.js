import { httpsCallable } from 'firebase/functions';
import { getBlob, ref } from 'firebase/storage';

import { functions, storage } from '../firebase/firebase';
import { getProductErrorMessage } from './productService';
import { MAX_PRODUCT_IMAGE_BYTES, ProductImagePreparationError } from '../utils/productImageUtils';

const uploadProductImageCallable = httpsCallable(functions, 'uploadProductImage', { timeout: 150000 });
const removeProductImageCallable = httpsCallable(functions, 'removeProductImage');
const reorderProductImagesCallable = httpsCallable(functions, 'reorderProductImages');

export async function uploadProductImage(productId, imageData) {
  const result = await uploadProductImageCallable({ productId, imageData });
  return result.data;
}

export async function removeProductImage(productId, imagePath) {
  const result = await removeProductImageCallable({ productId, imagePath });
  return result.data;
}

export async function reorderProductImages(productId, images) {
  const result = await reorderProductImagesCallable({ productId, images });
  return result.data;
}

export async function getProductImageBlob(path) {
  return getBlob(ref(storage, path), MAX_PRODUCT_IMAGE_BYTES);
}

export function getProductImageErrorMessage(error, t, fallbackKey) {
  if (error instanceof ProductImagePreparationError) {
    return t(error.message);
  }

  return getProductErrorMessage(error, t(fallbackKey));
}