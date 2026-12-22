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

// What the barge carries follows the Dutch year. Its deck lies at y 58, and the load stands on x 30 to 156.
const gift = (x, y, size, colour) => `<path d="M${x} ${y}h${size}v${58 - y}h-${size}z" fill="${colour}"/><path d="M${x + size / 2} ${y}V58M${x + size / 2} ${y}q-10-10-10-2t10 2q10-10 10-2t-10 2" fill="none" stroke="${white}" stroke-width="3"/>`;
const tulip = (x, y, colour) => `<path d="M${x} ${y}V46" stroke="#6fa77e" stroke-width="3"/><path d="M${x - 8} ${y - 12}l4.500 5L${x} ${y - 15}l3.500 8 4.500-5q2 17-8 17t-8-17z" fill="${colour}"/>`;
const pumpkin = (x, y, size) => `<g transform="translate(${x} ${y}) scale(${size})"><path d="M0-22q1-7 6-8" fill="none" stroke="#6fa77e" stroke-width="4"/><ellipse cy="-11" rx="17" ry="11.500" fill="#d9772b"/><path d="M-7-21q-6 10 0 20M7-21q6 10 0 20" fill="none" stroke="#a9561a" stroke-width="2"/></g>`;
const loads = {
  boxes: '<g fill="#d9b48a" stroke="#8a6238" stroke-width="2.500"><path d="M78 28h36v32H78zM118 36h30v24h-30zM88 2h30v26H88z"/><path d="M96 28v10M133 36v8M103 2v8"/></g>',
  tree: `<path d="M86 48h8v10h-8z" fill="#8a6238"/><path d="M90 4l15 17h-8l13 15h-9l14 16H65l14-16h-9l13-15h-8z" fill="#5c9470"/><g fill="#ffcf7d"><circle cx="90" cy="5" r="4.500"/><circle cx="86" cy="20" r="2.500"/><circle cx="96" cy="29" r="2.500"/><circle cx="82" cy="35" r="2.500"/><circle cx="101" cy="45" r="2.500"/><circle cx="87" cy="46" r="2.500"/></g>${gift(122, 34, 26, '#b9503f')}`,
  gifts: `<path d="M44 58q-8-30 12-40l-5-9h26l-5 9q20 10 12 40z" fill="#c39a68"/><path d="M53 19h22" stroke="#8a6238" stroke-width="4"/>${gift(90, 30, 30, '#b9503f')}${gift(124, 38, 24, '#5f86b5')}`,
  tulips: `${[[44, 28, '#d2574a'], [58, 20, '#f2bd4b'], [72, 29, '#dd8199'], [86, 19, '#d2574a'], [100, 28, '#f2bd4b'], [114, 20, '#dd8199'], [128, 29, '#d2574a'], [142, 21, '#f2bd4b']].map(flower => tulip(...flower)).join('')}<path d="M34 42h118v16H34z" fill="#d9b48a" stroke="#8a6238" stroke-width="2.500"/><path d="M34 50h118" stroke="#8a6238" stroke-width="2"/>`,
  king: `<path d="M36 58V3" stroke="${white}" stroke-width="3.500" stroke-linecap="round"/><path d="M38 5h34v7H38z" fill="#b9503f"/><path d="M38 12h34v7H38z" fill="${white}"/><path d="M38 19h34v7H38z" fill="#5f86b5"/><path d="M38 28Q104 52 168 28" fill="none" stroke="${white}" stroke-width="2"/>${[[50, 32], [70, 37], [90, 39.5], [110, 39.5], [130, 37], [148, 33]].map(([x, y], i) => `<path d="M${x - 7} ${y}h14l-7 15z" fill="${i % 2 ? white : '#ff9138'}"/>`).join('')}`,
  bikes: `<g fill="none" stroke="${white}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${[34, 92].map(x => `<g transform="translate(${x} 5) scale(1.250)"><circle cx="12" cy="33" r="9"/><circle cx="36" cy="33" r="9"/><path d="m12 33 6-15h13l5 15M18 18l7 15H12M25 33l7-15M14 14h7M29 12h6"/></g>`).join('')}</g>`,
  pumpkins: `${pumpkin(64, 58, 1.1)}${pumpkin(102, 58, 1.25)}${pumpkin(138, 58, .95)}${pumpkin(82, 35, .85)}`,
};
// [first day, load], by month and day. The last one before a day counts.
const seasons = [['01-01', 'tree'], ['01-07', 'boxes'], ['03-20', 'tulips'], ['04-24', 'king'], ['04-28', 'tulips'], ['05-21', 'boxes'], ['06-01', 'bikes'], ['09-01', 'boxes'], ['09-21', 'pumpkins'], ['11-12', 'gifts'], ['12-06', 'tree']];
/** What the barge carries on a day such as '2027-04-27'. */
export const loadOn = date => seasons.findLast(([from]) => from <= date.slice(5))[1];
export const loadHtml = date => `<g class="load">${loads[loadOn(date)]}</g>`;

export const barge = date => `<svg class="barge" viewBox="0 0 260 96">${loadHtml(date)}
  <path d="M166 60V24h52l12 36Z" fill="${white}"/><path d="M174 32h16v14h-16zM196 32h16l4 14h-20z" fill="#35557c"/><path d="M6 58H254Q250 92 214 92H48Q12 90 6 58Z" fill="#ff9138"/><path d="M4 58H256" stroke="${white}" stroke-width="7" stroke-linecap="round"/></svg>`;

/** The water in front of the houses: their reflections, and the barge that lies at the open one. */
export const canal = (ids, date) => `<div class="canal" aria-hidden="true">
  <svg class="ripple" width="0" height="0"><filter id="ripple" x="-5%" width="110%"><feTurbulence type="fractalNoise" baseFrequency=".004 .07" numOctaves="1" seed="4"/><feDisplacementMap in="SourceGraphic" scale="12" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
  <div class="reflections">${ids.map(id => `<div data-reflection="${id}">${house(id)}${smallHouse(id)}<i></i></div>`).join('')}</div>
  <div class="berth"><div class="boat">${barge(date)}${barge(date)}</div></div></div>`;
