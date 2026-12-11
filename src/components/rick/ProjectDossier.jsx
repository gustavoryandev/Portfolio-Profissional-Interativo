import {
  Activity, ArrowUpRight, BarChart3, ChevronDown, ClipboardList, Cloud, Code2,
  Database, FileText, FolderOpen, Gamepad2, Grid2X2, List, LockKeyhole,
  Mail, MessageCircle, Monitor, Search, ShoppingCart, Terminal, Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { localizedDossier, projectDossiers } from '../../data/projectDossiers.js';
import './project-dossier.css';

const blueprintIcons = {
  activity: Activity, cart: ShoppingCart, chart: BarChart3, chat: MessageCircle,
  cloud: Cloud, code: Code2, file: FileText, game: Gamepad2, grid: Grid2X2,
  list: List, lock: LockKeyhole, mail: Mail, screen: Monitor, search: Search,
  storage: Database, terminal: Terminal, users: Users,
};

export function ProjectBlueprint({ nodes }) {
  const { t, i18n } = useTranslation();
  const labelIndex = languageIndex(i18n.language);
  return <figure className="project-blueprint">
    <figcaption>{t('rick.dossier.illustration')}</figcaption>
    <ol>
      {nodes.map(([type, ...labels]) => {
        const Icon = blueprintIcons[type];
        return <li key={type}><Icon aria-hidden="true" /><span>{labels[labelIndex]}</span></li>;
      })}
    </ol>
  </figure>;
}

export function ProjectDossier({ project, title, dimensional, citadel, open, onToggle }) {
  const { t, i18n } = useTranslation();
  const projectId = project.id;
  const dossier = projectDossiers[projectId];
  const label = t(dimensional ? (citadel ? 'rick.dossier.report' : 'rick.dossier.archive') : 'projetos.dossier');
  const Icon = citadel ? ClipboardList : FolderOpen;
  return <details className="dimension-project-details" open={open} onToggle={onToggle}>
    <summary aria-label={`${label} — ${title}`}>
      <Icon size={16} aria-hidden="true" />
      <span>{label}</span>
      <ChevronDown size={16} className="dossier-chevron" aria-hidden="true" />
    </summary>
    {open && <div className="dossier-sheet" data-rick-motion={dimensional || undefined}>
      <dl>
        {Object.entries(localizedDossier(projectId, i18n.language)).map(([field, value]) => <div key={field}>
          <dt>{t(`rick.dossier.${field}`)}</dt>
          <dd>
            {value}
            {field === 'contribution' && dossier.contributionSource &&
              <a href={dossier.contributionSource} target="_blank" rel="noopener noreferrer">
                {t('rick.dossier.evidence')} <ArrowUpRight size={12} aria-hidden="true" />
              </a>}
          </dd>
        </div>)}
      </dl>
      {project.demoUrl && <div className="dossier-sources">
        <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">{t('demos.external')} ↗</a>
        {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">{t('demos.repository')} ↗</a>}
      </div>}
      {!dimensional && dossier.blueprint && <ProjectBlueprint nodes={dossier.blueprint} />}
    </div>}
  </details>;
}
import { languageIndex } from '../../i18n/languages.js';
