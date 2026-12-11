// The shop's demo catalog: invented sculptors and models, nothing real.
export const creators = {
  saltmarsh: { name: "Saltmarsh Forge", followers: "12.4k", models: 86, blurb: "Drowned knights, reef horrors and sunken ruins, sculpted on the Norfolk coast.", next: "The Gilded Reef, 12 March" },
  emberwright: { name: "Emberwright Studio", followers: "8.1k", models: 54, blurb: "Volcanic dwarves, forge-temples and very large hammers.", next: "Cinderhold Gate, 2 April" },
  quillmoss: { name: "Quillmoss & Daughters", followers: "21.9k", models: 140, blurb: "Cosy taverns, market stalls and every barrel you will ever need.", next: "Harvest Fair props, 20 March" },
  latticeworks: { name: "Latticeworks", followers: "5.6k", models: 31, blurb: "Functional prints: dice towers, card trays and printer upgrades.", next: "Modular paint rack v3, 1 April" },
};

// art: the motif drawn for the render; hue: the render's tint.
export const models = [
  { id: "drowned-knight", name: "Drowned Knight Captain", creator: "saltmarsh", cat: "minis", art: "knight", hue: 200, price: 14, rating: 4.8, reviews: 210, scale: "32 mm", supports: true, game: "Fantasy skirmish", printer: "Resin", isNew: true, set: "Sunken Crypt" },
  { id: "reef-horror", name: "Reef Horror", creator: "saltmarsh", cat: "minis", art: "beast", hue: 170, price: 18, rating: 4.9, reviews: 96, scale: "32 mm", supports: true, game: "Fantasy skirmish", printer: "Resin", isNew: true, set: "Sunken Crypt" },
  { id: "sunken-crypt", name: "Sunken Crypt Terrain Set", creator: "saltmarsh", cat: "terrain", art: "crypt", hue: 210, price: 29, was: 36, rating: 4.7, reviews: 402, scale: "32 mm", supports: true, game: "Dungeon crawl", printer: "Filament", isNew: true, set: "Sunken Crypt" },
  { id: "barnacle-pillars", name: "Barnacled Pillars", creator: "saltmarsh", cat: "terrain", art: "pillar", hue: 190, price: 6, rating: 4.6, reviews: 58, scale: "32 mm", supports: false, game: "Dungeon crawl", printer: "Filament", set: "Sunken Crypt" },
  { id: "forge-priest", name: "Forge-Priest of Cinderhold", creator: "emberwright", cat: "minis", art: "dwarf", hue: 35, price: 12, rating: 4.8, reviews: 144, scale: "28 mm", supports: true, game: "Fantasy skirmish", printer: "Resin", isNew: true },
  { id: "anvil-golem", name: "Anvil Golem", creator: "emberwright", cat: "minis", art: "golem", hue: 25, price: 22, rating: 4.9, reviews: 77, scale: "75 mm", supports: true, game: "Display", printer: "Resin" },
  { id: "lava-bridge", name: "Lava Bridge", creator: "emberwright", cat: "terrain", art: "bridge", hue: 20, price: 9, rating: 4.4, reviews: 39, scale: "28 mm", supports: false, game: "Dungeon crawl", printer: "Filament" },
  { id: "tavern-kit", name: "The Crooked Flagon Tavern", creator: "quillmoss", cat: "terrain", art: "tavern", hue: 60, price: 32, rating: 5.0, reviews: 611, scale: "32 mm", supports: false, game: "Roleplaying", printer: "Filament" },
  { id: "market-stalls", name: "Harvest Market Stalls", creator: "quillmoss", cat: "props", art: "stall", hue: 80, price: 8, rating: 4.7, reviews: 133, scale: "32 mm", supports: false, game: "Roleplaying", printer: "Filament", isNew: true },
  { id: "barrel-pack", name: "Barrels, Crates & Sacks", creator: "quillmoss", cat: "props", art: "barrel", hue: 50, price: 4, rating: 4.9, reviews: 1290, scale: "32 mm", supports: false, game: "Roleplaying", printer: "Filament" },
  { id: "innkeeper", name: "Innkeeper Marla", creator: "quillmoss", cat: "minis", art: "keeper", hue: 40, price: 7, rating: 4.8, reviews: 88, scale: "32 mm", supports: true, game: "Roleplaying", printer: "Resin" },
  { id: "dice-tower", name: "Clockwork Dice Tower", creator: "latticeworks", cat: "props", art: "tower", hue: 270, price: 11, rating: 4.9, reviews: 342, scale: "Life size", supports: false, game: "Any", printer: "Filament", collection: "print" },
  { id: "card-vault", name: "Card Vault Deck Box", creator: "latticeworks", cat: "props", art: "box", hue: 250, price: 6, rating: 4.6, reviews: 120, scale: "Life size", supports: false, game: "Any", printer: "Filament", collection: "print", isNew: true },
  { id: "spool-arm", name: "Silent Spool Arm", creator: "latticeworks", cat: "printers", art: "spool", hue: 175, price: 5, rating: 4.7, reviews: 260, scale: "Life size", supports: false, game: "—", printer: "Filament", collection: "print", isNew: true },
  { id: "resin-rack", name: "Resin Vat Drip Rack", creator: "latticeworks", cat: "printers", art: "rack", hue: 160, price: 7, rating: 4.5, reviews: 74, scale: "Life size", supports: false, game: "—", printer: "Resin", collection: "print", isNew: true },
  { id: "paint-rack", name: "Modular Paint Rack", creator: "latticeworks", cat: "printers", art: "paint", hue: 300, price: 9, was: 12, rating: 4.8, reviews: 198, scale: "Life size", supports: false, game: "—", printer: "Filament", collection: "print", isNew: true },
];

export const categories = [
  { id: "minis", label: "Miniatures" },
  { id: "terrain", label: "Terrain" },
  { id: "props", label: "Props and dice towers" },
  { id: "printers", label: "Printer upgrades" },
];

export const files = (m) => [
  [`${m.id}-presupported.stl`, "STL", "84 MB"],
  [`${m.id}-unsupported.stl`, "STL", "61 MB"],
  [`${m.id}.3mf`, "3MF", "22 MB"],
  [`${m.id}-print-guide.pdf`, "PDF", "3 MB"],
];

export const printSettings = (m) => m.printer === "Resin"
  ? [["Layer height", "0.05 mm"], ["Tilt", "35°"], ["Supports", m.supports ? "41, light" : "none"], ["Print time", "3 h 10 min"]]
  : [["Layer height", "0.16 mm"], ["Nozzle", "0.4 mm"], ["Infill", "15% gyroid"], ["Print time", "6 h 40 min"]];

export const reviews = [
  { who: "Rook & Raven", stars: 5, text: "Printed first time on a budget resin printer. The supports snap off clean." },
  { who: "dm_wednesday", stars: 5, text: "My players gasped. Scenic base is gorgeous." },
  { who: "filament_fern", stars: 4, text: "Needed a brim on filament, otherwise superb." },
];

export const LICENCE = { personal: 1, commercial: 39 / 14 };
export const price = (m, licence = "personal") => licence === "commercial" ? Math.max(29, Math.round(m.price * 2.8)) : m.price;
export const byId = (id) => models.find((m) => m.id === id);
