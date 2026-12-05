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
const files = ['formal-professional','military-inspired','police-uniformed','modern-gen-z','casual-everyday','smart-casual','curly-textured','long-expressive','traditional-conservative','statement-fashion'];
const individualFiles: Record<string, Record<string, string>> = {
  'Formal and Professional': {
    'Classic Side Part':'sleek-side-part.png','Slick Back':'professional-slick-back.png','Ivy League':'ivy-league.png','Modern Comb Over':'formal-comb-over.png',
    'Executive Contour':'executive-contour.png','Side Swept':'classic-taper.png','Pompadour':'short-pompadour.png','Business Cut':'business-crop.png'
  },
  'Military Inspired': {
    'Buzz Cut':'buzz-cut.png','High and Tight':'high-and-tight.png','Regulation Cut':'regulation-cut.png','Flat Top':'flat-top.png',
    'Crew Cut':'crew-cut.png','Induction Cut':'induction-cut.png','Burr Cut':'burr-cut.png','High Fade':'high-fade.png'
  }
};
export const MEN_STYLE_CATALOGUE: MenStyle[] = Object.entries(items).flatMap(([category, names], categoryIndex) => names.map((name, index) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g,'-'), name, category, description: name + ' style reference for Teeru salon discovery.', image: individualFiles[category]?.[name]
        ? '/images/teeru/men/' + files[categoryIndex] + '/' + individualFiles[category][name]
        : '/images/teeru/men/' + files[categoryIndex] + '.png',
      imagePosition: 'center center' })));

