import { useTranslation } from 'react-i18next';
import { Play, RotateCcw, Square, Terminal } from 'lucide-react';
import { useContext, useEffect, useRef, useState } from 'react';
import './CodePlayground.css';

import { languages } from '../data/playgroundLanguages';
import { LAB_CODE_LIMIT, LAB_MODES as MODES } from '../services/portfolioActions';
import { useAstra, useLaboratory } from '../context/AstraContext';
import LaboratoryReview from './LaboratoryReview';
import ScrollReveal from './ui/ScrollReveal';
import { useAssistantPersona } from '../context/AssistantAppearanceContext';
import { CharacterArt, LabPickle } from './RickDimensionExperience';
import { ThemeContext } from '../context/ThemeState';
import useCharacterActivity from './rick/useCharacterActivity';

function BenchStatus({ label, status, busy, example, language }) {
  const ref = useRef(null);
  const active = useCharacterActivity(ref);
  const previous = useRef({ busy, example, language });
  const [reaction, setReaction] = useState(null);
  useEffect(() => {
    const last = previous.current;
    previous.current = { busy, example, language };
    const finished = last.busy && !busy && last.example === example && last.language === language;
    setReaction(active && finished && (status === 'done' || status === 'error') ? status : null);
  }, [status, busy, example, language, active]);
  return <div ref={ref} className="code-lab-readout" data-rick-motion data-active={active}>
    <p role="status"><span className="code-lab-indicator" aria-hidden="true" />{label}</p>
    <span className="code-lab-spotter" data-reaction={reaction ?? undefined} aria-hidden="true"><CharacterArt /></span>
  </div>;
}

export default function CodePlayground() {
  const { t, i18n } = useTranslation();
  const { openAstra, openFull, labHandoff } = useAstra();
  const persona = useAssistantPersona(labHandoff?.modal ? 'compact' : 'full', labHandoff?.author);
  const lang = i18n.resolvedLanguage;
  const { theme } = useContext(ThemeContext) ?? {};
  const dimensional = theme === 'rick-morty';
  const [lab, { example, language, code, output, status, busy }] = useLaboratory();
  const selected = MODES.find(item => item.id === example);

  const labels = lang === 'es' ? {
    idle: 'Todo listo para experimentar.', loading: 'Preparando la ejecución… Puede tardar un momento.', running: 'Ejecutando…',
    done: 'Ejecución finalizada.', stopped: 'Ejecución detenida.', timeout: 'Se agotó el tiempo. Prueba un ejemplo más pequeño.', error: 'No se pudo completar la ejecución. Revisa el código y tu conexión a internet.',
  } : lang === 'en' ? {
    idle: 'Ready to experiment.', loading: 'Preparing execution… This may take a moment.', running: 'Running…',
    done: 'Execution finished.', stopped: 'Execution stopped.', timeout: 'Time limit reached. Try a smaller example.', error: 'Unable to finish. Check your code and internet connection.',
  } : {
    idle: 'Pronto para experimentar.', loading: 'Preparando a execução… Pode levar alguns instantes.', running: 'Executando…',
    done: 'Execução concluída.', stopped: 'Execução interrompida.', timeout: 'Tempo limite atingido. Tente um exemplo menor.', error: 'Não foi possível concluir. Confira o código e a conexão com a internet.',
  };
  const benchLabel = status === 'error'
    ? t(output ? 'rick.bench.checkConsole' : 'rick.bench.executorError')
    : status === 'loading' && language === 'java' ? t('rick.bench.wandbox') : labels[status];

  return <ScrollReveal as="section" id="laboratorio" className="scroll-section code-lab" aria-labelledby="code-lab-title">
    <div className="code-lab-heading">
      <div>
        <p className="section-eyebrow">03 / {t("interface.CodePlayground.codeLab")}</p>
        <h2 id="code-lab-title">{t("interface.CodePlayground.makeTheCodeYours")}</h2>
        <p className="code-lab-intro">{t("interface.CodePlayground.exploreBroFitAndShoppingCartIn")}</p>
      </div>
      <LabPickle />
    </div>
    {labHandoff && <div className="lab-handoff glass-panel">
      <p role="status">{labHandoff.reply ?? (t('rick.assistant.working', { name: persona?.name ?? 'Astra' }))}</p>
      <button type="button" className="chip chip--accent" onClick={labHandoff.modal ? openAstra : openFull}>{t('rick.assistant.continue', { name: persona?.name ?? 'Astra' })}</button>
    </div>}
    <LaboratoryReview />
    <div className="glass-panel code-lab-panel" data-rick-lab-state={dimensional ? status : undefined}>
      <div className="code-lab-toolbar">
        <span className="code-lab-language"><Terminal size={18} aria-hidden="true" />{languages[language].label}</span>
        <div className="code-lab-languages" role="group" aria-label={t("interface.CodePlayground.programmingLanguage")}>{['java', 'python', 'javascript'].map(value => <button key={value} type="button" disabled={busy} aria-pressed={language === value} onClick={() => lab.select({ language: value })}>{languages[value].label}</button>)}</div>
        <button className="code-lab-reset" type="button" disabled={busy} onClick={lab.reset}><RotateCcw size={15} aria-hidden="true" />{t("interface.CodePlayground.reset")}</button>
      </div>
      <div className="code-lab-examples" role="group" aria-label={t("interface.CodePlayground.chooseAnExample")}>
        {MODES.map((item, index) => <button key={item.id} type="button" aria-pressed={example === item.id} disabled={busy} onClick={() => lab.select({ example: item.id })}>
          <span className="code-lab-example-number" aria-hidden="true">0{index + 1}</span>
          <span>{item[lang]}</span>
        </button>)}
      </div>
      <p className="code-lab-source">{example === 'free'
        ? (t("interface.CodePlayground.yourSpaceToExperimentEachLanguageKeeps"))
        : <>{t("interface.CodePlayground.projectDemo")}<a href={selected.source} target="_blank" rel="noreferrer">{t("interface.CodePlayground.viewOriginalJavaProject")}</a></>}</p><div className="code-lab-columns">
        <div className="code-lab-editor"><label htmlFor="playground-code">{languages[language].file}</label><textarea id="playground-code" value={code} onChange={event => lab.setCode(event.target.value)} disabled={busy} spellCheck={false} autoCapitalize="off" autoCorrect="off" maxLength={LAB_CODE_LIMIT} aria-label={t("interface.CodePlayground.editableCode")} /></div>
        <div className="code-lab-output">
          <h3>{t("interface.CodePlayground.consoleOutput")}</h3>
          {dimensional ? <BenchStatus label={benchLabel} status={status} busy={busy} example={example} language={language} /> : <p role="status">{labels[status]}</p>}
          <pre tabIndex={0} aria-label={t("interface.CodePlayground.executionResult")}>{output || (status === 'done' ? (t("interface.CodePlayground.noConsoleOutput")) : '› _')}</pre>
        </div>
      </div>
      <div className="code-lab-footer"><p>{language === 'java' ? (t("interface.CodePlayground.yourCodeIsSentToWandboxOpenjdk")) : (t("interface.CodePlayground.runsInYourBrowserPythonRequiresInternet"))}</p>{busy ? <button type="button" className="neon-cta" onClick={lab.stop}><Square size={16} />{t("interface.CodePlayground.stop")}</button> : <button type="button" className="neon-cta" disabled={!code.trim()} onClick={lab.run}><Play size={16} />{t("interface.CodePlayground.runCode")}</button>}</div>
    </div>
  </ScrollReveal>;
}
