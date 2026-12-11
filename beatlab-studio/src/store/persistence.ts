import { saveProject, setLastProject } from '../storage/db';
import { useStudio } from './studio';

/** Salvamento automático no IndexedDB com debounce, e ao sair/ocultar a página. */
let timer: ReturnType<typeof setTimeout> | null = null;

export async function saveNow() {
  const { project } = useStudio.getState();
  if (!project) return;
  if (timer) clearTimeout(timer);
  timer = null;
  useStudio.setState({ saveState: 'saving' });
  try {
    await saveProject(project);
    setLastProject(project.id);
    // só marca como salvo se nada mudou durante a gravação
    if (useStudio.getState().project === project) useStudio.setState({ saveState: 'saved', saveError: null });
  } catch (e) {
    useStudio.setState({ saveState: 'error', saveError: (e as Error).message || 'Falha ao salvar' });
  }
}

export function initPersistence() {
  useStudio.subscribe((s, prev) => {
    if (s.project && s.project !== prev.project && s.project.id === prev.project?.id) {
      if (timer) clearTimeout(timer);
      timer = setTimeout(saveNow, 700);
    }
  });
  const flush = () => {
    if (useStudio.getState().saveState === 'unsaved') saveNow();
  };
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());
  window.addEventListener('pagehide', flush);
  window.addEventListener('beforeunload', (e) => {
    if (useStudio.getState().saveState === 'unsaved' || useStudio.getState().saveState === 'saving') {
      flush();
      e.preventDefault();
    }
  });
}
