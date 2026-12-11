import { languageIndex } from '../i18n/languages.js';
import { resumeUrl } from '../data/resume.js';
import PersonalInterests from './PersonalInterests';
import LanguageIcon from './LanguageIcon';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import ContactSection from './ContactSection';
import { Download } from 'lucide-react';
import perfil from '../data/perfil.json';
import ProjectsCard from './ProjectsCard';
import ExperienceCard from './ExperienceCard';
import { SocialLinks } from './ProfilePanel';
import { sections } from './Sidebar';
import SkillsGlobe from './SkillsGlobe';
import SkillsProficiencyCard from './SkillsProficiencyCard';
import EducationSection from './EducationSection';
export default function PortfolioSection({ active, dimensional = false }) {
  const headingId = useId();
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const section = sections.find(([id]) => id === active);
  const diary = dimensional && ['experience', 'education'].includes(active);
  const transmission = dimensional && active === 'contact';
  const eyebrow = diary ? t('rick.extras.diary') : transmission ? t('rick.extras.transmission')
    : t("interface.PortfolioSection.getToKnowMyJourney");
  return <section className="portfolio-section" aria-labelledby={headingId}>
    <p className="section-eyebrow">{eyebrow}</p>
    <h2 id={headingId}>{section?.[2 + languageIndex(lang)]}</h2>
    {active === 'about' && <div className="detail-card about-profile-card"><div className="about-profile-heading mb-5 flex w-full flex-col items-center gap-4 text-center"><div className="about-profile-portrait relative isolate h-24 w-24 shrink-0 overflow-hidden rounded-full border border-[var(--accent)] bg-[var(--panel-soft)] sm:h-28 sm:w-28"><img width="572" height="777" className="absolute max-w-none object-cover" src="/perfil-foto.jpeg" alt={t("interface.PortfolioSection.photoOf", { v1: perfil.nome })} /></div><h3>{perfil.nome}</h3></div><div className="space-y-3">{perfil.bio[lang].split('\n\n').map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div><a className="cv-link" href={resumeUrl(lang)} download><Download size={16} />{t('navbar.baixarCv')}</a><PersonalInterests /></div>}
    {active === 'projects' && <ProjectsCard />}
    {active === 'proficiency' && <SkillsProficiencyCard lang={lang} />}
    {active === 'experience' && <ExperienceCard diary={diary} />}
    {active === 'education' && <EducationSection diary={diary} />}
    {active === 'skills' && <><SkillsGlobe skills={perfil.skills} /><div className="skills-grid">{perfil.skills.map(skill => <div className="detail-card" key={skill.nome}><div className="flex items-center gap-3"><LanguageIcon name={skill.nome} size={24} /><h3>{skill.nome}</h3></div><p>{t('skillCategory.' + skill.categoria, { defaultValue: skill.categoria })}</p></div>)}</div></>}
    {active === 'contact' && <div className="space-y-5"><div className="detail-card"><h3>{t("interface.PortfolioSection.letsTalk")}</h3><p>{t("interface.PortfolioSection.getInTouchByEmailOrThrough")}</p><a className="text-link break-all" href={'mailto:' + perfil.email}>{perfil.email}</a><SocialLinks /></div><ContactSection lang={lang} variant="page" transmission={transmission} /></div>}
  </section>;
}
