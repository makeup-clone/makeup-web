import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import ukCommon from "./locales/uk/common.json";
import ukAuth from "./locales/uk/auth.json";
import ukAdmin from "./locales/uk/admin.json";
import ukValidation from "./locales/uk/validation.json";

import enCommon from "./locales/en/common.json";
import enAuth from "./locales/en/auth.json";
import enAdmin from "./locales/en/admin.json";
import enValidation from "./locales/en/validation.json";

const savedLang = localStorage.getItem("lang");

const initialLang = savedLang === "uk" || savedLang === "en" ? savedLang : "uk";

i18n.use(initReactI18next).init({
    resources: {
        uk: { admin: ukAdmin, auth: ukAuth, common: ukCommon, validation: ukValidation  },
        en: { admin: enAdmin, auth: enAuth, common: enCommon, validation: enValidation },
    },
    lng: initialLang,
    fallbackLng: "uk",
    ns: ["admin", "auth", "common", "validation"],
    defaultNS: "common",
    interpolation: {
        escapeValue: false,
    },
});

export default i18n;