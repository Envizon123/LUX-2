import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import fr from "./locales/fr.json";
import de from "./locales/de.json";
import lb from "./locales/lb.json";

const resources = {
  en: { translation: en },
  fr: { translation: fr },
  de: { translation: de },
  lb: { translation: lb },
};

const persistedLanguage = (() => {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("luxe-clinic-store-v1");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const candidate = parsed?.state?.language ?? parsed?.language;
    return ["en", "fr", "de", "lb"].includes(candidate) ? candidate : null;
  } catch {
    return null;
  }
})();

const browserLanguage = typeof window !== "undefined"
  ? window.navigator.language.split("-")[0]
  : "en";

const language = persistedLanguage ?? (["en", "fr", "de", "lb"].includes(browserLanguage) ? browserLanguage : "en");

void i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: language,
    fallbackLng: "en",
    supportedLngs: ["en", "fr", "de"],
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

export default i18n;
