const {HttpsError} = require("firebase-functions/v2/https");
const sharp = require("sharp");

const MAX_PRODUCT_IMAGES = 20;
const MAX_IMAGE_DIMENSION = 1600;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_BASE64_LENGTH = Math.ceil(MAX_IMAGE_BYTES / 3) * 4;

const getImagePath = (productId, imageId) => {
  return `products/${productId}/${imageId}.webp`;
};

const validateImagePath = (productId, value) => {
  const prefix = `products/${productId}/`;

  if (typeof value !== "string" || !value.startsWith(prefix)) {
    throw new HttpsError("invalid-argument", "Neispravna putanja slike.");
  }

  const fileName = value.slice(prefix.length);

  if (!/^[a-f0-9-]{36}\.webp$/.test(fileName)) {
    throw new HttpsError("invalid-argument", "Neispravan naziv slike.");
  }

  return value;
};

const validateImageOrder = (productId, value) => {
  if (!Array.isArray(value) || value.length > MAX_PRODUCT_IMAGES) {
    throw new HttpsError("invalid-argument", "Neispravan redoslijed slika.");
  }

  const images = value.map((path) => validateImagePath(productId, path));

  if (new Set(images).size !== images.length) {
    throw new HttpsError("invalid-argument", "Fotografije se ponavljaju.");
  }

  return images;
};

const prepareImage = async (value) => {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.length > MAX_BASE64_LENGTH
  ) {
    throw new HttpsError(
        "invalid-argument",
        "Fotografija je neispravna ili prevelika.",
    );
  }

  const buffer = Buffer.from(value, "base64");

  if (
    buffer.length === 0 ||
    buffer.length > MAX_IMAGE_BYTES ||
    buffer.toString("base64") !== value ||
    buffer.subarray(0, 4).toString() !== "RIFF" ||
    buffer.subarray(8, 12).toString() !== "WEBP"
  ) {
    throw new HttpsError("invalid-argument", "Neispravna WebP fotografija.");
  }

  let output;

  try {
    const image = sharp(buffer, {
      limitInputPixels: MAX_IMAGE_DIMENSION * MAX_IMAGE_DIMENSION,
      failOn: "warning",
    });

    const metadata = await image.metadata();

    if (
      metadata.format !== "webp" ||
      !metadata.width ||
      !metadata.height ||
      metadata.width > MAX_IMAGE_DIMENSION ||
      metadata.height > MAX_IMAGE_DIMENSION ||
      (metadata.pages || 1) > 1
    ) {
      throw new HttpsError(
          "invalid-argument",
          "Neispravan format ili dimenzije fotografije.",
      );
    }

    output = await image.webp({quality: 86}).toBuffer();
  } catch (error) {
    if (error instanceof HttpsError) throw error;

    throw new HttpsError(
        "invalid-argument",
        "Fotografiju nije moguće obraditi.",
    );
  }

  if (output.length > MAX_IMAGE_BYTES) {
    throw new HttpsError(
        "invalid-argument",
        "Obrađena fotografija je prevelika.",
    );
  }

  return output;
};

module.exports = {
  MAX_PRODUCT_IMAGES,
  getImagePath,
  validateImagePath,
  validateImageOrder,
  prepareImage,
};
