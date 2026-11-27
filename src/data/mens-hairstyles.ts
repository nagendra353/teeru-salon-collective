/** Curated men's hairstyle library for the TEERU AI preview. */
export const MEN_STYLE_CATEGORIES = [
  "Short & Classic",
  "Fade & Taper",
  "Medium Length",
  "Long Hairstyles",
  "Curly & Textured",
  "Vintage & Statement",
] as const;

export type MenStyleCategory = (typeof MEN_STYLE_CATEGORIES)[number];
export interface MenHairstyle {
  id: string;
  name: string;
  note: string;
  hue: number;
  category: MenStyleCategory;
}

const style = (id: string, name: string, category: MenStyleCategory, note: string, hue = 30): MenHairstyle =>
  ({ id, name, category, note, hue });

export const MEN_HAIRSTYLES: MenHairstyle[] = [
  // Short & Classic
  style("buzz", "Buzz Cut", "Short & Classic", "Uniform, close-cropped length all over", 40),
  style("crew-cut", "Crew Cut", "Short & Classic", "Short sides with a slightly longer top", 35),
  style("caesar-cut", "Caesar Cut", "Short & Classic", "Short, horizontal fringe with textured top", 30),
  style("french-crop", "French Crop", "Short & Classic", "Textured top with a defined forward fringe", 25),
  style("textured-crop", "Textured Crop", "Short & Classic", "Choppy layers for a natural, matte finish", 32),
  style("ivy-league", "Ivy League", "Short & Classic", "Neat, longer crew cut with a side part", 38),
  style("butch-cut", "Butch Cut", "Short & Classic", "Even, very short clipper cut", 42),
  style("regulation-cut", "Regulation Cut", "Short & Classic", "Traditional short sides and tidy side sweep", 34),

  // Fade & Taper
  style("skin-fade", "Skin Fade", "Fade & Taper", "Sides fade down to bare skin", 28),
  style("high-fade", "High Fade", "Fade & Taper", "Fade begins high above the temples", 29),
  style("mid-fade", "Mid Fade", "Fade & Taper", "Balanced fade around the middle of the sides", 30),
  style("low-fade", "Low Fade", "Fade & Taper", "Subtle fade close to the ears and neckline", 31),
  style("taper-fade", "Taper Fade", "Fade & Taper", "Gradual blend around sideburns and neckline", 32),
  style("drop-fade", "Drop Fade", "Fade & Taper", "Fade curves down behind the ear", 33),
  style("burst-fade", "Burst Fade", "Fade & Taper", "Rounded fade around the ear", 34),
  style("shadow-fade", "Shadow Fade", "Fade & Taper", "Soft, dark blend without a skin finish", 35),
  style("temple-fade", "Temple Fade", "Fade & Taper", "Focused fade at the temples and sideburns", 36),
  style("bald-fade", "Bald Fade", "Fade & Taper", "Very close fade blended to the scalp", 37),
  style("high-taper", "High Taper", "Fade & Taper", "Clean taper starting higher at the temples", 38),
  style("low-taper", "Low Taper", "Fade & Taper", "Discreet taper around the ears and neckline", 39),

  // Medium Length
  style("quiff", "Quiff", "Medium Length", "Lifted front styled up and back", 24),
  style("textured-quiff", "Textured Quiff", "Medium Length", "Airy volume with separated texture", 25),
  style("pompadour", "Pompadour", "Medium Length", "Prominent volume swept up and back", 26),
  style("side-part", "Side Part", "Medium Length", "Defined part with a polished side sweep", 27),
  style("comb-over", "Comb Over", "Medium Length", "Longer top combed neatly to one side", 28),
  style("slick-back", "Slick Back", "Medium Length", "Hair smoothly directed away from the face", 29),
  style("textured-fringe", "Textured Fringe", "Medium Length", "Loose textured fringe across the forehead", 30),
  style("messy-hair", "Messy Hair", "Medium Length", "Relaxed, deliberately undone texture", 31),
  style("bro-flow", "Bro Flow", "Medium Length", "Medium-length hair swept naturally back", 32),
  style("middle-part", "Middle Part", "Medium Length", "Balanced centre part with soft movement", 33),
  style("curtains", "Curtains", "Medium Length", "Face-framing centre-parted sections", 34),
  style("modern-mullet", "Modern Mullet", "Medium Length", "Shorter front with a longer textured back", 35),

  // Long Hairstyles
  style("shoulder-length", "Shoulder-Length Hair", "Long Hairstyles", "Length falls around the shoulders", 20),
  style("long-layers", "Long Layers", "Long Hairstyles", "Layered lengths for movement and shape", 21),
  style("man-bun", "Man Bun", "Long Hairstyles", "Long hair gathered into a bun", 22),
  style("top-knot", "Top Knot", "Long Hairstyles", "Hair tied into a knot high on the crown", 23),
  style("ponytail", "Ponytail", "Long Hairstyles", "Long hair secured behind the head", 24),
  style("slicked-back-long", "Slicked-Back Long Hair", "Long Hairstyles", "Long lengths styled smoothly backwards", 25),
  style("long-wavy", "Long Wavy Hair", "Long Hairstyles", "Loose waves through long lengths", 26),
  style("long-straight", "Long Straight Hair", "Long Hairstyles", "Smooth, straight hair worn long", 27),

  // Curly & Textured
  style("curly-top-fade", "Curly Top Fade", "Curly & Textured", "Defined curls above closely faded sides", 40),
  style("curly-fringe", "Curly Fringe", "Curly & Textured", "Natural curls falling forward over the forehead", 41),
  style("afro", "Afro", "Curly & Textured", "Full rounded natural curl silhouette", 42),
  style("short-afro", "Short Afro", "Curly & Textured", "Compact, evenly shaped natural curls", 43),
  style("textured-waves", "Textured Waves", "Curly & Textured", "Soft waves with visible natural texture", 44),
  style("perm", "Perm", "Curly & Textured", "All-over permanent-looking curls", 45),
  style("wavy-quiff", "Wavy Quiff", "Curly & Textured", "Wavy volume lifted at the front", 46),
  style("coiled-curls", "Coiled Curls", "Curly & Textured", "Tight, defined coils with natural volume", 47),

  // Vintage & Statement
  style("flat-top", "Flat Top", "Vintage & Statement", "Upright sides with a level, flat top", 15),
  style("faux-hawk", "Faux Hawk", "Vintage & Statement", "Central ridge with shorter blended sides", 16),
  style("mohawk", "Mohawk", "Vintage & Statement", "Distinct strip of longer hair through the centre", 17),
  style("shag-haircut", "Shag Haircut", "Vintage & Statement", "Layered, choppy shape with lived-in texture", 18),
];
