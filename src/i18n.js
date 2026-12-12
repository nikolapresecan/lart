import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import common from './locales/hr/common.json';
import home from './locales/hr/home.json';
import products from './locales/hr/products.json';
import order from './locales/hr/order.json';
import about from './locales/hr/about.json';
import contact from './locales/hr/contact.json';

import admin from './locales/hr/admin.json';

i18n.use(initReactI18next).init({
  lng: 'hr',
  fallbackLng: 'hr',
  defaultNS: 'common',
  resources: {
    hr: {
      common,
      home,
      products,
      order,
      about,
      contact,
      admin,
    },
  },
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;