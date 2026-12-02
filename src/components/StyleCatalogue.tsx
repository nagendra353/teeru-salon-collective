import { useEffect, useState } from 'react';
import { Scissors, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import './catalogue.css';

export interface CatalogueStyle { id: string; name: string; category: string; description: string; image: string; imagePosition: string }
export interface CatalogueProps { styles: CatalogueStyle[]; selectedId?: string | null; onSelect?: (style: CatalogueStyle) => void }

function localSheetUrl(value: string) {
  return value.replace('https://raw.githubusercontent.com/nagendra353/teeru-salon-collective/main/public', '');
}

function CataloguePhoto({ style }: { style: CatalogueStyle }) {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const sheet = localSheetUrl(style.image);
  useEffect(() => {
    let active = true;
    const probe = new Image();
    probe.onload = () => active && setState('ready');
    probe.onerror = () => {
      if (active) {
        setState('error');
        if (import.meta.env.DEV) console.warn('[Teeru] Missing catalogue thumbnail', { id: style.id, image: sheet });
      }
    };
    probe.src = sheet;
    if (probe.complete && probe.naturalWidth > 0) setState('ready');
    return () => { active = false; };
  }, [sheet, style.id]);
  if (state === 'error') return <span className="catalogue-placeholder" role="img" aria-label={style.name}><Scissors /><small>{style.name}</small></span>;
  return <span className={state === 'loading' ? 'catalogue-photo catalogue-photo-loading' : 'catalogue-photo'} role="img" aria-label={style.name} style={{ backgroundImage: `url(${sheet})`, backgroundPosition: style.imagePosition, backgroundSize: '400% 200%', backgroundRepeat: 'no-repeat', backgroundPositionX: style.imagePosition.split(' ')[0], backgroundPositionY: style.imagePosition.split(' ')[1] }} />;
}

export function StyleCatalogue({ styles, selectedId, onSelect }: CatalogueProps) {
  return <div className="teeru-catalogue"><div className="catalogue-grid">{styles.map(style => (
    <Button variant="ghost" key={style.id} aria-pressed={selectedId === style.id} onClick={() => onSelect?.(style)} className="catalogue-card">
      <CataloguePhoto style={style} />
      <span className="catalogue-copy"><strong>{style.name}</strong><span>{style.category}</span>{selectedId === style.id && <Check className="text-primary" aria-label="Selected" />}</span>
    </Button>
  ))}</div></div>;
}
