const {HttpsError} = require("firebase-functions/v2/https");
const {validateId} = require("../categories/categoryHelpers");

const MAX_PRODUCTS_PER_CATEGORY = 500;
const MAX_PRICE_CENTS = 999999;
const MAX_COLORS = 20;

const validateProductId = (id) => {
  if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
    throw new HttpsError("invalid-argument", "Neispravan ID proizvoda.");
  }

  return id;
};

const normalizeName = (value) => {
  return value.normalize("NFC").trim().replace(/\s+/g, " ");
};

const getColorKey = (color) => {
  return normalizeName(color).toLocaleLowerCase("hr-HR");
};

const findColor = (colors, value) => {
  const key = getColorKey(value);

  return colors.find((color) => getColorKey(color) === key);
};

const validateName = (value) => {
  if (typeof value !== "string") {
    throw new HttpsError("invalid-argument", "Naziv proizvoda je obavezan.");
  }

  const name = normalizeName(value);

  if (name.length === 0 || name.length > 100) {
    throw new HttpsError(
        "invalid-argument",
        "Naziv mora sadržavati između 1 i 100 znakova.",
    );
  }

  return name;
};

const validateDescription = (value = "") => {
  if (typeof value !== "string" || value.trim().length > 2000) {
    throw new HttpsError(
        "invalid-argument",
        "Opis može sadržavati najviše 2000 znakova.",
    );
  }

  return value.trim();
};

const validatePrice = (value) => {
  if (!Number.isInteger(value) || value < 1 || value > MAX_PRICE_CENTS) {
    throw new HttpsError(
        "invalid-argument",
        "Cijena mora biti između 0,01 € i 9.999,99 €.",
    );
  }

  return value;
};

const validateColors = (value = []) => {
  if (!Array.isArray(value) || value.length > MAX_COLORS) {
    throw new HttpsError(
        "invalid-argument",
        `Dopušteno je najviše ${MAX_COLORS} boja.`,
    );
  }

  const colors = value.map((color) => {
    if (typeof color !== "string") {
      throw new HttpsError("invalid-argument", "Neispravan naziv boje.");
    }

    const normalized = normalizeName(color);

    if (normalized.length === 0 || normalized.length > 40) {
      throw new HttpsError(
          "invalid-argument",
          "Naziv boje mora sadržavati između 1 i 40 znakova.",
      );
    }

    return normalized;
  });

  const uniqueColors = new Set(colors.map(getColorKey));

  if (uniqueColors.size !== colors.length) {
    throw new HttpsError("invalid-argument", "Boje se ne smiju ponavljati.");
  }

  return colors;
};

const validateImageColors = (value = [], images, colors) => {
  if (!Array.isArray(value) || value.length > images.length) {
    throw new HttpsError(
        "invalid-argument",
        "Neispravne veze fotografija i boja.",
    );
  }

  const usedImages = new Set();

  return value.map((assignment) => {
    if (!assignment || typeof assignment !== "object" ||
        Array.isArray(assignment) ||
        typeof assignment.imagePath !== "string" ||
        typeof assignment.color !== "string") {
      throw new HttpsError(
          "invalid-argument",
          "Neispravna veza fotografije i boje.",
      );
    }

    const {imagePath} = assignment;

    if (!images.includes(imagePath)) {
      throw new HttpsError(
          "failed-precondition",
          "Fotografija nije pronađena u proizvodu.",
      );
    }

    if (usedImages.has(imagePath)) {
      throw new HttpsError(
          "invalid-argument",
          "Fotografija može imati samo jednu boju.",
      );
    }

    const color = findColor(colors, assignment.color);

    if (!color) {
      throw new HttpsError(
          "invalid-argument",
          "Odabrana boja ne postoji na proizvodu.",
      );
    }

    usedImages.add(imagePath);

    return {imagePath, color};
  });
};

const retainImageColors = (value, images, colors = []) => {
  if (!Array.isArray(value)) return [];

  return value.flatMap((assignment) => {
    if (!assignment || !images.includes(assignment.imagePath) ||
        typeof assignment.color !== "string") {
      return [];
    }

    const color = findColor(colors, assignment.color);

    return color ? [{imagePath: assignment.imagePath, color}] : [];
  });
};

const validateBoolean = (value, message) => {
  if (typeof value !== "boolean") {
    throw new HttpsError("invalid-argument", message);
  }

  return value;
};

const validateProduct = (data) => {
  return {
    name: validateName(data.name),
    description: validateDescription(data.description),
    categoryId: validateId(data.categoryId),
    priceCents: validatePrice(data.priceCents),
    colors: validateColors(data.colors),
    customizable: validateBoolean(
        data.customizable, "Neispravna postavka personalizacije.",
    ),
    available: validateBoolean(data.available, "Neispravna dostupnost."),
    active: validateBoolean(data.active, "Neispravna vidljivost."),
  };
};

module.exports = {
  MAX_PRODUCTS_PER_CATEGORY,
  validateProductId,
  validateProduct,
  validateImageColors,
  retainImageColors,
};
