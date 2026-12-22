const {HttpsError} = require("firebase-functions/v2/https");

const requireAdmin = (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Potrebna je prijava.");
  }

  if (
    request.auth.token.admin !== true ||
    request.auth.token.email_verified !== true
  ) {
    throw new HttpsError("permission-denied", "Pristup nije dopušten.");
  }

  if (!request.data || typeof request.data !== "object" ||
      Array.isArray(request.data)) {
    throw new HttpsError("invalid-argument", "Neispravni podaci.");
  }

  return request.data;
};

module.exports = {requireAdmin};
