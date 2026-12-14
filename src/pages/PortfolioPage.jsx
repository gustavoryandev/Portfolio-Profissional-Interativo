import PersonalInterests from '../components/PersonalInterests';
import { useContext, useLayoutEffect, useRef, useState } from 'react';
import SkillsGlobe from '../components/SkillsGlobe';
import { useAstra } from '../context/AstraContext';
import { ThemeContext } from '../context/ThemeContext';
import { ArrowDown, ArrowUpRight, MapPin, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Navbar, { portfolioLinks } from '../components/Navbar';
import MobileNav from '../components/MobileNav';
import ProjectsScrollSection from '../components/ProjectsScrollSection';
import CodePlayground from '../components/CodePlayground';
import PortfolioSection from '../components/PortfolioSection';
import LanguageIcon from '../components/LanguageIcon';
import { SocialLinks } from '../components/ProfilePanel';
import ScrollReveal from '../components/ui/ScrollReveal';
import GaloCrest from '../components/GaloCrest';
import AstraAvatar from '../components/AstraAvatar';
import HeistPortrait from '../components/heist/HeistPortrait';
import { HeistBackdrop, HeistLabel, HeistOperationRecord } from '../components/heist/HeistExperience';
import { isHeistTheme } from '../data/heistThemes.js';
import { useAssistantPersona } from '../context/AssistantAppearanceContext';
import PortraitPortal from '../components/rick/PortraitPortal';
import DimensionalScene, { MansionBackdrop } from '../components/DimensionalScene';
import { PortfolioShip } from '../components/rick/DimensionShip';
import useCharacterActivity from '../components/rick/useCharacterActivity';
import { CitadelCredential, RickExtraArchive, RickObjects } from '../components/rick/RickPortfolioExtras';
import DemoCenter from '../components/DemoCenter';
import { isEmbeddedPortfolio } from '../data/demoPresentation';
import DimensionAstraSignal from '../components/DimensionAstraSignal';
import { CitadelWindows, GarageWorkbench, CitadelReception } from '../components/RickDimensionExperience';
import perfil from '../data/perfil.json';
import { isGaloTheme, isDimensionalTheme } from '../data/themes.js';
import { BEYOND_CURVE } from '../data/rickDimensions.js';

function PortfolioNavigation({ activeSection, onSectionLink }) {
  const headerRef = useRef(null);
  const [visibleSection, setVisibleSection] = useState(() => (
    portfolioLinks.some(([id]) => id === activeSection) ? activeSection : 'inicio'
  ));

  useLayoutEffect(() => {
    const header = headerRef.current;
    const page = header.closest('.scroll-portfolio');
    const sections = portfolioLinks.map(([id]) => page.querySelector(`#${id}`));
    let frame = null;
    let headerHeight = 0;
    let sectionTops = [];
    let bottom = 0;

    function updateSection() {
      frame = null;
      if (!headerHeight) return;
      const y = window.scrollY;
      const readingLine = y + Math.min(window.innerHeight, headerHeight + 17);
      const section = y > 0 && y >= bottom ? sections.at(-1)
        : sections[sectionTops.findLastIndex(top => top <= readingLine)];
      setVisibleSection(section?.id ?? 'inicio');
    }

    function scheduleUpdate() {
      if (frame === null) frame = requestAnimationFrame(updateSection);
    }

    function measure() {
      headerHeight = header.offsetHeight;
      page.style.setProperty('--portfolio-header-height', `${headerHeight}px`);
      const y = window.scrollY;
      sectionTops = sections.map(node => node.getBoundingClientRect().top + y);
      bottom = document.documentElement.scrollHeight - window.innerHeight - 1;
      scheduleUpdate();
    }

    measure();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', measure);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(header, { box: 'border-box' });
    observer?.observe(page);
    sections.forEach(node => observer?.observe(node, { box: 'border-box' }));
    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', measure);
      observer?.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  return <>
    <Navbar ref={headerRef} portfolio activeSection={visibleSection} onSectionLink={onSectionLink} />
    <MobileNav active={visibleSection} onSectionLink={onSectionLink} />
  </>;
}

export default function PortfolioPage({ activeSection, projectFocus, onSectionLink, visible = true }) {
  const { openAstra, openFull } = useAstra();
  const { theme, dimension, shipDeparted, markShipDeparted, introScene, crossing, effectsPaused } = useContext(ThemeContext) ?? {};
  const galo = isGaloTheme(theme);
  const heist = isHeistTheme(theme);
  const persona = useAssistantPersona();
  const fullPersona = useAssistantPersona('full');
  const dimensional = isDimensionalTheme(theme);
  const secret = dimension === 'corrupted';
  const beyond = dimensional && dimension === BEYOND_CURVE;
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const heroRef = useRef(null);
  const heroActive = useCharacterActivity(heroRef, dimensional);
  const portrait = <img className="hero-photo" src="/perfil-foto.jpeg" alt={t("interface.PortfolioPage.gustavoRyan")} width="572" height="777" fetchPriority="high" />;
  return <div className="portfolio-app scroll-portfolio">
    {dimensional && (beyond ? <MansionBackdrop /> : <DimensionalScene secret={secret} />)}
    <a className="skip-link" href="#main-content">{t("interface.PortfolioPage.skipToContent")}</a>
    <PortfolioNavigation activeSection={activeSection} onSectionLink={onSectionLink} />
    <main id="main-content" tabIndex={-1} className="scroll-content">
      <section ref={heroRef} id="inicio" className="portfolio-hero" aria-labelledby="hero-title">
        {heist && <HeistBackdrop theme={theme} />}
        {galo && <GaloCrest className="hero-galo-watermark" />}
        <ScrollReveal className={dimensional ? 'rick-presentation' : ''}>
          {dimensional && <div className="dimension-label">{beyond
            ? <b className="beyond-location">{t('rick.beyond.name')}</b>
            : <><span>{t(secret ? 'rick.citadelCode' : 'rick.garageCode')}</span><b>{t(secret ? 'rick.citadelName' : 'rick.garageName')}</b></>}</div>}
          {heist && <HeistLabel theme={theme} />}
          <p className="section-eyebrow">{t("interface.PortfolioPage.softwareEngineeringPucMinas")}</p>
          <h1 id="hero-title">Gustavo<br /><span className="neon-title">Ryan.</span></h1>
          <p className="hero-lead">{dimensional && !beyond ? t(secret ? 'rick.citadelLead' : 'rick.garageLead') : (t("interface.PortfolioPage.turningIdeasIntoDigitalExperiences"))}</p>
          <p className="hero-description">{t("interface.PortfolioPage.javaSpringBootAndReactExploreMy")}</p>
          <div className="hero-actions">
            {galo && <a className="neon-cta" href="/chat" onClick={openFull}><Sparkles size={18} aria-hidden="true" />{fullPersona ? (t("interface.PortfolioPage.talkTo", { v1: fullPersona.name })) : (t("interface.PortfolioPage.talkToAstra"))}<ArrowUpRight size={18} aria-hidden="true" /></a>}
            {heist && <button type="button" className="neon-cta" onClick={openAstra} aria-haspopup="dialog"><AstraAvatar width="24" height="24" />{t('heist.contactBerlin')}<ArrowUpRight size={17} aria-hidden="true" /></button>}
            <a className={galo || heist ? 'scroll-secondary' : 'neon-cta'} href="#projetos" onClick={onSectionLink}>{t("interface.PortfolioPage.exploreProjects")}<ArrowDown size={17} aria-hidden="true" /></a>
          </div>
          <SocialLinks />
          {heist && <HeistOperationRecord onSectionLink={onSectionLink} />}
          {dimensional && <div className="dimension-instrument-panel">
            {!beyond && <div className="dimension-console-heading">
              <div className="dimension-readout"><span>{t('rick.control')}</span><strong>{t(secret ? 'rick.access' : 'rick.stabilized')}</strong></div>
              <div className="dimension-instruments" aria-hidden="true"><i /><span>⏚</span><b>131.0 Hz</b><em /></div>
            </div>}
            <DimensionAstraSignal />
            <GarageWorkbench onSectionLink={onSectionLink} />
          </div>}
        </ScrollReveal>
        {dimensional && !beyond && <div className="rick-ship-stage" aria-hidden="true">
          {secret && <CitadelWindows dock />}
          {!crossing && !introScene && (secret || !shipDeparted) && <PortfolioShip docked={secret} onDepart={markShipDeparted} visible={heroActive} />}
        </div>}
        <ScrollReveal delay={beyond ? 0 : .08} className="hero-profile glass-panel">
          {dimensional && !beyond && <div className="dimension-scan-label">{t(secret ? 'rick.citizen' : 'rick.researcher')}<span>{t(secret ? 'rick.dockOnline' : 'rick.stable')}</span></div>}
          <div className="portrait-orbit" aria-hidden="true" />
          {dimensional ? <PortraitPortal key={dimension} variant={beyond ? BEYOND_CURVE : secret ? 'citadel' : 'garage'} effectsPaused={effectsPaused || crossing || Boolean(introScene)}>{portrait}</PortraitPortal> : heist ? <HeistPortrait /> : portrait}
          <div className="hero-profile-caption">
            <span>{t("interface.PortfolioPage.developer")} <b>/</b> {t("interface.PortfolioPage.student")}</span>
            <strong>{galo && <MapPin size={16} aria-hidden="true" />}{perfil.localizacao}</strong>
          </div>
          {dimensional && secret && <CitadelCredential />}
        </ScrollReveal>
      </section>
      {dimensional && <RickObjects onSectionLink={onSectionLink} />}
      <section id="sobre" className="scroll-section" aria-labelledby="about-title">
        <ScrollReveal>
          <p className="section-eyebrow">01 / {t("interface.PortfolioPage.theJourney")}</p>
          <h2 id="about-title">{t("interface.PortfolioPage.aboutMe")}</h2>
          <div className="glass-panel about-scroll">
            <dl className="about-summary">
              <div>
                <dt>{t("interface.PortfolioPage.education")}</dt>
                <dd>{t("interface.PortfolioPage.softwareEngineering")}<span>PUC Minas</span></dd>
              </div>
              <div>
                <dt>{t("interface.PortfolioPage.focus")}</dt>
                <dd>Back-end<span>Java · Spring Boot</span></dd>
              </div>
              <div>
                <dt>{t("interface.PortfolioPage.goal")}</dt>
                <dd>{t("interface.PortfolioPage.firstOpportunityInSoftwareDevelopment")}</dd>
              </div>
            </dl>
            <div className="about-bio">
              {perfil.bio[lang].split('\n\n').map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </div>
          <PersonalInterests />
        </ScrollReveal>
      </section>
      <ProjectsScrollSection projectFocus={projectFocus} />
      {visible && !isEmbeddedPortfolio() && <DemoCenter theme={theme} dimension={dimension} onSectionLink={onSectionLink} />}
      <CodePlayground />
      <section id="habilidades" className="scroll-section" aria-labelledby="skills-title">
        <ScrollReveal><p className="section-eyebrow">04 / {t("interface.PortfolioPage.toolkit")}</p><h2 id="skills-title">{t("interface.PortfolioPage.whatIBuildWith")}</h2></ScrollReveal>
        <div className="portfolio-skill-visuals"><SkillsGlobe skills={perfil.skills} /></div><div className="scroll-skills">{perfil.skills.map((skill, index) => <ScrollReveal key={skill.nome} delay={(index % 4) * .025}><div className="glass-panel scroll-skill"><LanguageIcon name={skill.nome} size={28} /><h3>{skill.nome}</h3></div></ScrollReveal>)}</div>
      </section>
      {['experience', 'education', 'contact'].map(section => <div key={section} id={section === 'contact' ? 'contato' : section} className="scroll-section"><ScrollReveal>{section === 'contact' && <CitadelReception />}<PortfolioSection active={section} dimensional={dimensional} /></ScrollReveal></div>)}
      <ScrollReveal><section className="glass-panel astra-scroll-cta" aria-labelledby="astra-cta-title"><AstraAvatar surface="full" width="64" height="64" /><div><h2 id="astra-cta-title">{t("interface.PortfolioPage.curiousAboutMyWork")}</h2><p>{t('rick.assistant.guide', { name: fullPersona?.name ?? 'Astra' })}</p></div><a href="/chat" onClick={openFull} className="neon-cta">{fullPersona ? (t("interface.PortfolioPage.talkTo", { v1: fullPersona.name })) : (t("interface.PortfolioPage.talkToAstra"))}<ArrowUpRight size={18} aria-hidden="true" /></a></section></ScrollReveal>
    </main>
    <aside className="astra-fab-shortcut" aria-label={persona?.name ?? 'Astra'}><button type="button" className="astra-fab" onClick={openAstra} aria-haspopup="dialog"><AstraAvatar />{persona ? (t("interface.PortfolioPage.ask", { v1: persona.name })) : (t("interface.PortfolioPage.askAstra"))}</button></aside>
    <footer className="scroll-footer"><span>© {new Date().getFullYear()} Gustavo Ryan</span><a href="#inicio">{t("interface.PortfolioPage.backToTop")}</a>{dimensional && <RickExtraArchive />}</footer>
  </div>;
}
