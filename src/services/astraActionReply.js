import { languageIndex } from '../i18n/languages.js';

// UI messages describe what actually happened, independently of the model's wording.
const notices = {
  fullOpened: ['Astra completa aberta. Podemos continuar daqui.', 'Full Astra is open. We can continue here.', "El Astra completo está abierto."],
  alreadyFull: ['Você já está na Astra completa.', 'You’re already in Full Astra.', "Ya estás en Astra completo."],
  navigated: ['Seção aberta.', 'Section opened.', "Sección abierta."],
  project: ['Projeto aberto.', 'Project opened.', "Proyecto abierto."],
  theme: ['Tema alterado.', 'Theme changed.', "El tema cambió."],
  language: ['Idioma alterado.', 'Language changed.', "El lenguaje cambió."],
  labLanguage: ['Linguagem do Laboratório selecionada.', 'Laboratory language selected.', "Lenguaje de laboratorio seleccionado."],
  labExample: ['Exemplo carregado.', 'Example loaded.', "Ejemplo cargado."],
  busy: ['Pare a execução atual antes de trocar o exemplo ou a linguagem.', 'Stop the current run before switching examples or languages.', "Detenga la ejecución actual antes de cambiar ejemplos o idiomas."],
  review: ['A proposta está pronta para revisão.', 'The proposal is ready to review.', "La propuesta está lista para ser revisada."],
  pending: ['Revise ou descarte a proposta anterior primeiro.', 'Review or discard the previous proposal first.', "En primer lugar, revise o descarte la propuesta anterior."],
  stale: ['O código mudou. Peça uma nova proposta.', 'The code changed. Ask for a new proposal.', "El código cambió, pide una nueva propuesta."],
  staleEditor: ['O Laboratório mudou durante o pedido. Envie o pedido novamente.', 'The Laboratory changed during the request. Please resend the request.', "El laboratorio cambió durante la solicitud. Reenvíe la solicitud."],
  patch: ['Não consegui preparar a alteração com segurança. Nenhum código foi modificado.', 'I couldn’t prepare the change safely. No code was modified.', "No pude preparar el cambio con seguridad. No se modificó ningún código."],
  empty: ['O editor está vazio.', 'The editor is empty.', "El editor está vacío."],
  original: ['O editor já contém o código original.', 'The editor already contains the original code.', "El editor ya contiene el código original."],
  stopped: ['Execução interrompida.', 'Execution stopped.', "La ejecución se detuvo."],
  notRunning: ['Nenhuma execução em andamento.', 'No run is in progress.', "No hay carrera en curso."],
  invalid: ['Não consegui realizar a ação solicitada.', 'I couldn’t complete the requested action.', "No pude completar la acción solicitada."],
};

export function actionReply(noticeIds, language) {
  return [...new Set(noticeIds)].map(id => notices[id][languageIndex(language)]).join(' ');
}
