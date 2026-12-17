export type MenStyle = { id: string; name: string; category: string; description: string; image: string; imagePosition: string };
const items: Record<string,string[]> = {
  'Formal and Professional': ['Classic Side Part','Slick Back','Ivy League','Modern Comb Over','Executive Contour','Side Swept','Pompadour','Business Cut'],
  'Military Inspired': ['Buzz Cut','High and Tight','Regulation Cut','Flat Top','Crew Cut','Induction Cut','Burr Cut','High Fade'],
  'Police and Uniformed Services': ['Regulation Side Part','Short Back and Sides','Buzz Cut','Taper Fade','Crew Cut','Military Crop','Flat Top','Neat Caesar'],
  'Modern Gen Z': ['Textured Crop','French Crop','Curtains','Modern Mullet','Wolf Cut','Burst Fade','Textured Fringe','Edgar Cut'],
  'Casual Everyday': ['Messy Hair','Low Taper','Textured Crop','Caesar Cut','Short Quiff','Side Swept','Bro Flow','Medium Layers'],
  'Smart Casual': ['Textured Quiff','Mid Fade','Side Part Fade','Slick Back','Pompadour','Ivy League','Modern Comb Over','Tapered Pompadour'],
  'Curly and Textured': ['Curly Top Fade','Curly Fringe','Short Afro','Coiled Curls','Curly Crop','Curly Shag','Wavy Quiff','Textured Waves'],
  'Long and Expressive': ['Shoulder-Length Hair','Long Layers','Man Bun','Top Knot','Ponytail','Long Wavy Hair','Long Straight Hair','Shag Haircut'],
  'Traditional and Conservative': ['Classic Scissor Cut','Short Side Part','Regular Haircut','Tapered Crew Cut','Neat Fringe','Short Caesar','Classic Brush Up','Business Cut'],
  'Statement and Fashion': ['Mohawk','Faux Hawk','Skin Fade','Burst Fade','Design Fade','Platinum Crop','Disconnected Undercut','Dyed Fringe']
};
const categoryFolders: Record<string, string> = {
  'Formal and Professional': 'formal-professional',
  'Military Inspired': 'military-inspired',
  'Police and Uniformed Services': 'police-uniformed',
  'Modern Gen Z': 'modern-gen-z',
  'Casual Everyday': 'casual-everyday',
  'Smart Casual': 'smart-casual',
  'Curly and Textured': 'curly-textured',
  'Long and Expressive': 'long-expressive',
  'Traditional and Conservative': 'traditional-conservative',
  'Statement and Fashion': 'statement-fashion'
};
const individualFiles: Record<string, Record<string, string>> = {
  'Formal and Professional': {
    'Classic Side Part':'sleek-side-part.jpg','Slick Back':'professional-slick-back.jpg','Ivy League':'ivy-league.jpg','Modern Comb Over':'formal-comb-over.jpg',
    'Executive Contour':'executive-contour.jpg','Side Swept':'classic-taper.jpg','Pompadour':'short-pompadour.jpg','Business Cut':'business-crop.jpg'
  },
  'Military Inspired': {
    'Buzz Cut':'buzz-cut.jpg','High and Tight':'high-and-tight.jpg','Regulation Cut':'regulation-cut.jpg','Flat Top':'flat-top.jpg',
    'Crew Cut':'crew-cut.jpg','Induction Cut':'induction-cut.jpg','Burr Cut':'burr-cut.jpg','High Fade':'high-fade.jpg'
  },
  'Long and Expressive': {
    'Shoulder-Length Hair':'shoulder-length-hair.jpg','Long Layers':'long-layers.jpg','Man Bun':'man-bun.jpg','Top Knot':'top-knot.jpg',
    'Ponytail':'ponytail.jpg','Long Wavy Hair':'long-wavy-hair.jpg','Long Straight Hair':'long-straight-hair.jpg','Shag Haircut':'shag-haircut.jpg'
  },
  'Traditional and Conservative': {
    'Classic Scissor Cut':'classic-scissor-cut.jpg','Short Side Part':'short-side-part.jpg','Regular Haircut':'regular-haircut.jpg','Tapered Crew Cut':'tapered-crew-cut.jpg',
    'Neat Fringe':'neat-fringe.jpg','Short Caesar':'short-caesar.jpg','Classic Brush Up':'classic-brush-up.jpg','Business Cut':'business-cut.jpg'
  },
  'Statement and Fashion': {
    'Mohawk':'mohawk.jpg','Faux Hawk':'faux-hawk.jpg','Skin Fade':'skin-fade.jpg','Burst Fade':'burst-fade.jpg',
    'Design Fade':'design-fade.jpg','Platinum Crop':'platinum-crop.jpg','Disconnected Undercut':'disconnected-undercut.jpg','Dyed Fringe':'dyed-fringe.jpg'
  },
};
export const MEN_STYLE_CATALOGUE: MenStyle[] = Object.entries(items).flatMap(([category, names]) => names.map((name, index) => ({ id: (category + "-" + name).toLowerCase().replace(/[^a-z0-9]+/g,'-'), name, category, description: name + ' style reference for Teeru salon discovery.', image: 'https://raw.githubusercontent.com/nagendra353/teeru-salon-collective/main/public/images/optimized/teeru/men/' + categoryFolders[category] + '/' + (individualFiles[category]?.[name] ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.jpg'),
      imagePosition: 'center center' })));

