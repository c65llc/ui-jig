// Stand-in "renders": each model is drawn as a lit silhouette on a studio
// backdrop, so the demo needs no image files. Colours here are the render's,
// not the interface's, so they are plain values rather than tokens.
const shapes = {
  knight: `<path d="M100 38c-14 0-24 10-24 24v14h48V62c0-14-10-24-24-24z"/><rect x="82" y="66" width="36" height="5" rx="2" opacity=".5"/><path d="M70 84h60l8 60H62z"/><path d="M58 92l-14 48 10 3 16-42zM142 92l26 54-9 5-24-44z"/><rect x="150" y="60" width="5" height="96" rx="2" transform="rotate(14 150 60)"/>`,
  beast: `<path d="M40 150c10-50 40-86 70-86s54 30 58 62c-12-10-24-8-30 4-8-14-26-14-32 0-10-10-24-6-28 8-8-6-24-4-38 12z"/><circle cx="96" cy="92" r="5" opacity=".4"/><circle cx="118" cy="90" r="5" opacity=".4"/><path d="M60 70c-10-20-6-34 4-42 0 14 6 24 14 30zM150 66c14-18 12-32 4-40-2 14-8 22-16 30z"/>`,
  crypt: `<path d="M36 150V86l64-38 64 38v64z"/><path d="M84 150v-34a16 16 0 0132 0v34z" opacity=".35"/><rect x="26" y="146" width="148" height="8" rx="2"/>`,
  pillar: `<rect x="60" y="40" width="26" height="110" rx="4"/><rect x="112" y="64" width="26" height="86" rx="4"/><rect x="52" y="34" width="42" height="10" rx="3"/><rect x="104" y="58" width="42" height="10" rx="3"/><circle cx="70" cy="96" r="4" opacity=".4"/><circle cx="124" cy="110" r="5" opacity=".4"/>`,
  dwarf: `<circle cx="100" cy="60" r="18"/><path d="M82 66c0 26 8 40 18 40s18-14 18-40z" opacity=".75"/><path d="M70 96h60l6 54H64z"/><rect x="132" y="58" width="6" height="80" rx="2"/><rect x="122" y="50" width="26" height="16" rx="3"/>`,
  golem: `<rect x="66" y="36" width="68" height="40" rx="6"/><rect x="58" y="80" width="84" height="54" rx="8"/><rect x="34" y="84" width="22" height="50" rx="6"/><rect x="144" y="84" width="22" height="50" rx="6"/><rect x="70" y="136" width="22" height="18" rx="3"/><rect x="108" y="136" width="22" height="18" rx="3"/><rect x="84" y="50" width="32" height="6" rx="3" opacity=".4"/>`,
  bridge: `<path d="M24 120c30-40 122-40 152 0v14H24z"/><path d="M54 134c10-24 82-24 92 0z" opacity=".35"/><rect x="24" y="112" width="152" height="6" rx="2"/>`,
  tavern: `<path d="M40 150V92l60-40 60 40v58z"/><path d="M28 96l72-54 72 54" fill="none" stroke="currentColor" stroke-width="10" stroke-linejoin="round"/><rect x="88" y="112" width="24" height="38" rx="3" opacity=".35"/><rect x="56" y="104" width="18" height="16" rx="2" opacity=".35"/><rect x="126" y="104" width="18" height="16" rx="2" opacity=".35"/><rect x="128" y="40" width="14" height="30"/>`,
  stall: `<path d="M34 76h132l-10-22H44z"/><path d="M34 76h22v10H34zM78 76h22v10H78zM122 76h22v10h-22z" opacity=".5"/><rect x="40" y="86" width="6" height="64"/><rect x="154" y="86" width="6" height="64"/><rect x="46" y="112" width="108" height="10" rx="2"/><circle cx="70" cy="106" r="7"/><circle cx="90" cy="104" r="9"/><circle cx="132" cy="106" r="7"/>`,
  barrel: `<ellipse cx="72" cy="104" rx="26" ry="40"/><rect x="104" y="96" width="52" height="52" rx="4"/><path d="M104 122h52M130 96v52" stroke="currentColor" stroke-width="3" opacity=".35"/><path d="M50 92h44M50 116h44" stroke="currentColor" stroke-width="4" opacity=".35"/>`,
  keeper: `<circle cx="100" cy="54" r="16"/><path d="M76 76h48l12 76H64z"/><rect x="128" y="90" width="22" height="28" rx="4"/><path d="M84 96h32v40H84z" opacity=".35"/>`,
  tower: `<path d="M70 150V60l30-22 30 22v90z"/><rect x="82" y="72" width="36" height="8" rx="2" opacity=".35"/><rect x="82" y="96" width="36" height="8" rx="2" opacity=".35"/><rect x="60" y="138" width="80" height="14" rx="3"/><circle cx="100" cy="120" r="9" opacity=".4"/>`,
  box: `<rect x="56" y="64" width="88" height="86" rx="8"/><rect x="50" y="52" width="100" height="22" rx="6"/><rect x="88" y="98" width="24" height="24" rx="4" opacity=".35"/>`,
  spool: `<circle cx="100" cy="96" r="44"/><circle cx="100" cy="96" r="14" opacity=".35"/><circle cx="100" cy="96" r="30" fill="none" stroke="currentColor" stroke-width="4" opacity=".35"/><rect x="40" y="138" width="120" height="12" rx="4"/>`,
  rack: `<rect x="44" y="130" width="112" height="12" rx="3"/><path d="M56 130l20-80h12l-12 80zM144 130l-20-80h-12l12 80z"/><rect x="70" y="60" width="60" height="10" rx="3" opacity=".4"/>`,
  paint: `<rect x="34" y="70" width="132" height="70" rx="6"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${44 + i * 25}" y="52" width="16" height="40" rx="4" opacity=".6"/>`).join("")}`,
};

export function render(model, { label = model.name, big = false } = {}) {
  const h = model.hue;
  const id = `g-${model.id}-${big ? "b" : "s"}`;
  return `<svg class="render" viewBox="0 0 200 180"${big ? ' preserveAspectRatio="xMidYMid slice"' : ""} role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="${id}" cx="50%" cy="35%" r="80%"><stop offset="0" stop-color="oklch(0.62 0.07 ${h})"/><stop offset="1" stop-color="oklch(0.24 0.04 ${h})"/></radialGradient></defs>
  <rect width="200" height="180" fill="url(#${id})"/>
  <ellipse cx="100" cy="156" rx="78" ry="12" fill="oklch(0.16 0.02 ${h})" opacity=".55"/>
  <g fill="oklch(0.88 0.04 ${h})" color="oklch(0.88 0.04 ${h})">${shapes[model.art] || shapes.box}</g>
</svg>`;
}
