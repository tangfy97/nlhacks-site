// One canal house for each topic. The drawing carries the topic's colour and a
// sign in its window; its name is always real text beside or on top of it.
const W = 120;
const ground = 330;
const ink = '#22324a';
const white = '#f7f9fb';

const gables = {
  step: y => `M0 ${y + 48}V${y + 36}H12V${y + 24}H24V${y + 12}H36V${y}H84V${y + 12}H96V${y + 24}H108V${y + 36}H120V${y + 48}`,
  neck: y => `M0 ${y + 54}C20 ${y + 52} 30 ${y + 40} 31 ${y + 16}H42Q60 ${y - 12} 78 ${y + 16}H89C90 ${y + 40} 100 ${y + 52} 120 ${y + 54}`,
  bell: y => `M0 ${y + 56}C4 ${y + 28} 28 ${y + 40} 32 ${y + 16}Q34 ${y} 60 ${y}Q86 ${y} 88 ${y + 16}C92 ${y + 40} 116 ${y + 28} 120 ${y + 56}`,
  spout: y => `M0 ${y + 54}L46 ${y + 12}V${y}H74V${y + 12}L120 ${y + 54}`,
  flat: y => `M0 ${y + 48}V${y + 12}H-2V${y}H122V${y + 12}H120V${y + 48}`,
};

// Signs are drawn in a square of 48.
const signs = {
  residence: '<rect x="10" y="5" width="28" height="38" rx="4"/><circle cx="24" cy="20" r="7"/><path d="M17 34h14"/>',
  housing: '<circle cx="15" cy="24" r="9"/><path d="M24 24h19v9M34 24v7"/>',
  mortgage: '<path d="M6 24 24 8l18 16M11 21v20h26V21M20 41V29h8v12"/>',
  work: '<rect x="6" y="15" width="36" height="25" rx="4"/><path d="M17 15V9h14v6M6 26h36M24 23v6"/>',
  family: '<circle cx="16" cy="13" r="6"/><circle cx="34" cy="22" r="5"/><path d="M6 42V31a10 10 0 0 1 20 0v11M26 42v-3a8 8 0 0 1 16 0v3"/>',
  health: '<path d="M18 6h12v12h12v12H30v12H18V30H6V18h12z"/>',
  tax: '<rect x="5" y="11" width="38" height="27" rx="3"/><path d="m6 13 18 14 18-14"/>',
  banking: '<circle cx="24" cy="24" r="18"/><path d="M32 17a10 10 0 1 0 0 14M12 21.500h14M12 26.500h12"/>',
  transport: '<circle cx="12" cy="31" r="9"/><circle cx="36" cy="31" r="9"/><path d="m12 31 6-15h13l5 15M18 16l7 15H12M25 31l7-15M14 13h7M29 11h6"/>',
  help: '<circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="7"/><path d="m11 11 8 8M37 11l-8 8M11 37l8-8M37 37l-8-8"/>',
};

const looks = {
  residence: ['#965644', 'step', 20], housing: ['#435a75', 'neck', 62], mortgage: ['#d6dde5', 'bell', 6], work: ['#734138', 'spout', 50],
  family: ['#456059', 'step', 30], health: ['#b07257', 'flat', 78], tax: ['#36465e', 'neck', 10], banking: ['#c6cfd9', 'spout', 44],
  transport: ['#854c40', 'bell', 28], help: ['#576e89', 'step', 56],
};

const pane = (x, y, width, height, trim) => `<rect x="${x - 3}" y="${y - 3}" width="${width + 6}" height="${height + 6}" fill="${trim}"/><rect class="pane" x="${x}" y="${y}" width="${width}" height="${height}"/>`;
const sign = (id, x, y, size) => `<g transform="translate(${x} ${y}) scale(${size / 48})" fill="none" stroke="${ink}" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round">${signs[id]}</g>`;

/** The whole house, 120 by 330. The space for the name board is y 206 to 258. */
export function house(id) {
  const [colour, gable, top] = looks[id];
  const trim = ['mortgage', 'banking'].includes(id) ? ink : white;
  const outline = gables[gable](top);
  const floors = [];
  for (let y = 162; y > top + 58; y -= 50) floors.push(pane(20, y, 28, 34, trim), pane(72, y, 28, 34, trim), `<path d="M34 ${y}v34M86 ${y}v34" stroke="${trim}" stroke-width="2.500"/>`);
  return `<svg class="house-full" viewBox="-3 0 126 330" aria-hidden="true"><path d="${outline}V${ground}H0Z" fill="${colour}"/>
    <path d="${outline}" fill="none" stroke="${trim}" stroke-width="3" stroke-linejoin="round"/>${pane(50, top + 24, 20, 22, trim)}${floors.join('')}
    <rect x="11" y="266" width="62" height="54" fill="${trim}"/><rect class="shop" x="14" y="269" width="56" height="48"/>${sign(id, 21, 272, 42)}
    <rect x="81" y="264" width="30" height="66" fill="${trim}"/><rect x="84" y="267" width="24" height="63" fill="${ink}"/><rect class="pane" x="87" y="270" width="18" height="13"/></svg>`;
}

/** A small house that is mostly its sign, for a row in a list. */
export function smallHouse(id) {
  const [colour, gable] = looks[id];
  const trim = ['mortgage', 'banking'].includes(id) ? ink : white;
  return `<svg class="house-small" viewBox="-3 -1 126 152" aria-hidden="true"><path d="${gables[gable](4)}V150H0Z" fill="${colour}"/><path d="${gables[gable](4)}" fill="none" stroke="${trim}" stroke-width="3" stroke-linejoin="round"/>
    <rect class="shop" x="20" y="62" width="80" height="74" stroke="${trim}" stroke-width="4"/>${sign(id, 29, 68, 62)}</svg>`;
}

export const barge = `<svg class="barge" viewBox="0 0 260 96"><g fill="#d9b48a" stroke="#8a6238" stroke-width="2.500"><path d="M78 28h36v32H78zM118 36h30v24h-30zM88 2h30v26H88z"/><path d="M96 28v10M133 36v8M103 2v8"/></g>
  <path d="M166 60V24h52l12 36Z" fill="${white}"/><path d="M174 32h16v14h-16zM196 32h16l4 14h-20z" fill="#35557c"/><path d="M6 58H254Q250 92 214 92H48Q12 90 6 58Z" fill="#ff9138"/><path d="M4 58H256" stroke="${white}" stroke-width="7" stroke-linecap="round"/></svg>`;

/** The water in front of the houses: their reflections, and the barge that lies at the open one. */
export const canal = ids => `<div class="canal" aria-hidden="true">
  <svg class="ripple" width="0" height="0"><filter id="ripple" x="-5%" width="110%"><feTurbulence type="fractalNoise" baseFrequency=".004 .07" numOctaves="1" seed="4"/><feDisplacementMap in="SourceGraphic" scale="12" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
  <div class="reflections">${ids.map(id => `<div data-reflection="${id}">${house(id)}${smallHouse(id)}<i></i></div>`).join('')}</div>
  <div class="berth"><div class="boat">${barge}${barge}</div></div></div>`;
