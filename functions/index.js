const {initializeApp} = require("firebase-admin/app");
const {setGlobalOptions} = require("firebase-functions/v2");

initializeApp();

setGlobalOptions({
  region: "europe-west3",
  maxInstances: 10,
  minInstances: 0,
});

const categoryFunctions = require("./categories/categoryFunctions");
const productFunctions = require("./products/productFunctions");
const productImageFunctions = require("./products/productImageFunctions");

exports.createCategory = categoryFunctions.createCategory;
exports.updateCategory = categoryFunctions.updateCategory;
exports.reorderCategories = categoryFunctions.reorderCategories;
exports.deleteCategory = categoryFunctions.deleteCategory;

exports.createProduct = productFunctions.createProduct;
exports.updateProduct = productFunctions.updateProduct;
exports.reorderProducts = productFunctions.reorderProducts;
exports.deleteProduct = productFunctions.deleteProduct;

exports.uploadProductImage = productImageFunctions.uploadProductImage;
exports.removeProductImage = productImageFunctions.removeProductImage;
exports.reorderProductImages = productImageFunctions.reorderProductImages;
exports.cleanupProductImages = productImageFunctions.cleanupProductImages;
