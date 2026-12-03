import { useState } from 'react';
import { Scissors, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import modelWoman from '@/assets/model-woman.jpg';
import modelMan from '@/assets/model-man.jpg';
import modelKid from '@/assets/model-kid.jpg';
import './catalogue.css';

export interface CatalogueStyle { id: string; name: string; category: string; description: string; image: string; imagePosition: string }
export interface CatalogueProps { styles: CatalogueStyle[]; selectedId?: string | null; onSelect?: (style: CatalogueStyle) => void }

function audiencePortrait(style: CatalogueStyle) {
  if (style.image.includes('/women/')) return modelWoman;
  if (style.image.includes('/kids/')) return modelKid;
  return modelMan;
}

function CataloguePhoto({ style }: { style: CatalogueStyle }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className="catalogue-placeholder" role="img" aria-label={style.name}><Scissors /><small>{style.name}</small></span>;
  const source = style.image || audiencePortrait(style);
  return <img className="catalogue-photo" src={source} loading="lazy" alt={style.name} style={{ objectPosition: style.imagePosition || 'center' }} onError={() => { setFailed(true); if (import.meta.env.DEV) console.warn('[Teeru] Missing portrait', style.id); }} />;
}

export function StyleCatalogue({ styles, selectedId, onSelect }: CatalogueProps) {
  return <div className="teeru-catalogue"><div className="catalogue-grid">{styles.map(style => (
    <Button variant="ghost" key={style.id} aria-pressed={selectedId === style.id} onClick={() => onSelect?.(style)} className="catalogue-card">
      <CataloguePhoto style={style} />
      <span className="catalogue-copy"><strong>{style.name}</strong><span>{style.category}</span>{selectedId === style.id && <Check className="text-primary" aria-label="Selected" />}</span>
    </Button>
  ))}</div></div>;
}
