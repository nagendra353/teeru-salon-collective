import { useState } from 'react';
import { Scissors, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import modelWoman from '@/assets/model-woman.jpg';
import modelMan from '@/assets/model-man.jpg';
import modelKid from '@/assets/model-kid.jpg';
import { CATALOGUE_SHEET_URLS } from '@/data/catalogue-assets';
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
  const sheetPosition = /^([\d.]+%) (0%|100%)$/.exec(style.imagePosition);
  if (sheetPosition) {
    const column = Math.round(Number.parseFloat(sheetPosition[1]) / 33.33);
    const row = sheetPosition[2] === '100%' ? 1 : 0;
    return <span
      className="catalogue-photo catalogue-photo-sheet"
      role="img"
      aria-label={style.name}
      style={{
        backgroundImage: 'url(' + source + ')',
        backgroundSize: '400% 200%',
        backgroundPosition: (column * 33.3333) + '% ' + (row * 100) + '%',
        backgroundRepeat: 'no-repeat'
      }}
    />;
  }
  return <img className="catalogue-photo" src={source} loading="lazy" alt={style.name}
    style={{ objectFit: 'contain', objectPosition: style.imagePosition || 'center' }}
    onError={() => setFailed(true)} />;
}

export function StyleCatalogue({ styles, selectedId, onSelect }: CatalogueProps) {
  return <div className="teeru-catalogue"><div className="catalogue-grid">{styles.map(style => (
    <Button variant="ghost" key={style.id} aria-pressed={selectedId === style.id} onClick={() => onSelect?.(style)} className="catalogue-card">
      <CataloguePhoto style={style} />
      <span className="catalogue-copy"><strong>{style.name}</strong><span>{style.category}</span>{selectedId === style.id && <Check className="text-primary" aria-label="Selected" />}</span>
    </Button>
  ))}</div></div>;
}
