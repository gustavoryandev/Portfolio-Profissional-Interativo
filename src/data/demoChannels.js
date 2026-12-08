import profile from './perfil.json' with { type: 'json' };

export const demoChannels = profile.projetos
  .filter(project => project.demoChannel)
  .sort((a, b) => a.demoChannel.number - b.demoChannel.number);

export const demoSandbox = 'allow-scripts allow-same-origin allow-forms allow-popups allow-downloads';
export const captureFor = project => project.demoChannel.capture ?? project.image.src;

export function frameUrl(project) {
  const url = new URL(project.demoUrl);
  if (project.id === 'portfolio') url.searchParams.set('embed', '1');
  return url.href;
}
