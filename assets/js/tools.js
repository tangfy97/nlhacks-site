// The tools, and the little the rest of the site needs to know about them: their
// names, the letters that can be written, and which hack or guide a letter belongs
// to. What they do loads from tools/ when someone opens one.
export const tools = [
  {id: 'read', title: 'Read a Dutch letter', keywords: 'letter post mail translate understand deadline brief dutch words', icon: '<path d="M4 8.5 12 3l8 5.5V20H4z"/><path d="m4 9 8 6 8-6"/>'},
  {id: 'write', title: 'Write it in Dutch', keywords: 'letter template example write cancel complaint objection notice email brief', icon: '<path d="M5 3.500h9l5 5V20.500H5z"/><path d="M14 3.500v5h5M8.500 12.500h7M8.500 16h4.500"/>'},
  {id: 'year', title: 'The Dutch year', keywords: 'calendar holidays public days off dates king’s day school bridge deadline agenda 2027', icon: '<path d="M4 6h16v14H4zM4 10.500h16M8.500 3.500V8M15.500 3.500V8"/><path d="M8.500 15h3"/>'},
  {id: 'pay', title: 'Take-home pay', keywords: 'salary net gross calculator tax income wage 30% ruling raise', icon: '<path d="M3.500 6.500h17v11h-17z"/><circle cx="12" cy="12" r="2.600"/><path d="M6.500 12h.1M17.400 12h.1"/>'},
  {id: 'say', title: 'Say it in Dutch', keywords: 'phrases speak sentences conversation practise appointment pronounce pronunciation hello thank pinnen receipt order menu', icon: '<path d="M4 4.500h16v11.500h-8.500L7 20v-4H4z"/><path d="M8 8.750h8M8 12h5"/>'},
];
export const toolById = new Map(tools.map(tool => [tool.id, tool]));

// [id, title, guide, the hacks it carries out]. The text of each is in tools/templates.js.
const groups = [
  ['Home', [
    ['end-rental', 'End your tenancy', 'ending-rental', ['registered-letter']],
    ['deposit-back', 'Get your deposit back', 'ending-rental', ['deposit-back']],
    ['report-defects', 'Report something broken', 'rent-repairs', ['report-writing', 'defects-rent']],
    ['rent-objection', 'Object to a rent increase', 'rental-contract', ['rent-cap']],
    ['small-change', 'Ask to change your rental', 'rent-repairs', ['own-touch']],
    ['agency-fee', 'Claim back agency fees', 'renting', ['agent-fee']],
    ['service-costs', 'Ask for the service costs', 'rental-contract', ['service-costs']],
    ['party-note', 'Tell neighbours about a party', 'moving-address', []],
    ['noise-note', 'Ask a neighbour for quiet', 'moving-address', []],
  ]],
  ['Work', [
    ['resign', 'Resign', 'losing-your-job', ['notice-month']],
    ['change-hours', 'Ask for other hours', 'work-contract', ['change-hours']],
    ['work-from-home', 'Ask to work from home', 'work-contract', ['work-from-home']],
    ['fixed-hours', 'Claim fixed hours', 'work-contract', ['fixed-hours']],
    ['late-pay', 'Ask for pay that is late', 'pay', ['late-pay']],
    ['holiday-request', 'Ask for days off', 'pay', ['holiday-silence']],
    ['care-leave', 'Take care leave', 'pay', ['care-leave']],
  ]],
  ['Shopping and contracts', [
    ['cancel-subscription', 'Cancel a subscription', 'shopping', ['cancel-online']],
    ['cancel-changed', 'Cancel after a price rise', 'phone', ['bundle-change']],
    ['change-mind', 'Return something you bought online', 'shopping', ['change-mind']],
    ['faulty-product', 'Get a faulty product repaired', 'shopping', ['legal-guarantee', 'first-year']],
    ['late-order', 'Chase an order that is late', 'shopping', ['late-order']],
    ['wrong-debit', 'Stop a direct debit', 'payments', ['debit-back']],
    ['energy-advance', 'Change your energy payment', 'utilities', ['energy-advance']],
    ['outage-claim', 'Claim for an internet outage', 'utilities', ['net-outage']],
    ['flight-claim', 'Claim for a late flight', 'shopping', ['late-flight']],
    ['dispute-bill', 'Dispute a bill', 'debts', ['collection-costs']],
    ['payment-plan', 'Ask to pay in instalments', 'debts', []],
    ['data-request', 'Ask what they know about you', 'scams', []],
  ]],
  ['Government and fines', [
    ['object-decision', 'Object to a decision', 'legal-help', ['woz-object']],
    ['decision-late', 'Press for a late decision', 'legal-help', ['slow-decision']],
    ['fine-appeal', 'Appeal a traffic fine', 'fines', ['fine-appeal']],
    ['waive-taxes', 'Ask to skip local taxes', 'local-taxes', ['waive-taxes']],
  ]],
  ['Health and school', [
    ['medical-file', 'Get your medical file', 'gp', ['medical-file']],
    ['new-patient', 'Ask a GP to take you on', 'gp', []],
    ['child-ill', 'Report your child ill', 'school', []],
    ['school-leave', 'Ask for leave during term', 'school', []],
  ]],
];
export const letterGroups = groups.map(([title, items]) => ({title, letters: items.map(([id, name, guide, hacks]) => ({id, title: name, guide, hacks}))}));
export const letterList = letterGroups.flatMap(group => group.letters);
export const letterById = new Map(letterList.map(letter => [letter.id, letter]));
/** The letter that carries out a hack. */
export const letterForHack = new Map(letterList.flatMap(letter => letter.hacks.map(hack => [hack, letter])));
export const lettersForGuide = guide => letterList.filter(letter => letter.guide === guide);

/** `#tools`, `#tools/<tool>` or `#tools/<tool>/<part>`. A part that does not exist opens the tool itself. */
export function toolsRoute(hash) {
  if (hash === 'tools') return {};
  const [, tool, part] = /^tools\/([a-z]+)(?:\/([a-z-]+))?$/.exec(hash) ?? [];
  if (!toolById.has(tool) || (tool === 'write' && part && !letterById.has(part)) || (part && ['read', 'pay'].includes(tool))) return;
  return {tool, part};
}
export const toolPath = tool => `/tools/${tool ? tool + '/' : ''}`;
