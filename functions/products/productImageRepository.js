const {getFirestore, Timestamp} = require("firebase-admin/firestore");
const {getStorage} = require("firebase-admin/storage");
const logger = require("firebase-functions/logger");

const {products} = require("./productRepository");
const {validateImagePath} = require("./productImageHelpers");

const db = getFirestore();
const bucket = getStorage().bucket("lart-0703.firebasestorage.app");
const cleanupJobs = db.collection("_productImageCleanup");

const saveImage = async (path, buffer) => {
  await bucket.file(path).save(buffer, {
    resumable: false,
    metadata: {
      contentType: "image/webp",
      cacheControl: "private, max-age=300",
    },
    preconditionOpts: {
      ifGenerationMatch: 0,
    },
  });
};

const cleanupImageJob = async (reference) => {
  const job = await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(reference);

    if (!snapshot.exists) return null;

    const current = snapshot.data();

    if (current.cleanupAfter.toMillis() > Date.now()) return null;

    validateImagePath(current.productId, current.path);

    const product = await transaction.get(products.doc(current.productId));

    if (product.exists && product.data().images.includes(current.path)) {
      transaction.delete(reference);
      return null;
    }

    transaction.update(reference, {
      status: "deleting",
    });

    return current;
  });

  if (!job) return;

  await bucket.file(job.path).delete({ignoreNotFound: true});

  await reference.delete();
};

const tryCleanupImageJob = async (reference) => {
  try {
    await cleanupImageJob(reference);
  } catch (error) {
    logger.error("Čišćenje fotografije nije uspjelo.", {
      jobId: reference.id,
      error,
    });
  }
};

const abortImageUpload = async (reference) => {
  try {
    await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(reference);

      if (!snapshot.exists) return;

      if (snapshot.data().status === "uploading") {
        transaction.update(reference, {
          cleanupAfter: Timestamp.now(),
        });
      }
    });

    await tryCleanupImageJob(reference);
  } catch (error) {
    logger.error("Čišćenje neuspjelog prijenosa nije uspjelo.", {
      jobId: reference.id,
      error,
    });
  }
};

const getPendingCleanupJobs = async () => {
  const snapshot = await cleanupJobs
      .where("cleanupAfter", "<=", Timestamp.now())
      .limit(100)
      .get();

  return snapshot.docs.map((doc) => doc.ref);
};

module.exports = {
  cleanupJobs,
  saveImage,
  tryCleanupImageJob,
  abortImageUpload,
  getPendingCleanupJobs,
};
