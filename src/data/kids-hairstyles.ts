export type KidsStyle = {
  id: string;
  name: string;
  category: string;
  description: string;
  image: string;
  imagePosition: string;
};

const categories: Record<string, string[]> = {
  "School Boys": ["Classic Crew Cut", "Short Side Part", "Caesar Cut", "Ivy League", "Low Taper", "Textured Crop", "Regulation Cut", "Short Fringe"],
  "School Girls": ["Classic Bob", "Shoulder-Length Layers", "Straight Cut", "Long Layers", "Half-Up Ponytail", "Twin Braids", "Simple Plait", "Low Ponytail"],
  "Toddler Boys": ["Baby Crop", "Soft Buzz Cut", "Rounded Scissor Cut", "Short Fringe", "Mini Crew Cut", "Gentle Taper"],
  "Toddler Girls": ["Baby Bob", "Short Layers", "Soft Pixie", "Mini Ponytail", "Two Small Pigtails", "Simple Bob with Fringe", "Short Plait", "Soft Fringe Bob"],
  "Modern Boys": ["Textured Crop", "Mini Quiff", "Curly Top", "Messy Fringe", "Soft Mohawk", "Two Block", "Short Curtains", "Low Fade"],
  "Modern Girls": ["Layered Bob", "Curtain Bangs", "Butterfly Layers", "Soft Shag", "Wavy Lob", "Wispy Fringe", "Braided Half-Up", "Short Wolf Cut"],
  "Curly and Textured Boys": ["Curly Crop", "Curly Top Fade", "Short Afro", "Coiled Curls", "Curly Fringe", "Tapered Curls", "Wavy Crop", "Natural Curls"],
  "Curly and Textured Girls": ["Curly Bob", "Curly Layers", "Natural Curls", "Braided Curls", "Puff Ponytail", "Short Afro", "Curly Fringe", "Coiled Pigtails"],
  "Active and Sports": ["Short Buzz Cut", "Crew Cut", "High and Tight", "Short Bob", "Braided Ponytail", "High Ponytail", "Cornrows", "Tight Braid"],
  "Festival and Celebration": ["Side-Swept Hair", "Festive Braids", "Floral Ponytail", "Curled Bob", "Traditional Plait", "Mini Bun", "Decorative Braid", "Half-Up Curls"],
  "Traditional Styles": ["Classic Bowl Cut", "Centre-Parted Hair", "Simple Plait", "Twin Braids", "Low Bun", "Long Straight Cut", "Traditional Fringe", "Neat Side Part"],
  "Teen Styles": ["French Crop", "Mid Fade", "Curtain Hair", "Textured Quiff", "Wolf Cut", "Layered Lob", "Curtain Bangs", "Korean Bob"]
};

const files = ["school-boys", "school-girls", "toddler-boys", "toddler-girls", "modern-boys", "modern-girls", "curly-textured-boys", "curly-textured-girls", "active-sports", "festival-celebration", "traditional-styles", "teen-styles"];

const schoolBoysFiles: Record<string, string> = {
  "Classic Crew Cut": "classic-crew-cut",
  "Short Side Part": "short-side-part",
  "Caesar Cut": "caesar-cut",
  "Ivy League": "ivy-league",
  "Low Taper": "low-taper",
  "Textured Crop": "textured-crop",
  "Regulation Cut": "regulation-cut",
  "Short Fringe": "short-fringe"
};

const schoolGirlsFiles: Record<string, string> = {
  "Classic Bob": "classic-bob.jpg",
  "Shoulder-Length Layers": "shoulder-length-layers.jpg",
  "Straight Cut": "straight-cut.jpg",
  "Long Layers": "long-layers.jpg",
  "Half-Up Ponytail": "half-up-ponytail.jpg",
  "Twin Braids": "twin-braids.jpg",
  "Simple Plait": "simple-plait.jpg",
  "Low Ponytail": "low-ponytail.jpg"
};

const toddlerBoysFiles: Record<string, string> = {
  "Baby Crop": "baby-crop",
  "Soft Buzz Cut": "soft-buzz-cut",
  "Rounded Scissor Cut": "rounded-scissor-cut",
  "Short Fringe": "short-fringe",
  "Mini Crew Cut": "mini-crew-cut",
  "Gentle Taper": "gentle-taper"
};

const toddlerGirlsFiles: Record<string, string> = {
  "Baby Bob": "baby-bob",
  "Short Layers": "short-layers",
  "Soft Pixie": "soft-pixie",
  "Mini Ponytail": "mini-ponytail",
  "Two Small Pigtails": "two-small-pigtails",
  "Simple Bob with Fringe": "simple-bob-with-fringe",
  "Short Plait": "short-plait",
  "Soft Fringe Bob": "soft-fringe-bob"
};

const modernBoysFiles: Record<string, string> = {
  "Textured Crop": "textured-crop",
  "Mini Quiff": "mini-quiff",
  "Curly Top": "curly-top",
  "Messy Fringe": "messy-fringe",
  "Soft Mohawk": "soft-mohawk",
  "Two Block": "two-block",
  "Short Curtains": "short-curtains",
  "Low Fade": "low-fade"
};

const modernGirlsFiles: Record<string, string> = {
  "Layered Bob": "layered-bob",
  "Curtain Bangs": "curtain-bangs",
  "Butterfly Layers": "butterfly-layers",
  "Soft Shag": "soft-shag",
  "Wavy Lob": "wavy-lob",
  "Wispy Fringe": "wispy-fringe",
  "Braided Half-Up": "braided-half-up",
  "Short Wolf Cut": "short-wolf-cut"
};

