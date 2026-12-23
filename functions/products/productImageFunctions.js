const {randomUUID} = require("node:crypto");
const {onCall, HttpsError} = require("firebase-functions/v2/https");
const {onSchedule} = require("firebase-functions/v2/scheduler");
const {FieldValue, Timestamp} = require("firebase-admin/firestore");

const {requireAdmin} = require("../shared/requireAdmin");

const {
  validateProductId,
  retainImageColors,
} = require("./productHelpers");

const {
  products,
  getProduct,
  runProductTransaction,
} = require("./productRepository");

const {
  MAX_PRODUCT_IMAGES,
  getImagePath,
  validateImagePath,
  validateImageOrder,
  prepareImage,
} = require("./productImageHelpers");

const {
  cleanupJobs,
  saveImage,
  tryCleanupImageJob,
  abortImageUpload,
  getPendingCleanupJobs,
} = require("./productImageRepository");

const uploadProductImage = onCall({
  memory: "512MiB",
  timeoutSeconds: 120,
  concurrency: 2,
  maxInstances: 3,
}, async (request) => {
  const data = requireAdmin(request);
  const productId = validateProductId(data.productId);
  const buffer = await prepareImage(data.imageData);

  const path = getImagePath(productId, randomUUID());
  const cleanupRef = cleanupJobs.doc();

  await runProductTransaction(async (transaction) => {
    const product = await getProduct(transaction, productId);

    if (product.images.length >= MAX_PRODUCT_IMAGES) {
      throw new HttpsError(
          "resource-exhausted",
          `Dopušteno je najviše ${MAX_PRODUCT_IMAGES} fotografija.`,
      );
    }

    transaction.set(cleanupRef, {
      productId,
      path,
      status: "uploading",
      cleanupAfter: Timestamp.fromMillis(Date.now() + 30 * 60 * 1000),
      createdAt: FieldValue.serverTimestamp(),
    });
  });

  try {
    await saveImage(path, buffer);

    return await runProductTransaction(async (transaction) => {
      const upload = await transaction.get(cleanupRef);
      const product = await getProduct(transaction, productId);

      if (
        !upload.exists ||
        upload.data().status !== "uploading" ||
        upload.data().cleanupAfter.toMillis() <= Date.now()
      ) {
        throw new HttpsError(
            "failed-precondition",
            "Prijenos fotografije više nije aktivan.",
        );
      }

      if (product.images.length >= MAX_PRODUCT_IMAGES) {
        throw new HttpsError(
            "resource-exhausted",
            `Dopušteno je najviše ${MAX_PRODUCT_IMAGES} fotografija.`,
        );
      }

      const images = [...product.images, path];

      transaction.update(products.doc(productId), {
        images,
        updatedAt: FieldValue.serverTimestamp(),
      });

      transaction.delete(cleanupRef);

      return {images, active: product.active};
    });
  } catch (error) {
    await abortImageUpload(cleanupRef);
    throw error;
  }
});

const removeProductImage = onCall(async (request) => {
  const data = requireAdmin(request);
  const productId = validateProductId(data.productId);
  const imagePath = validateImagePath(productId, data.imagePath);
  const cleanupRef = cleanupJobs.doc();

  const result = await runProductTransaction(async (transaction) => {
    const product = await getProduct(transaction, productId);

    if (!product.images.includes(imagePath)) {
      throw new HttpsError("not-found", "Fotografija nije pronađena.");
    }

    const images = product.images.filter((path) => path !== imagePath);
    const active = images.length > 0 && product.active;

    const imageColors = retainImageColors(
        product.imageColors, images, product.colors,
    );

    transaction.update(products.doc(productId), {
      images,
      imageColors,
      active,
      updatedAt: FieldValue.serverTimestamp(),
    });

    transaction.set(cleanupRef, {
      productId,
      path: imagePath,
      status: "deleting",
      cleanupAfter: Timestamp.now(),
      createdAt: FieldValue.serverTimestamp(),
    });

    return {images, active};
  });

  await tryCleanupImageJob(cleanupRef);

  return result;
});

const reorderProductImages = onCall((request) => {
  const data = requireAdmin(request);
  const productId = validateProductId(data.productId);
  const images = validateImageOrder(productId, data.images);

  return runProductTransaction(async (transaction) => {
    const product = await getProduct(transaction, productId);

    if (
      images.length !== product.images.length ||
      images.some((path) => !product.images.includes(path))
    ) {
      throw new HttpsError(
          "failed-precondition",
          "Popis fotografija je promijenjen. Osvježi stranicu.",
      );
    }

    transaction.update(products.doc(productId), {
      images,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return {images, active: product.active};
  });
});

const cleanupProductImages = onSchedule({
  schedule: "0 3 * * *",
  timeZone: "Europe/Zagreb",
  timeoutSeconds: 300,
  maxInstances: 1,
}, async () => {
  const references = await getPendingCleanupJobs();

  for (const reference of references) {
    await tryCleanupImageJob(reference);
  }
});

module.exports = {
  uploadProductImage,
  removeProductImage,
  reorderProductImages,
  cleanupProductImages,
};
