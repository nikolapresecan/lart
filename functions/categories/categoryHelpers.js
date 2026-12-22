const {HttpsError} = require("firebase-functions/v2/https");

const MAX_CATEGORIES = 200;

const validateId = (id) => {
  if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
    throw new HttpsError("invalid-argument", "Neispravan ID kategorije.");
  }

  return id;
};

const validateParentId = (parentId) => {
  return parentId === null ? null : validateId(parentId);
};

const normalizeName = (value) => {
  return value.normalize("NFC").trim().replace(/\s+/g, " ");
};

const validateCategory = (data) => {
  if (typeof data.name !== "string") {
    throw new HttpsError("invalid-argument", "Naziv je obavezan.");
  }

  const name = normalizeName(data.name);

  if (name.length === 0 || name.length > 100) {
    throw new HttpsError(
        "invalid-argument",
        "Naziv mora sadržavati između 1 i 100 znakova.",
    );
  }

  const description = data.description === undefined ? "" : data.description;

  if (typeof description !== "string" || description.trim().length > 500) {
    throw new HttpsError(
        "invalid-argument",
        "Opis može sadržavati najviše 500 znakova.",
    );
  }

  if (typeof data.active !== "boolean") {
    throw new HttpsError("invalid-argument", "Neispravna vidljivost.");
  }

  return {
    name,
    description: description.trim(),
    parentId: validateParentId(data.parentId),
    active: data.active,
  };
};

const getCategory = (items, categoryId) => {
  const category = items.find((item) => item.id === categoryId);

  if (!category) {
    throw new HttpsError("not-found", "Kategorija nije pronađena.");
  }

  return category;
};

const getSiblings = (items, parentId, excludeId = null) => {
  return items
      .filter((item) => item.parentId === parentId && item.id !== excludeId)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
};

const validateParent = (items, parentId, categoryId = null) => {
  if (parentId === null) return;

  if (parentId === categoryId) {
    throw new HttpsError(
        "invalid-argument",
        "Kategorija ne može biti sama sebi nadređena.",
    );
  }

  const parent = getCategory(items, parentId);

  if (parent.parentId !== null) {
    throw new HttpsError(
        "failed-precondition",
        "Dopuštene su najviše dvije razine kategorija.",
    );
  }

  if (categoryId && items.some((item) => item.parentId === categoryId)) {
    throw new HttpsError(
        "failed-precondition",
        "Kategorija koja ima potkategorije ne može postati potkategorija.",
    );
  }
};

const validateUniqueName = (siblings, name) => {
  const normalizedName = normalizeName(name).toLocaleLowerCase("hr-HR");

  const exists = siblings.some((item) => {
    const siblingName = normalizeName(item.name).toLocaleLowerCase("hr-HR");
    return siblingName === normalizedName;
  });

  if (exists) {
    throw new HttpsError(
        "already-exists",
        "Kategorija s tim nazivom već postoji na ovoj razini.",
    );
  }
};

const generateSlug = (name) => {
  return name.toLocaleLowerCase("hr-HR")
      .replace(/đ/g, "dj")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "kategorija";
};

const generateUniqueSlug = (name, siblings) => {
  const base = generateSlug(name);
  const existingSlugs = new Set(siblings.map((item) => item.slug));

  let slug = base;
  let suffix = 2;

  while (existingSlugs.has(slug)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  return slug;
};

module.exports = {
  MAX_CATEGORIES,
  validateId,
  validateParentId,
  validateCategory,
  getCategory,
  getSiblings,
  validateParent,
  validateUniqueName,
  generateUniqueSlug,
};