const festivalCelebrationFiles: Record<string, string> = {
  "Side-Swept Hair": "side-swept-hair",
  "Festive Braids": "festive-braids",
  "Floral Ponytail": "floral-ponytail",
  "Curled Bob": "curled-bob",
  "Traditional Plait": "traditional-plait",
  "Mini Bun": "mini-bun",
  "Decorative Braid": "decorative-braid",
  "Half-Up Curls": "half-up-curls"
};

const traditionalStylesFiles: Record<string, string> = {
  "Classic Bowl Cut": "classic-bowl-cut",
  "Centre-Parted Hair": "centre-parted-hair",
  "Simple Plait": "simple-plait",
  "Twin Braids": "twin-braids",
  "Low Bun": "low-bun",
  "Long Straight Cut": "long-straight-cut",
  "Traditional Fringe": "traditional-fringe",
  "Neat Side Part": "neat-side-part"
};

const teenStylesFiles: Record<string, string> = {
  "French Crop": "french-crop",
  "Mid Fade": "mid-fade",
  "Curtain Hair": "curtain-hair",
  "Textured Quiff": "textured-quiff",
  "Wolf Cut": "wolf-cut",
  "Layered Lob": "layered-lob",
  "Curtain Bangs": "curtain-bangs",
  "Korean Bob": "korean-bob"
};

const activeSportsFiles: Record<string, string> = {
  "Short Buzz Cut": "short-buzz-cut",
  "Crew Cut": "crew-cut",
  "High and Tight": "high-and-tight",
  "Short Bob": "short-bob",
  "Braided Ponytail": "braided-ponytail",
  "High Ponytail": "high-ponytail",
  "Cornrows": "cornrows",
  "Tight Braid": "tight-braid"
};

const curlyTexturedBoysFiles: Record<string, string> = {
  "Curly Crop": "curly-crop",
  "Curly Top Fade": "curly-top-fade",
  "Short Afro": "short-afro",
  "Coiled Curls": "coiled-curls",
  "Curly Fringe": "curly-fringe",
  "Tapered Curls": "tapered-curls"
};

const curlyGirlsFiles: Record<string, string> = {
  "Curly Bob": "curly-bob",
  "Curly Layers": "curly-layers",
  "Natural Curls": "natural-curls",
  "Braided Curls": "braided-curls",
  "Puff Ponytail": "puff-ponytail",
  "Short Afro": "short-afro",
  "Curly Fringe": "curly-fringe",
  "Coiled Pigtails": "coiled-pigtails"
};

export const KIDS_STYLE_CATALOGUE: KidsStyle[] = Object.entries(categories).flatMap(([category, names], categoryIndex) =>
  names.map((name, styleIndex) => {
    let image = "/images/optimized/teeru/kids/" + files[categoryIndex] + ".jpg";
    let imagePosition = (styleIndex % 4 * 33.33) + "% " + (styleIndex < 4 ? "0%" : "100%");

    if (category === "School Boys") {
      image = "/images/optimized/teeru/kids/school-boys/" + schoolBoysFiles[name] + ".jpg";
      imagePosition = "center center";
    } else if (category === "School Girls") {
      image = "/images/optimized/teeru/kids/school-girls/" + schoolGirlsFiles[name];
      imagePosition = "center center";
    } else if (category === "Toddler Boys") {
      image = "/images/optimized/teeru/kids/toddler-boys/" + toddlerBoysFiles[name] + ".jpg";
      imagePosition = "center center";
    } else if (category === "Toddler Girls") {
      image = "/images/optimized/teeru/kids/toddler-girls/" + toddlerGirlsFiles[name] + ".jpg";
      imagePosition = "center center";
    } else if (category === "Modern Boys") {
      image = "/images/optimized/teeru/kids/modern-boys/" + modernBoysFiles[name] + ".jpg";
      imagePosition = "center center";
    } else if (category === "Modern Girls") {
      image = "/images/optimized/teeru/kids/modern-girls/" + modernGirlsFiles[name] + ".jpg";
      imagePosition = "center center";
    } else if (category === "Festival and Celebration") {
      image = "/images/optimized/teeru/kids/festival-celebration/" + festivalCelebrationFiles[name] + ".jpg";
      imagePosition = "center center";
    } else if (category === "Traditional Styles") {
      image = "https://raw.githubusercontent.com/nagendra353/teeru-salon-collective/main/public/images/optimized/teeru/kids/traditional-styles/" + traditionalStylesFiles[name] + ".jpg";
      imagePosition = "center center";
    } else if (category === "Teen Styles") {
      image = "https://raw.githubusercontent.com/nagendra353/teeru-salon-collective/main/public/images/optimized/teeru/kids/teen-styles/" + teenStylesFiles[name] + ".jpg";
      imagePosition = "center center";
    } else if (category === "Active and Sports") {
      image = "/images/optimized/teeru/kids/active-sports/" + activeSportsFiles[name] + ".jpg";
      imagePosition = "center center";
    } else if (category === "Curly and Textured Boys") {
      image = "/images/optimized/teeru/kids/curly-textured-boys/" + curlyTexturedBoysFiles[name] + ".jpg";
      imagePosition = "center center";
    } else if (category === "Curly and Textured Girls") {
      image = "/images/optimized/teeru/kids/curly-textured-girls/" + curlyGirlsFiles[name] + ".jpg";
      imagePosition = "center center";
    }

    return {
      id: (category + "-" + name).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name,
      category,
      description: name + " age-appropriate style reference for Teeru.",
      image,
      imagePosition
    };
  })
);
