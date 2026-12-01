import { Scissors, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CATALOGUE_SHEET_URLS } from '@/data/catalogue-assets';
import './catalogue.css';

export interface CatalogueStyle { id: string; name: string; category: string; description: string; image: string; imagePosition: string }
export interface CatalogueProps { styles: CatalogueStyle[]; selectedId?: string | null; onSelect?: (style: CatalogueStyle) => void }

export function StyleCatalogue({ styles, selectedId, onSelect }: CatalogueProps) {
  return <div className="teeru-catalogue"><div className="catalogue-grid">{styles.map(style => {
    const sheet = CATALOGUE_SHEET_URLS[style.image] ?? style.image;
    return <Button variant="ghost" key={style.id} aria-pressed={selectedId === style.id} onClick={() => onSelect?.(style)} className="catalogue-card">
      {sheet ? <span className="catalogue-photo" role="img" aria-label={style.name} style={{ backgroundImage: `url(${sheet})`, backgroundPosition: style.imagePosition, backgroundSize: '400% 200%', backgroundRepeat: 'no-repeat', backgroundPositionX: style.imagePosition.split(' ')[0], backgroundPositionY: style.imagePosition.split(' ')[1] }} /> : <span className="catalogue-placeholder" aria-hidden="true"><Scissors /></span>}
      <span className="catalogue-copy"><strong>{style.name}</strong><span>{style.category}</span>{selectedId === style.id && <Check className="text-primary" aria-label="Selected" />}</span>
    </Button>;
  })}</div></div>;
}
