import type { MenStyle } from './men-style-catalogue';
import './catalogue.css';
export function MenStyleCatalogue({ styles, onSelect }: { styles: MenStyle[]; onSelect?: (style: MenStyle) => void }) {
  return <section className='teeru-catalogue'><header><p className='eyebrow'>Teeru men’s styles</p><h2>Find the look that fits your day</h2><p>Browse styles by occasion, texture and personality.</p></header><div className='grid'>{styles.map(style => <button className='card' key={style.id} onClick={() => onSelect?.(style)}><span className='photo' role='img' aria-label={style.name} style={{backgroundImage:'url('+style.image+')',backgroundPosition:style.imagePosition}}/><span className='copy'><strong>{style.name}</strong><span>{style.category}</span><small>{style.description}</small></span></button>)}</div></section>;
}

