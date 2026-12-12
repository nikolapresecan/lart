const fs = require('node:fs');
const readline = require('node:readline/promises');

const {
  cert,
  initializeApp,
} = require('firebase-admin/app');

const { getAuth } = require('firebase-admin/auth');

const PROJECT_ID = 'lart-0703';

async function main() {
  const email = process.argv[2]?.trim();
  const credentialsPath =
    process.env.GOOGLE_APPLICATION_CREDENTIALS;

  if (!email) {
    throw new Error('Navedi e-mail korisnika.');
  }

  if (process.env.FIREBASE_AUTH_EMULATOR_HOST) {
    throw new Error(
      'Skripta ne smije koristiti Authentication emulator.'
    );
  }

  if (!credentialsPath) {
    throw new Error(
      'Nisu postavljene administratorske vjerodajnice.'
    );
  }

  const serviceAccount = JSON.parse(
    fs.readFileSync(credentialsPath, 'utf8')
  );

  if (serviceAccount.project_id !== PROJECT_ID) {
    throw new Error(
      'Vjerodajnice nisu za Firebase projekt lart-0703.'
    );
  }

  initializeApp({
    credential: cert(serviceAccount),
    projectId: PROJECT_ID,
  });

  const adminAuth = getAuth();
  const user = await adminAuth.getUserByEmail(email);

  if (user.disabled) {
    throw new Error('Korisnički račun je onemogućen.');
  }

  if (!user.emailVerified) {
    throw new Error(
      'Prvo potvrdi e-mail adresu korisnika.'
    );
  }

  console.log(`Projekt: ${PROJECT_ID}`);
  console.log(`E-mail: ${user.email}`);
  console.log(`UID: ${user.uid}`);

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  let confirmation;

  try {
    confirmation = await rl.question(
      `Za potvrdu upiši ${PROJECT_ID}: `
    );
  } finally {
    rl.close();
  }

  if (confirmation !== PROJECT_ID) {
    throw new Error('Dodjela je otkazana.');
  }

  await adminAuth.setCustomUserClaims(user.uid, {
    ...(user.customClaims || {}),
    admin: true,
  });

  console.log(
    'Administratorska uloga uspješno dodijeljena.'
  );
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});