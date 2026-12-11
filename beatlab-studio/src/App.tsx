import { useEffect, useState } from 'react';
import { useStudio, openProject, closeProject } from './store/studio';
import { loadProject } from './storage/db';
import { saveNow } from './store/persistence';
import { Home } from './ui/Home';
import { Studio } from './ui/Studio';

const idFromHash = () => /^#\/p\/(.+)$/.exec(location.hash)?.[1] ?? null;

export function App() {
  const project = useStudio((s) => s.project);
  const [booting, setBooting] = useState(() => !!idFromHash());
  const [error, setError] = useState<string | null>(null);

  // abre o projeto do endereço (recarregar a página continua de onde parou)
  useEffect(() => {
    const sync = async () => {
      const id = idFromHash();
      const cur = useStudio.getState().project;
      if (id && cur?.id !== id) {
        try {
          const p = await loadProject(id);
          if (p) openProject(p);
          else { setError('Projeto não encontrado neste dispositivo.'); history.replaceState(null, '', '#/'); }
        } catch (e) {
          setError((e as Error).message);
        }
      } else if (!id && cur) {
        await saveNow();
        closeProject();
      }
      setBooting(false);
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    if (project && idFromHash() !== project.id) location.hash = `#/p/${project.id}`;
  }, [project?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (booting) return <div className="grid h-full place-items-center text-muted">Carregando…</div>;
  return project ? <Studio /> : <Home error={error} onDismissError={() => setError(null)} />;
}
