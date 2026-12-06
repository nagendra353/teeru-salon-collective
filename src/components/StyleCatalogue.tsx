// Fresh deployment trigger: 2026-12-06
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
  const [usingFallback, setUsingFallback] = useState(false);
  const [failed, setFailed] = useState(false);
  if (failed) return <span className="catalogue-placeholder" role="img" aria-label={style.name}><Scissors /><small>{style.name}</small></span>;

  const githubImageFallback = style.image.startsWith('/images/teeru/')
    ? 'https://raw.githubusercontent.com/nagendra353/teeru-salon-collective/main/public' + style.image
    : undefined;
  const fallback = CATALOGUE_SHEET_URLS[style.image] || githubImageFallback;
  const source = usingFallback && fallback ? fallback : style.image || audiencePortrait(style);
  const sheetPosition = /^([\\d.]+%) (0%|100%)$/.exec(style.imagePosition);
  const handleImageError = () => {
    if (!usingFallback && fallback && fallback !== source) setUsingFallback(true);
    else setFailed(true);
  };

  if (sheetPosition) {
    const column = Math.round(Number.parseFloat(sheetPosition[1]) / 33.33);
    const row = sheetPosition[2] === '100%' ? 1 : 0;
    return <span className="catalogue-photo catalogue-photo-sheet" role="img" aria-label={style.name}>
      <img
        className="catalogue-photo-sheet-image"
        src={source}
        loading="lazy"
        alt={style.name}
        onError={handleImageError}
        style={{
          width: '400%',
          height: '200%',
          maxWidth: 'none',
          left: '-' + (column * 100) + '%',
          top: '-' + (row * 100) + '%',
          objectFit: 'fill'
        }}
      />
    </span>;
  }

  return <img className="catalogue-photo" src={source} loading="lazy" alt={style.name}
    style={{ objectFit: 'contain', objectPosition: style.imagePosition || 'center' }}
    onError={handleImageError} />;
}

export function StyleCatalogue({ styles, selectedId, onSelect }: CatalogueProps) {
  return <div className="teeru-catalogue"><div className="catalogue-grid">{styles.map(style => (
    <Button variant="ghost" key={style.id} aria-pressed={selectedId === style.id} onClick={() => onSelect?.(style)} className="catalogue-card">
      <CataloguePhoto style={style} />
      <span className="catalogue-copy"><strong>{style.name}</strong><span>{style.category}</span>{selectedId === style.id && <Check className="text-primary" aria-label="Selected" />}</span>
    </Button>
  ))}</div></div>;
}
