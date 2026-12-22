const {initializeApp} = require("firebase-admin/app");
const {setGlobalOptions} = require("firebase-functions/v2");

initializeApp();

setGlobalOptions({
  region: "europe-west3",
  maxInstances: 10,
  minInstances: 0,
});

const categoryFunctions = require("./categories/categoryFunctions");

exports.createCategory = categoryFunctions.createCategory;
exports.updateCategory = categoryFunctions.updateCategory;
exports.reorderCategories = categoryFunctions.reorderCategories;
exports.deleteCategory = categoryFunctions.deleteCategory;
