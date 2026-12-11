import { languageIndex } from '../i18n/languages.js';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { useLaboratory } from '../context/AstraContext';
import { LAB_MODES } from '../services/portfolioActions';
import { languages } from '../data/playgroundLanguages';
import FullAstraCardLink from './FullAstraCardLink';

const messages = {
  applied: ['Alteração aplicada ao editor.', 'Change applied to the editor.', 'Se aplicó el cambio en el editor.'],
  approved: ['Execução aprovada. Veja a saída do console no Laboratório.', 'Run approved. See the console output in the Laboratory.', 'Ejecución aprobada. Consulta la salida en la consola del Laboratorio.'],
  rejected: ['Proposta descartada.', 'Proposal discarded.', 'Propuesta descartada.'],
  stale: ['O código mudou depois da proposta. Peça à Astra para preparar outra.', 'The code changed after the proposal. Ask Astra to prepare a new one.', 'El código cambió después de la propuesta. Pide a Astra que prepare una nueva.'],
};

export default function LaboratoryReview({ reviewId, onOpenLab, onViewFull }) {
  const [lab, { review, latestReviewId, reviewResults, busy }] = useLaboratory();
  const { t, i18n } = useTranslation();
  const title = useId();
  const locale = i18n.resolvedLanguage;
  const id = reviewId ?? latestReviewId;
  const reviewStatus = reviewResults[id];
  if (review?.id !== id) return reviewStatus ? <p role="status" className="lab-review-status">
    {messages[reviewStatus][languageIndex(locale)]}{onOpenLab && (reviewStatus === 'applied' || reviewStatus === 'approved') &&
      <> <button className="chip chip--accent" type="button" onClick={onOpenLab}>{t("interface.LaboratoryReview.openLaboratory")}</button></>}
  </p> : null;
  const example = LAB_MODES.find(item => item.id === review.example)[locale];
  return <section className="lab-review glass-panel" aria-labelledby={title}>
    <h3 id={title}>{review.edits ? (t("interface.LaboratoryReview.reviewAstrasCodeChanges"))
      : (t("interface.LaboratoryReview.reviewCodeBeforeRunning"))}</h3>
    <p>{languages[review.language].label} · {example} · {languages[review.language].file}</p>
    {review.edits ? <div className="lab-review-diff" tabIndex={0} aria-label={t("interface.LaboratoryReview.proposedReplacements")}>
      {review.edits.map(({ find, replace }, index) => <div key={index}>
        <p>{t("interface.LaboratoryReview.before")}</p><pre>{find || (t("interface.LaboratoryReview.empty"))}</pre>
        <p>{t("interface.LaboratoryReview.after")}</p><pre>{replace || (t("interface.LaboratoryReview.removed"))}</pre>
      </div>)}
    </div> : <div className="lab-review-diff" tabIndex={0}><pre>{review.code}</pre></div>}
    {review.runAfter && review.language === 'java' && <p>{t("interface.LaboratoryReview.javaExecutionSendsThisCodeToWandbox")}</p>}
    <div className="lab-review-actions">
      <button className="chip chip--accent" type="button" disabled={busy} onClick={() => lab.resolveReview(review.id, true)}>
        {review.edits ? (review.runAfter ? (t("interface.LaboratoryReview.applyAndRun")) : (t("interface.LaboratoryReview.applyChanges")))
          : (t("interface.LaboratoryReview.runCode"))}
      </button>
      <button className="chip" type="button" onClick={() => lab.resolveReview(review.id, false)}>{t("interface.LaboratoryReview.discard")}</button>
      {onViewFull && <FullAstraCardLink onOpen={onViewFull} />}
    </div>
  </section>;
}
