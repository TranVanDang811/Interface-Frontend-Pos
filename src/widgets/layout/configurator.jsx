import React from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import {
  LanguageIcon,
  MoonIcon,
  SunIcon,
  CheckIcon,
  SparklesIcon,
} from "@heroicons/react/24/solid";
import {
  useMaterialTailwindController,
  setOpenConfigurator,
  setSidenavColor,
  setSidenavType,
  setLanguage,
  setDarkMode,
} from "@/context";
import { getTranslation } from "@/utils/translations";

export function Configurator() {
  const [controller, dispatch] = useMaterialTailwindController();
  const {
    openConfigurator,
    sidenavColor,
    sidenavType,
    language = "vi",
    darkMode = true,
  } = controller;

  const t = (key) => getTranslation(language, key);

  const colorMap = {
    blue: "bg-gradient-to-tr from-brand-600 to-accent-500",
    green: "bg-gradient-to-tr from-emerald-500 to-teal-600",
    orange: "bg-gradient-to-tr from-amber-500 to-orange-600",
    red: "bg-gradient-to-tr from-rose-500 to-red-600",
    pink: "bg-gradient-to-tr from-pink-500 to-fuchsia-600",
    dark: "bg-gradient-to-tr from-stone-600 to-stone-800",
  };

  return (
    <>
      {/* Backdrop overlay */}
      {openConfigurator && (
        <div
          className="fixed inset-0 z-[999] bg-black/65 backdrop-blur-sm transition-opacity duration-300"
          onClick={() => setOpenConfigurator(dispatch, false)}
        />
      )}

      {/* Slide-out Drawer (Warm Espresso Theme) */}
      <aside
        className={`fixed top-0 right-0 z-[1000] h-screen w-96 max-w-[90vw] border-l border-border bg-surface text-content-primary shadow-2xl transition-transform duration-300 flex flex-col select-none ${
          openConfigurator ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border flex-shrink-0 bg-surface">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-500 flex items-center justify-center text-white shadow-pos-action">
              <SparklesIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-content-heading tracking-wide">
                {t("configuratorTitle")}
              </h2>
              <p className="text-[11px] text-content-muted">
                {t("configuratorSubtitle")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpenConfigurator(dispatch, false)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-content-muted hover:text-content-primary hover:bg-surface-elevated transition-colors"
            title={t("closeBtn")}
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* BODY CONTENT */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* 1. LANGUAGE */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <LanguageIcon className="w-4 h-4 text-brand-600 dark:text-accent-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-content-secondary">
                {t("languageSectionTitle")}
              </h3>
            </div>
            <p className="text-[11px] text-content-muted mb-3">
              {t("languageSectionDesc")}
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setLanguage(dispatch, "vi")}
                className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all duration-150 ${
                  language === "vi"
                    ? "bg-brand-50 dark:bg-accent-500/15 border-brand-500 dark:border-accent-400 text-content-heading shadow-xs"
                    : "bg-surface-elevated/60 border-border text-content-secondary hover:border-border-strong"
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-brand-600 dark:text-accent-300">
                    VI
                  </span>
                  {language === "vi" && (
                    <span className="w-4 h-4 rounded-full bg-brand-600 dark:bg-accent-500 text-white flex items-center justify-center">
                      <CheckIcon className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <div className="text-xs font-bold">{t("langVi")}</div>
                <div className="text-[10px] text-content-muted">
                  {t("langViSubtitle")}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setLanguage(dispatch, "en")}
                className={`flex flex-col items-start p-3 rounded-xl border text-left transition-all duration-150 ${
                  language === "en"
                    ? "bg-brand-50 dark:bg-accent-500/15 border-brand-500 dark:border-accent-400 text-content-heading shadow-xs"
                    : "bg-surface-elevated/60 border-border text-content-secondary hover:border-border-strong"
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-brand-600 dark:text-accent-300">
                    EN
                  </span>
                  {language === "en" && (
                    <span className="w-4 h-4 rounded-full bg-brand-600 dark:bg-accent-500 text-white flex items-center justify-center">
                      <CheckIcon className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <div className="text-xs font-bold">{t("langEn")}</div>
                <div className="text-[10px] text-content-muted">
                  {t("langEnSubtitle")}
                </div>
              </button>
            </div>
          </div>

          {/* 2. THEME MODE */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MoonIcon className="w-4 h-4 text-brand-600 dark:text-accent-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-content-secondary">
                {t("themeSectionTitle")}
              </h3>
            </div>
            <p className="text-[11px] text-content-muted mb-3">
              {t("themeSectionDesc")}
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setDarkMode(dispatch, true);
                  setSidenavType(dispatch, "dark");
                }}
                className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all duration-150 ${
                  darkMode
                    ? "bg-brand-50 dark:bg-accent-500/15 border-brand-500 dark:border-accent-400 text-content-heading shadow-xs"
                    : "bg-surface-elevated/60 border-border text-content-secondary hover:border-border-strong"
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-[#2B231E] border border-border flex items-center justify-center text-accent-300 flex-shrink-0">
                  <MoonIcon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold">{t("darkTheme")}</div>
                  <div className="text-[10px] text-content-muted truncate">
                    {t("darkThemeDesc")}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDarkMode(dispatch, false);
                  setSidenavType(dispatch, "white");
                }}
                className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all duration-150 ${
                  !darkMode
                    ? "bg-brand-50 dark:bg-accent-500/15 border-brand-500 dark:border-accent-400 text-content-heading shadow-xs"
                    : "bg-surface-elevated/60 border-border text-content-secondary hover:border-border-strong"
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-500 flex-shrink-0">
                  <SunIcon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold">{t("lightTheme")}</div>
                  <div className="text-[10px] text-content-muted truncate">
                    {t("lightThemeDesc")}
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* 3. SIDENAV TYPE */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-content-secondary mb-1">
              {t("sidenavTypesTitle")}
            </h3>
            <p className="text-[11px] text-content-muted mb-3">
              {t("sidenavTypesDesc")}
            </p>

            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "dark", label: t("sidenavDark") },
                { key: "white", label: t("sidenavWhite") },
                { key: "transparent", label: t("sidenavTransparent") },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSidenavType(dispatch, item.key)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all text-center ${
                    sidenavType === item.key
                      ? "bg-brand-600 text-white border-brand-600 shadow-xs"
                      : "bg-surface-elevated/60 border-border text-content-secondary hover:border-border-strong"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. ACCENT */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-content-secondary mb-2.5">
              {t("sidenavColorsTitle")}
            </h3>
            <div className="flex items-center gap-3">
              {Object.keys(colorMap).map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSidenavColor(dispatch, color)}
                  className={`w-7 h-7 rounded-full transition-all duration-150 flex items-center justify-center shadow-sm ${
                    colorMap[color]
                  } ${
                    sidenavColor === color
                      ? "scale-115 ring-2 ring-brand-500 dark:ring-accent-400 ring-offset-2 ring-offset-surface"
                      : "hover:scale-110 opacity-80 hover:opacity-100"
                  }`}
                >
                  {sidenavColor === color && (
                    <CheckIcon className="w-3.5 h-3.5 text-white stroke-[3]" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-4 border-t border-border text-center space-y-1 flex-shrink-0 bg-surface-elevated/40">
          <div className="text-xs font-semibold text-content-secondary">
            {t("thankYou")}
          </div>
          <div className="text-[10px] text-content-muted">{t("version")}</div>
        </div>
      </aside>
    </>
  );
}

Configurator.displayName = "/src/widgets/layout/configurator.jsx";

export default Configurator;
