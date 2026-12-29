const slugify = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const CATEGORIES = [
  {
    "name": "Chain Pendants",
    "note": "layer them",
    "desc": "A fine chain with a pendant that rests just below the collarbone. Wear it alone, or layer it with a choker for a stacked look.",
    "details": "Adjustable chain with extender · Lobster clasp · Anti-tarnish gold-tone finish",
    "cover": "pendant-05"
  },
  {
    "name": "Chain Bracelets",
    "note": "wrist candy",
    "desc": "A lightweight, adjustable bracelet that stacks beautifully with a watch, a kada or three more of its friends.",
    "details": "Adjustable length · Lobster clasp · Anti-tarnish gold-tone finish",
    "cover": "bracelet-02"
  },
  {
    "name": "Stud Earrings",
    "note": "everyday sparkle",
    "desc": "Light enough to forget you’re wearing them — from first class to the last dance of the night.",
    "details": "Push-back closure · Lightweight · Anti-tarnish gold-tone finish",
    "cover": "earring-10"
  },
  {
    "name": "Hoop Earrings",
    "note": "bold & golden",
    "desc": "Sculpted hoops with a polished gold glow. Easy on, easy off, and impossible to stop wearing.",
    "details": "Hinged closure · Lightweight · Anti-tarnish gold-tone finish",
    "cover": "earring-04"
  },
  {
    "name": "Drop Earrings",
    "note": "made to sway",
    "desc": "Drops that move when you do — made to catch the light at weddings, festivals and everything in between.",
    "details": "Push-back closure · Lightweight · Anti-tarnish gold-tone finish",
    "cover": "earring2-09"
  }
].map((c) => {
  const slug = slugify(c.name);
  return { ...c, slug, href: "/category/" + slug };
});

// [name, category index, price in INR, image id]
const ITEMS = [
  ["Ruby Tulip Pendant Chain",0,230,"pendant-01"],
  ["Pearl Drop Pendant Chain",0,280,"pendant-02"],
  ["Layered Baroque Pearl Necklace",0,290,"pendant-03"],
  ["Emerald Herringbone Choker",0,360,"pendant-04"],
  ["Emerald Oval Halo Pendant",0,220,"pendant-05"],
  ["Golden Heart Lariat Necklace",0,280,"pendant-06"],
  ["Golden Star Pendant Chain",0,240,"pendant-07"],
  ["Turquoise Round Pendant Chain",0,220,"pendant-08"],
  ["Emerald Rectangle Halo Pendant",0,220,"pendant-09"],
  ["Teardrop Crystal Pendant Chain",0,220,"pendant-10"],
  ["Emerald Snake Chain Bracelet",1,190,"bracelet-01"],
  ["Black Clover Charm Bracelet",1,170,"bracelet-02"],
  ["Seashell & Starfish Charm Bracelet",1,300,"bracelet-03"],
  ["Infinity Chain Bracelet",1,220,"bracelet-04"],
  ["Butterfly Heart Charm Bracelet",1,240,"bracelet-05"],
  ["Heart Crystal Bow Bracelet",1,210,"bracelet-06"],
  ["Ruby Tulip Chain Bracelet",1,240,"bracelet-07"],
  ["Evil Eye Pearl Layered Bracelet",1,350,"bracelet-08"],
  ["Emerald Curb Chain Bracelet",1,320,"bracelet-09"],
  ["Black & Gold Clover Bracelet",1,230,"bracelet-10"],
  ["Open Heart Stud Earrings",2,120,"earring-01"],
  ["Black Clover Stud Earrings",2,100,"earring-03"],
  ["Textured Flower Pearl Studs",2,120,"earring-06"],
  ["Molten Gold Statement Studs",2,120,"earring-08"],
  ["Emerald Baguette Stud Earrings",2,220,"earring-09"],
  ["Spiral Sun Stud Earrings",2,120,"earring-10"],
  ["Crystal Cherry Stud Earrings",2,130,"earring2-05"],
  ["Oval Opal Enamel Stud Earrings",2,120,"earring2-06"],
  ["Twisted Rope Hoop Earrings",3,150,"earring-04"],
  ["Chunky Heart Hoop Earrings",3,150,"earring-05"],
  ["Hammered Crescent Hoop Earrings",3,150,"earring-07"],
  ["Melting Heart Drip Earrings",4,150,"earring-02"],
  ["Sunburst Pearl Drop Earrings",4,160,"earring2-01"],
  ["Colour Gem Drop Earrings",4,120,"earring2-02"],
  ["Pearl Crystal Chandelier Earrings",4,180,"earring2-03"],
  ["Silver Flower Threader Earrings",4,130,"earring2-04"],
  ["Pearl Tassel Long Earrings",4,180,"earring2-07"],
  ["Golden Spiral Rings Earrings",4,150,"earring2-08"],
  ["Red Cherry Drop Earrings",4,120,"earring2-09"],
  ["Petal Heart Drop Earrings",4,160,"earring2-10"],
];


export const products = ITEMS.map(([name, ci, price, id], i) => {
  const { name: cat, note, desc, details } = CATEGORIES[ci];
  const slug = slugify(name);
  return { id, i, name, slug, ci, cat, price, note, desc, details, img: "/products/" + id + ".jpg", href: "/product/" + slug };
});

export const byId = (id) => products.find((p) => p.id === id);
export const bySlug = (slug) => products.find((p) => p.slug === slug);
export const catBySlug = (slug) => CATEGORIES.findIndex((c) => c.slug === slug);
export const inCat = (ci) => products.filter((p) => p.ci === ci);
