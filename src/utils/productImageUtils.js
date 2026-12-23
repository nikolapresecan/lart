export const MAX_PRODUCT_IMAGES = 20;
export const MAX_IMAGE_DIMENSION = 1600;
export const MAX_PRODUCT_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_SOURCE_IMAGE_BYTES = 30 * 1024 * 1024;

const allowedTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export class ProductImagePreparationError extends Error {
  constructor(key) {
    super(key);
    this.name = 'ProductImagePreparationError';
  }
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = () => reject(new ProductImagePreparationError('products.images.errors.processing'));

    image.src = url;
  });
}

function canvasToWebp(canvas, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob || blob.type !== 'image/webp') {
        reject(new ProductImagePreparationError('products.images.errors.processing'));
        return;
      }

      resolve(blob);
    }, 'image/webp', quality);
  });
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new ProductImagePreparationError('products.images.errors.processing'));
        return;
      }

      resolve(reader.result.split(',')[1]);
    };

    reader.onerror = () => reject(new ProductImagePreparationError('products.images.errors.processing'));

    reader.readAsDataURL(blob);
  });
}

export async function prepareProductImage(file) {
  const validType = allowedTypes.has(file.type) || (!file.type && /\.(jpe?g|png|webp)$/i.test(file.name));

  if (!validType) {
    throw new ProductImagePreparationError('products.images.errors.invalidFormat');
  }

  if (file.size === 0 || file.size > MAX_SOURCE_IMAGE_BYTES) {
    throw new ProductImagePreparationError('products.images.errors.sourceTooLarge');
  }

  const url = URL.createObjectURL(file);

  try {
    const image = await loadImage(url);
    const width = image.naturalWidth;
    const height = image.naturalHeight;

    if (!width || !height || width * height > 50000000) {
      throw new ProductImagePreparationError('products.images.errors.dimensions');
    }

    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(width, height));

    const canvas = document.createElement('canvas');

    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));

    const context = canvas.getContext('2d');

    if (!context) {
      throw new ProductImagePreparationError('products.images.errors.processing');
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.9, 0.82, 0.72]) {
      const blob = await canvasToWebp(canvas, quality);

      if (blob.size <= MAX_PRODUCT_IMAGE_BYTES) {
        return await blobToBase64(blob);
      }
    }

    throw new ProductImagePreparationError('products.images.errors.imageTooLarge');
  } finally {
    URL.revokeObjectURL(url);
  }
}