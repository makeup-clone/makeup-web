import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
const savedLang = localStorage.getItem("lang");

const initialLang = savedLang === "uk" || savedLang === "en" ? savedLang : "uk";

i18n.use(initReactI18next).init({
    resources: {
    },
    lng: initialLang,
    fallbackLng: "uk",
    ns: [],
    defaultNS: "common",
    interpolation: {
        escapeValue: false,
    },
});

export default i18n;