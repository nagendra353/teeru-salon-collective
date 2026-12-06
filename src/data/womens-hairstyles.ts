export type WomenStyle={id:string;name:string;category:string;description:string;image:string;imagePosition:string};
const categories:Record<string,string[]>= {
  "Formal and Professional":["Sleek Bob","Blunt Lob","Classic Shoulder-Length Cut","Low Bun","French Twist","Side-Parted Layers","Straight Blowout","Polished Ponytail"],
  "Military Inspired":["Regulation Pixie","Short Tapered Bob","Neat Crop","Short Layered Cut","Low Bun","Tight Ponytail","Shoulder-Length Uniform Cut","Neat Short Bob"],
  "Police and Uniformed Services":["Neat Bob","Short Pixie","Low Ponytail","Tight Braid","Low Bun","Layered Shoulder Cut","Side-Parted Crop","Regulation-Length Cut"],
  "Modern Gen Z":["Butterfly Cut","Wolf Cut","Shag Cut","Curtain Bangs","Bottleneck Bangs","Korean Layered Cut","Textured Bob","Two-Tone Bob"],
  "Casual Everyday":["Layered Lob","Medium Layers","Messy Bun","High Ponytail","Shoulder-Length Waves","Side Braid","Soft Shag","Curtain-Layered Cut"],
  "Smart Casual":["Soft Curls","Blowout Layers","Long Bob","Side-Swept Layers","Half-Up Style","Textured Ponytail","Feathered Cut","Collarbone Cut"],
  "Curly and Textured":["Curly Bob","Curly Shag","Defined Curls","Curly Layers","Natural Afro","Wash-and-Go Curls","Coily Pixie","Curly Fringe"],
  "Long and Elegant":["Long Layers","U-Cut","V-Cut","Beach Waves","Straight Long Hair","Braided Ponytail","Half-Up Waves","Long Curtain Layers"],
  "Traditional and Conservative":["Classic Long Layers","Straight Cut","Simple Bob","Centre-Parted Hair","Side-Parted Hair","Low Braid","Traditional Bun","Long U-Cut"],
  "Bridal and Festive":["Bridal Bun","Braided Bun","Floral Updo","Low Chignon","Fishtail Braid","Crown Braid","Voluminous Curls","Half-Up Bridal Waves"],
  "Short and Low-Maintenance":["Pixie Cut","French Bob","Blunt Bob","Textured Crop","Tapered Pixie","Graduated Bob","Boyish Crop","Short Feathered Cut"],
  "Statement and Fashion":["Undercut Bob","Wolf Cut","Razor Cut","Shaved Side","Asymmetrical Bob","Neon or Coloured Bob","Dramatic Layers","Micro Bangs"]};
const files=["formal-professional","military-inspired","police-uniformed","modern-gen-z","casual-everyday","smart-casual","curly-textured","long-elegant","traditional-conservative","bridal-festive","short-low-maintenance","statement-fashion"];
export const WOMEN_STYLE_CATALOGUE:WomenStyle[]=Object.entries(categories).flatMap(([category,names],ci)=>names.map((name,i)=>({id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-"),name,category,description:name+" style reference for Teeru salon discovery.",image: category === "Statement and Fashion"
  ? "https://raw.githubusercontent.com/nagendra353/teeru-salon-collective/main/public/images/teeru/women/statement-fashion/" + name.toLowerCase().replace(/[^a-z0-9]+/g,"-") + ".png"
  : category === "Traditional and Conservative"
    ? "https://raw.githubusercontent.com/nagendra353/teeru-salon-collective/main/public/images/teeru/women/traditional-conservative/" + name.toLowerCase().replace(/[^a-z0-9]+/g,"-") + ".png"
    : category === "Bridal and Festive"
      ? "https://raw.githubusercontent.com/nagendra353/teeru-salon-collective/main/public/images/teeru/women/bridal-festive/" + name.toLowerCase().replace(/[^a-z0-9]+/g,"-") + ".png"
      : category === "Short and Low-Maintenance"
        ? "https://raw.githubusercontent.com/nagendra353/teeru-salon-collective/main/public/images/teeru/women/short-low-maintenance/" + name.toLowerCase().replace(/[^a-z0-9]+/g,"-") + ".png"
        : "/images/teeru/women/" + files[ci] + ".png",
imagePosition: category === "Statement and Fashion" || category === "Traditional and Conservative" || category === "Bridal and Festive" || category === "Short and Low-Maintenance" ? "center center" : (i%4*33.33)+"% "+(i<4?"0%":"100%") : (i%4*33.33)+"% "+(i<4?"0%":"100%")})));


// Catalogue mapping version: traditional-bridal-short-individual-v3
