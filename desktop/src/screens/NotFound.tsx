import { LinkButton } from '../ui/Button';
import { EmptyState } from '../ui/States';

export function NotFoundScreen({ path }: { path: string }) {
  return (
    <div className="page">
      <EmptyState kanji="迷" title="This page isn’t on the desktop"
        action={<div className="row-actions"><LinkButton to={{ name: 'home' }} icon="home">Home</LinkButton><LinkButton to={{ name: 'discover' }} variant="ghost">Discover</LinkButton></div>}>
        <code className="caption">{path}</code> is not a SHINOBI Desktop screen. Some experiences are still only in SHINOBI on your phone.
      </EmptyState>
    </div>
  );
}
