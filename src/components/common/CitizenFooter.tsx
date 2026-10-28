import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  MapPin,
  Check,
  Globe,
  ChevronDown,
  PhoneCall,
  Building2,
} from 'lucide-react';
import { useLanguage, LANGUAGE_OPTIONS } from '../../context/LanguageContext';

export interface CitizenFooterProps {
  showSubscription?: boolean;
}

export const CitizenFooter: React.FC<CitizenFooterProps> = ({ showSubscription }) => {
  const location = useLocation();
  const isHomePage =
    showSubscription !== undefined
      ? showSubscription
      : (location.pathname === '/' || location.pathname === '/home');

  const { language, setLanguage, t } = useLanguage();
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [langToast, setLangToast] = useState<string | null>(null);

  const handleLanguageCycle = (e: React.MouseEvent) => {
    e.preventDefault();
    const currentIndex = LANGUAGE_OPTIONS.findIndex((opt) => opt.id === language);
    const nextIndex = (currentIndex + 1) % LANGUAGE_OPTIONS.length;
    const nextLang = LANGUAGE_OPTIONS[nextIndex];
    setLanguage(nextLang.id);
    setLangToast(nextLang.nativeName);
    setTimeout(() => setLangToast(null), 2400);
  };

  const activeLangOption = LANGUAGE_OPTIONS.find((opt) => opt.id === language) || LANGUAGE_OPTIONS[0];

  return (
    <footer className="w-full bg-white mt-6 sm:mt-8 overflow-hidden">
      {/* Top Wave Graphic Separator */}
      <div className="w-full leading-none overflow-hidden -mb-px">
        <svg
          viewBox="0 0 1440 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-5 sm:h-8 text-white fill-current block -mb-0.5"
          preserveAspectRatio="none"
        >
          <path d="M0,18 C280,36 440,6 720,20 C1000,34 1160,8 1440,18 L1440,48 L0,48 Z" />
        </svg>
      </div>

      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${isHomePage ? 'pt-5 sm:pt-6 pb-6 sm:pb-8' : 'pt-4 sm:pt-5 pb-5 sm:pb-6'}`}>
        {isHomePage && (
          <>
            {/* Bihar State 24x7 Water Emergency Helpline Ribbon */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-sky-50 via-blue-50 to-emerald-50 border border-sky-200/80 shadow-2xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <PhoneCall className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                    {t('footer.emergencyTitle')}
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {t('footer.tollFreeActive')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {t('footer.emergencyDesc')}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <a
                href="tel:18003456789"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-sky-300 text-sky-800 font-bold hover:bg-sky-50 transition-colors shadow-2xs"
              >
                <PhoneCall className="w-3.5 h-3.5 text-sky-600" />
                <span>{t('footer.tollFree')}</span>
              </a>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold shadow-2xs">
                <Building2 className="w-3.5 h-3.5 text-slate-500" />
                <span>{t('footer.muzaffarpur')}</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold shadow-2xs">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                <span>{t('footer.patna')}</span>
              </div>
            </div>
          </div>
            </div>
          </>
        )}
      </div>

      {/* Bottom Dark Copyright & Legal Bar */}
      <div className="w-full bg-slate-950 text-slate-400 text-xs pt-4 pb-28 md:pb-5 px-4 sm:px-6 lg:px-8 border-t border-slate-900 relative z-30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 sm:gap-2 text-center md:text-left text-[11px] sm:text-xs">
            <span>{t('footer.copyright')}</span>
            <span className="hidden sm:inline text-slate-700">|</span>
            <span className="text-slate-500 font-medium">
              {t('footer.tagline')}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-3.5 sm:gap-x-6 gap-y-2 text-slate-400 text-[11px] sm:text-xs">
            <NavLink to="/help" className="hover:text-white transition-colors">
              {t('footer.privacy')}
            </NavLink>
            <span className="text-slate-800">|</span>
            <NavLink to="/help" className="hover:text-white transition-colors">
              {t('footer.terms')}
            </NavLink>
            <span className="text-slate-800">|</span>
            <NavLink to="/help" className="hover:text-white transition-colors">
              {t('footer.accessibility')}
            </NavLink>
            <span className="text-slate-800">|</span>
            <NavLink to="/services" className="hover:text-white transition-colors">
              {t('footer.sitemap')}
            </NavLink>

            {/* Language Switcher Selector */}
            <div className="relative inline-flex items-center">
              {langToast && (
                <div
                  role="status"
                  aria-live="polite"
                  className="absolute right-0 bottom-full mb-2.5 px-3 py-1.5 rounded-xl bg-sky-600 text-white font-bold text-xs shadow-xl shadow-sky-950/50 pointer-events-none whitespace-nowrap z-50 flex items-center gap-1.5 animate-bounce border border-sky-400"
                >
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>{langToast}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleLanguageCycle}
                title={`Current: ${activeLangOption.nativeName} — Click to switch language (${language === 'en' ? 'हिन्दी' : language === 'hi' ? 'भोजपुरी' : 'English'})`}
                aria-label={`Change language, currently ${activeLangOption.nativeName}. Click to cycle to next language.`}
                className="group flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-850 text-slate-200 hover:text-white border border-sky-500/40 hover:border-sky-400 active:scale-95 transition-all duration-200 cursor-pointer shadow-xs hover:shadow-sky-950/50 text-[11px] sm:text-xs"
              >
                <Globe className="w-3.5 h-3.5 text-sky-400 group-hover:rotate-12 transition-transform duration-300" />
                <span className="font-bold text-white tracking-tight">{activeLangOption.nativeName}</span>
                <span className="px-1.5 py-0.5 rounded-md bg-sky-500/20 text-sky-300 text-[10px] font-bold uppercase tracking-wider">
                  {language.toUpperCase()}
                </span>
                <span className="text-[10px] text-slate-400 group-hover:text-sky-300 transition-colors ml-0.5 font-bold">⇄</span>
              </button>

              <button
                type="button"
                onClick={() => setIsLangOpen((prev) => !prev)}
                aria-expanded={isLangOpen}
                aria-label="Open language selection menu"
                title="Choose language from list"
                className="p-1.5 ml-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 cursor-pointer transition-colors"
              >
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${isLangOpen ? 'rotate-180 text-sky-400' : ''}`} />
              </button>

              {isLangOpen && (
                <div className="absolute right-0 sm:right-0 bottom-full mb-2 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-1.5 w-36 max-w-[calc(100vw-32px)] z-50">
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800/80 mb-1">
                    भाषा / Language
                  </div>
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setLanguage(opt.id);
                        setLangToast(opt.nativeName);
                        setIsLangOpen(false);
                        setTimeout(() => setLangToast(null), 2200);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs transition-colors flex items-center justify-between cursor-pointer ${
                        language === opt.id
                          ? 'text-sky-400 font-bold bg-slate-850'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <span>{opt.nativeName}</span>
                      {language === opt.id && <Check className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
