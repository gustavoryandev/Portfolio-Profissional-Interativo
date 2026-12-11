import { resumeLanguage, resumeUrl } from '../data/resume';
import { languageIds, languageIndex, languages } from '../i18n/languages.js';
import { RickThemeControls } from './RickThemeMusic';
import { useContext } from 'react';
import { useAstra } from '../context/AstraContext';
import { ThemeContext } from '../context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { Download, Sparkles } from 'lucide-react';
import ThemeSelector from './ThemeSelector';
import GaloCrest from './GaloCrest';
import { useAssistantPersona } from '../context/AssistantAppearanceContext';
import DimensionPortal from './DimensionPortal';
import { HeistHeaderBadge } from './heist/HeistExperience';
import PortfolioLogo from './PortfolioLogo';
import { isGaloTheme, isDimensionalTheme } from '../data/themes.js';
import { PORTFOLIO_SECTIONS as portfolioLinks } from '../services/portfolioActions';
export { portfolioLinks };

export default function Navbar({ ref, portfolio = false, activeSection, onSectionLink }) {
  const { openFull, returnPortfolio } = useAstra();
  const { theme, anthemPlaying, toggleAnthem } = useContext(ThemeContext) ?? {};
  const fullPersona = useAssistantPersona('full');
  const galo = isGaloTheme(theme);
  const { i18n, t } = useTranslation();
  const index = languageIndex(i18n.language);
  const anthemLabel = t(anthemPlaying ? 'navbar.anthem.pause' : 'navbar.anthem.play');
  const sectionLabel = portfolioLinks.find(([id]) => id === activeSection)?.[index + 1];
  return <header ref={ref} className="site-header sticky top-0 z-40 bg-white bg-opacity-70 backdrop-blur-lg dark:bg-zinc-950 dark:bg-opacity-70">
    <div className="header-brand">
      <a href={portfolio ? '#inicio' : '/'} onClick={portfolio ? onSectionLink : returnPortfolio} className="brand-lockup" aria-label={t("interface.Navbar.gustavoRyanPortfolio")}>
        <PortfolioLogo />
        <div><p className="brand-title">Gustavo Ryan</p><p>{portfolio ? (t("interface.Navbar.softwareEngineering")) : (t("interface.Navbar.backToPortfolio"))}</p></div>
      </a>
      {portfolio && galo && <button type="button" className="galo-brand-badge" onClick={toggleAnthem} aria-label={anthemLabel} title={anthemLabel}>
        <GaloCrest />
      </button>}
      {isDimensionalTheme(theme) && <DimensionPortal />}
      <HeistHeaderBadge />
    </div>
    {portfolio && <nav className="scroll-nav" aria-label={t("interface.Navbar.portfolioSections")}>
      {portfolioLinks.map(([id, ...labels]) => (
        <a key={id} href={`#${id}`} onClick={onSectionLink} aria-current={activeSection === id ? 'location' : undefined}>
          {labels[index]}
        </a>
      ))}
      <a href="/chat" onClick={openFull} className="nav-astra">{fullPersona?.name ?? 'Astra'} <Sparkles size={14} aria-hidden="true" /></a>
    </nav>}
    {portfolio && sectionLabel && <span className="mobile-current-section">{sectionLabel}</span>}
    {isDimensionalTheme(theme) && <RickThemeControls mobile />}
    <HeaderActions />
  </header>;
}

export function HeaderActions() {
  const { i18n, t } = useTranslation();
  const cv = resumeUrl(i18n.language);
  return (
    <div className="header-actions">
      <div className="language-switch" role="group" aria-label={t('navbar.idioma')}>
        {languageIds.map(lang => <button key={lang} type="button" lang={languages[lang].tag} aria-label={languages[lang].name} title={languages[lang].name}
          aria-pressed={i18n.resolvedLanguage === lang} onClick={() => i18n.changeLanguage(lang)}>{lang.toUpperCase()}</button>)}
      </div>
      <RickThemeControls />
      <ThemeSelector />
      <a className="cv-link" href={cv} hrefLang={resumeLanguage(i18n.language)} download aria-label={t('navbar.baixarCv')}><Download size={16} /><span>{t('navbar.baixarCv')}</span></a>
    </div>
  );
}
