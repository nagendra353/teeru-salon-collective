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
    'Classic Side Part':'sleek-side-part.png','Slick Back':'professional-slick-back.png','Ivy League':'ivy-league.png','Modern Comb Over':'formal-comb-over.png',
    'Executive Contour':'executive-contour.png','Side Swept':'classic-taper.png','Pompadour':'short-pompadour.png','Business Cut':'business-crop.png'
  },
  'Military Inspired': {
    'Buzz Cut':'buzz-cut.png','High and Tight':'high-and-tight.png','Regulation Cut':'regulation-cut.png','Flat Top':'flat-top.png',
    'Crew Cut':'crew-cut.png','Induction Cut':'induction-cut.png','Burr Cut':'burr-cut.png','High Fade':'high-fade.png'
  },
  'Long and Expressive': {
    'Shoulder-Length Hair':'shoulder-length-hair.png','Long Layers':'long-layers.png','Man Bun':'man-bun.png','Top Knot':'top-knot.png',
    'Ponytail':'ponytail.png','Long Wavy Hair':'long-wavy-hair.png','Long Straight Hair':'long-straight-hair.png','Shag Haircut':'shag-haircut.png'
  },
  'Traditional and Conservative': {
    'Classic Scissor Cut':'classic-scissor-cut.png','Short Side Part':'short-side-part.png','Regular Haircut':'regular-haircut.png','Tapered Crew Cut':'tapered-crew-cut.png',
    'Neat Fringe':'neat-fringe.png','Short Caesar':'short-caesar.png','Classic Brush Up':'classic-brush-up.png','Business Cut':'business-cut.png'
  },
  'Statement and Fashion': {
    'Mohawk':'mohawk.png','Faux Hawk':'faux-hawk.png','Skin Fade':'skin-fade.png','Burst Fade':'burst-fade.png',
    'Design Fade':'design-fade.png','Platinum Crop':'platinum-crop.png','Disconnected Undercut':'disconnected-undercut.png','Dyed Fringe':'dyed-fringe.png'
  },
};
export const MEN_STYLE_CATALOGUE: MenStyle[] = Object.entries(items).flatMap(([category, names]) => names.map((name, index) => ({ id: (category + "-" + name).toLowerCase().replace(/[^a-z0-9]+/g,'-'), name, category, description: name + ' style reference for Teeru salon discovery.', image: 'https://raw.githubusercontent.com/nagendra353/teeru-salon-collective/main/public/images/teeru/men/' + categoryFolders[category] + '/' + (individualFiles[category]?.[name] ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png'),
      imagePosition: 'center center' })));

