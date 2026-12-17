import { choice, keepAnswers } from './answers.js';
import { addDays, coolingEnd, lastDay, validDate } from './dates.js';
import { limit, official } from './official.js';
import { sources } from './buying-articles.js';

// Buying a home: the sentence people complete, the four stages and every task.
// Answers pick tasks. No eligibility, affordability or rate is inferred.
// A test checks that every option leads to a different list.
const signed = a => a.stage === 'signed';
export const questions = [
  { id: 'stage', label: 'Where you are now', before: 'I’ve', empty: 'choose how far you are', options: [
    choice('looking', 'Not signed a purchase agreement yet', 'not signed anything yet'), choice('signed', 'Signed the purchase agreement', 'signed the agreement')] },
  { id: 'signed', label: 'Signed copy received', before: 'I got the signed copy on', type: 'date', applies: signed },
  { id: 'transfer', label: 'Transfer day', before: (a, now) => a.transfer && a.transfer <= now ? 'Transfer day was' : 'Transfer day is', type: 'date', applies: signed },
  { id: 'buyers', label: 'Who is buying', before: 'I’m buying', empty: 'choose alone or together', options: [
    choice('alone', 'Alone'), choice('together', 'Together with someone', 'with someone')] },
  { id: 'property', label: 'Kind of home', before: 'It’s', empty: 'choose a kind of home', options: [
    choice('house', 'An existing house'), choice('flat', 'An existing flat'), choice('newHouse', 'A new-build house'), choice('newFlat', 'A new-build flat')] },
  { id: 'use', label: 'Who will live there', before: 'It will be', empty: 'choose a use', options: [
    choice('live', 'My main home'), choice('second', 'A second home'), choice('let', 'A home for someone else, such as a tenant or my child', 'for someone else')] },
  { id: 'age', label: 'Age on transfer day', before: a => a.buyers === 'together' ? 'On transfer day the youngest of us will be' : 'On transfer day I’ll be', empty: 'choose an age',
    applies: a => a.use === 'live' && !isNew(a), options: [
      choice('young', '18 to 34'), choice('older', '35 or older'), choice('minor', 'Under 18')] },
  { id: 'funding', label: 'How you pay', before: 'I’ll pay', empty: 'choose how', options: [
    choice('mortgage', 'With a mortgage'), choice('cash', 'Without a mortgage')] },
  { id: 'history', label: 'Homes you have owned', before: 'I’ve', empty: 'choose what you owned', options: [
    choice('never', 'Never owned a home', 'never owned a home'), choice('now', 'Own a home now', 'got a home now'),
    choice('before', 'Owned a home before', 'owned a home before')] },
];
const isNew = a => a.property === 'newHouse' || a.property === 'newFlat';
export const chips = {id: 'facts', lead: 'I have', none: 'none of these', items: [
  ['permit', 'A residence permit'], ['records', 'Marriage or birth records from abroad'], ['money', 'Income or savings abroad'], ['ruling', 'The 30% ruling'],
  ['debt', 'A student debt'], ['family', 'Money from family'], ['language', 'Little Dutch']].map(([id, label]) => ({id, label}))};
// Dates from the contract or the builder. The task they belong to asks for them.
export const otherDates = { inspection: 'Inspection deadline', financing: 'Financing deadline', security: 'Deposit deadline', handover: 'Handover day', move: 'Moving day' };

// The first version stored positions in a list. Keep what still means the same.
function migrate(old) {
  const at = (id, names) => names[old[id]];
  const abroad = [0, 2].includes(old.international), papers = [1, 2].includes(old.international);
  return {stage: at('stage', ['looking', 'looking', 'looking', 'signed', 'signed']), buyers: at('buyers', ['alone', 'together']),
    property: at('property', ['house', 'flat']), use: at('use', ['live', 'second', 'let', 'let']), age: at('age', ['minor', 'young', 'older']),
    funding: at('funding', ['mortgage', 'cash']), history: at('history', ['never', 'now', 'before']), facts: [abroad && 'permit', papers && 'records']};
}
export function validAnswers(value) {
  const old = value && Object.values(value).some(item => typeof item === 'number');
  return keepAnswers(old ? migrate(value) : value, {questions, otherDates, chips});
}

// Earlier links name seven steps. Each now belongs to one of these stages.
export const stages = [
  { id: 'look', label: 'Before you view homes' },
  { id: 'offer', label: 'Before you sign' },
  { id: 'signed', label: 'Before transfer day' },
  { id: 'after', label: 'After the transfer' },
];
export const stageOfStep = [0, 0, 1, 1, 2, 2, 3];

// The guide behind every task. IDs are stored as progress, so do not rename them.
export const taskGuides = {
  '01-1':2, '01-2':8, '01-3':16, '01-4':2, '01-5':17, '01-6':18, '01-7':7,
  '02-1':18, '02-2':26, '02-3':25, '02-4':29, '03-1':24,
  '04-1':18, '04-2':12, '04-3':19, '04-4':20,
  '05-1':21, '05-2':9, '05-3':22, '05-4':22, '05-5':30,
  '06-1':5, '06-2':10, '06-3':30, '06-4':34, '06-5':34,
  '07-1':30, '07-2':35, '07-3':6, '07-4':30, '07-5':4,
  '08-1':31, '08-2':31, '08-4':31, '08-6':35, '08-7':23,
};

const resources = {
  afm: ['AFM', 'Check an adviser’s licence', 'https://www.afm.nl/nl-nl/sector/registers/vergunningenregisters'],
  compare: ['AFM', 'Compare advice and fees', 'https://www.afm.nl/en/consumenten/themas/financieel-advies/vergelijkingskaart'],
  credit: ['BKR', 'View your credit record', 'https://www.mijnkredietregistratie.nl/'],
  duo: ['DUO', 'Get a student debt statement', 'https://duo.nl/particulier/studieschuld-terugbetalen/overzicht-studieschuld.jsp'],
  wages: ['UWV', 'Download your employment record', 'https://www.uwv.nl/nl/arbeidsverleden-loongegevens/verzekeringsbericht'],
  employer: ['NHG', 'Download the employer statement', 'https://www.nhg.nl/het-krijgen-van-nhg/werkgeversverklaring-nhg/'],
  prices: ['Kadaster', 'Order local sale prices (paid)', 'https://www.kadaster.nl/producten/woning/koopsominformatie'],
  label: ['Energielabel', 'Look up an energy label', 'https://www.energielabel.nl/woningen/zoek-je-energielabel/'],
  notary: ['Notaris.nl', 'Find a notary by postcode', 'https://particulieren.notaris.nl/notariszoeker'],
  council: ['Overheid.nl', 'Find your municipality', 'https://organisaties.overheid.nl/Gemeenten'],
  arrival: ['Rijksoverheid', 'Register when moving from abroad', 'https://www.rijksoverheid.nl/documenten/vraag-en-antwoord/immigratie-naar-nederland/wat-moet-ik-regelen-als-ik-in-nederland-kom-wonen'],
  declaration: ['Belastingdienst', 'Get the exemption declaration', 'https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/themaoverstijgend/programmas_en_formulieren/verklaring-overdrachtsbelasting-startersvrijstelling'],
  agreement: ['Notaris.nl', 'Check the purchase agreement', 'https://www.notaris.nl/wonen/een-woning-kopen/het-koopcontract/'],
};

function resource(key) {
  if (key === 'newAddress') return official(key);
  if (resources[key]) {
    const [provider, label, url] = resources[key];
    return {provider, label, url};
  }
  const {name, url} = sources[key];
  const [provider, label] = name.split(' · ');
  return {provider, label, url};
}

const task = (id, label, how, documents, links = [], more = {}) =>
  ({id: 'CHK-' + id, label, how, documents, guide: taskGuides[id], links: links.filter(Boolean).map(resource), ...more});
// `from` names the date a deadline depends on. `rule` says how, see dueDate.
const on = (from, due, rule = 'same') => ({due, deadline: {from, rule}});

export function buyingStages(a = {}) {
  const cash = a.funding === 'cash';
  const build = isNew(a);
  const flat = a.property === 'flat' || a.property === 'newFlat';
  const otherUse = a.use === 'second' || a.use === 'let';
  const live = a.use === 'live';
  const young = live && a.age === 'young' && !build;
  const minor = live && a.age === 'minor' && !build;
  const has = id => Boolean(a.facts?.includes(id));
  // A new home is insured and checked when the builder hands it over, often long after the land transfer.
  const keys = build ? 'handover' : 'transfer';
  const keysDay = build ? 'On handover day' : 'On transfer day';

  const look = [
    !cash && task('01-5', 'Book an introductory call',
      'Ask a bank or hypotheekadviseur (mortgage adviser) for a written borrowing estimate. Ask for the vergelijkingskaart (service comparison sheet) first. It shows fees and how independent the advice is.' + (a.buyers === 'together' ? ' Have each income shown separately, because a lender may count only part of one.' : ''),
      'Recent payslips or business accounts, savings balance and monthly debts.', ['compare', 'afm']),
    cash && task('01-6', 'Plan your purchase conditions',
      'Ask a notaris (civil-law notary) which conditions to include before making a cash offer. Confirm when the money will clear, because a pending sale can leave you short on transfer day.',
      'Proposed dates, proof of funds and bank transfer limits.', ['transfer', 'notary']),
    task('01-4', 'Trace your deposit and savings',
      'Ask the notary which statements show where the money came from.' + (has('family') ? ' For help from family, agree in writing whether you will repay it, and when it arrives.' : '') + (minor ? ' If a buyer is under 18, ask about signing authority and approvals before you make an offer.' : ''),
      has('family') ? 'Savings statements and the gift letter or loan agreement.' : 'Savings statements and any sale statement.', [has('family') && 'gift', has('family') && 'family', 'notary']),
    a.buyers === 'together' && task('07-3', 'Agree how you’ll split ownership',
      'Tell the notary what each buyer contributes. Ask how you would divide the proceeds or a loss if you sold.',
      'Each buyer’s contribution, proposed shares and any partnership agreement.', ['together']),
    has('permit') && !cash && task('06-1', 'Check your residence documents',
      'Ask the lender which proof it accepts and whose income it can use. Include the purpose of stay as well as the expiry date.',
      'Valid ID, residence card and any decision letter requested.'),
    has('records') && task('06-4', 'Check documents from abroad',
      'Ask the notary early which civil records need a translation or an official stamp.',
      'Marriage, partnership or birth records that apply to you.', ['notary']),
    has('money') && task('06-5', 'Explain your income or savings abroad',
      (cash ? '' : 'Ask the lender how it treats income in another currency. ') + 'Ask the notary which foreign bank statements it needs, and allow time for the transfer.',
      cash ? 'Foreign bank statements.' : 'Foreign bank statements, contract and payslips showing the currency.', ['notary']),
    has('ruling') && !cash && task('06-2', 'Plan for the end of the expat tax ruling',
      'Ask payroll for a take-home pay estimate after the 30%-regeling (expat tax scheme) ends. Ask the lender how it treats the allowance.',
      'Date your employer first applied the scheme and recent payslips.', ['expat']),
    !cash && task('01-1', 'Check your credit record',
      'Log in to BKR and compare open credit agreements with your current debts. Flag anything outdated before the appointment.',
      'Your credit overview and any proof of repayment.', ['credit']),
    has('debt') && !cash && task('01-2', 'Include your student debt',
      'Open Mijn DUO (student finance account). If your lender needs a newer balance, use DUO’s contact form to request one.',
      'Current balance and monthly repayment notice.', ['duo']),
    task('01-3', 'Get quotes for the upfront costs',
      (build ? 'Ask the developer what vrij op naam (transfer costs included) covers. Price upgrades, construction interest and any overlap with rent separately.'
        : cash ? 'Subtract fees, tax, immediate repairs and the reserve you want to keep from your available funds.'
        : 'Add the gap between your intended bid and the expected loan to the purchase costs. A lower valuation widens that gap, so ask your adviser to run the numbers below your bid too.')
        + (a.history === 'never' && live && !cash ? ' Some municipalities offer a Starterslening (starter loan). Check the conditions there.' : ''),
      'Fee quotes, savings balance, repair estimates and your monthly budget.', [build ? 'build' : 'fees', a.history === 'never' && live && !cash && 'svn']),
    !build && task('04-2', young ? 'Check the exemption from transfer tax' : 'Check transfer tax for your intended use',
      young ? 'Ask the notary to check the age on transfer day, any earlier use of the exemption and the full property value. Each buyer is checked separately.'
        : otherUse ? 'Tell the notary who will live in the home. Ask for a written tax estimate for that use and transfer date.'
        : 'Ask the notary which rate applies to each buyer and what property value they will use.',
      'Transfer date, price, intended use, ownership shares and any previous deed.', [young && 'exemption', 'rates'], young ? {guide: 4} : {}),
    a.history === 'now' && task('01-7', 'Line up the sale of your current home',
      'Mark when money from the sale arrives and when this purchase has to be paid. If the dates overlap, ask for a quote for an overbruggingshypotheek (bridging loan).',
      'Expected proceeds, selling costs and outstanding loan balance.', ['equity']),
    a.history === 'before' && task('01-7', 'Find the statement of your last sale',
      `If you sold less than ${limit.equity} ago, equity from that sale can limit the mortgage interest you may deduct. Ask your adviser to include it.`,
      'Sale statement and the final balance of that mortgage.', ['equity']),
  ];

  const offer = [
    task('02-1', build ? 'Ask what the base price includes' : 'Request the seller’s file',
      build ? 'Compare the floor plan with the specification. Get a written price and decision deadline for each upgrade.'
        : 'Ask the selling agent for the vragenlijst (seller questionnaire) and lijst van zaken (included items). Bring both to the viewing and mark unanswered questions.',
      build ? 'Plans, specification, upgrade list and payment schedule.' : 'Floor plan, energy label, seller disclosures and list of fixtures.', build ? ['build'] : ['label', 'prices']),
    flat && task('03-1', 'Read the VvE paperwork',
      build ? 'Ask the developer for the splitsingsakte (deed of division), house rules and first budget of the Vereniging van Eigenaars (owners’ association).'
        : 'Ask the Vereniging van Eigenaars (owners’ association) about planned work and extra contributions. A low service charge can hide a shortfall, so compare the reserve with the next major project.',
      build ? 'Deed of division, house rules and expected service charges.' : 'Recent minutes, accounts, house rules, service charges and maintenance plan.', ['vve']),
    a.use === 'let' && task('02-4', 'Check restrictions at this address',
      'Ask the municipality whether opkoopbescherming (purchase-to-let restrictions) applies. Describe who will live there and request a written answer.',
      'Exact address, intended use and proposed transfer date.', ['council', 'letting']),
    task('02-3', 'Check the land and permitted use',
      'Look up the plot in Kadaster (Land Registry) and check the planning map. For erfpacht (leasehold), find the next ground rent adjustment.',
      'Address, plot details and any leasehold deed.', ['kadaster', 'planning']),
    !build && task('02-2', 'Follow up on defects',
      'Ask for repair invoices and inspection reports. Get a specialist quote if the foundation, roof or damp is a concern.',
      'Viewing notes, photos taken with permission and inspection reports.'),
    task('04-1', build ? 'Check the payment milestones' : 'Put your conditions in writing',
      build ? 'Compare the koop-/aannemingsovereenkomst (purchase and construction agreement) with the quote. Mark instalments, construction interest and what happens if the work is late.'
        : 'Send the agent your price, transfer date and proposed inspection terms. ' + (cash ? 'Confirm when your funds will be available.' : 'Specify the mortgage amount you need and the financing deadline.'),
      build ? 'Developer quote, plans, agreed upgrades and instalment schedule.' : 'Written offer, inclusions, repair agreements and proposed dates.', build ? ['build'] : ['agreement'], {guide: build ? 23 : 18}),
    task('04-3', 'Compare the draft with your offer',
      'Read the ontbindende voorwaarden (cancellation conditions) with your adviser or notary. Identify who must receive notice, how and with what evidence.',
      'Draft agreement, accepted terms and correspondence.', ['agreement', 'notary']),
  ];

  const before = [
    task('04-4', 'Decide whether to go through with it',
      `You have a bedenktijd (cooling-off period) of at least ${limit.cooling}, from the day after you get the signed copy. You can cancel without a reason. Do it in writing and keep proof. Weekends and public holidays can make it longer.`,
      'Signed copy, the email that shows when you got it and the seller’s contact details.', ['cooling', 'agreement'], {...on('signed', `Within ${limit.cooling} of getting the signed copy`, 'cooling'), over: 'Ended'}),
    task('05-4', 'Arrange the agreed security',
      'Look for waarborgsom (deposit) or bankgarantie (bank guarantee) in the contract. Confirm the amount with the notary and ask for a receipt.',
      'Contract clause and deposit receipt or guarantee confirmation.', ['security'], on('security', 'By the date in your contract')),
    !cash && task('05-2', 'Send your lender the agreed documents',
      'Use the lender’s secure portal. If asked for a UWV employment record, download the PDF under Persoonlijke gegevens (personal details) in Mijn UWV. Ask which income evidence is accepted.',
      'Signed contract, ID and requested payslips, employer statement or business accounts.', ['wages', 'employer'], {due: 'Soon after you sign'}),
    !build && task('05-1', cash ? 'Check the inspection report' : 'Arrange valuation and inspection',
      cash ? 'Compare repair estimates with the inspection clause while there is time to act.'
        : 'Confirm the lender accepts your valuer. Book a separate building inspection in time to use any agreed condition.',
      cash ? 'Inspection report and contract.' : 'Valuation report, inspection report and contract.', ['signing'], on('inspection', 'By the date in your contract')),
    !cash && task('05-3', 'Get the mortgage confirmed in time',
      'An application does not pause this deadline. If the lender needs longer, ask the seller for a written extension first. Check that the mortgage offer is still valid on transfer day.',
      'Signed contract, lender’s timeline and offer expiry date.', ['signing'], on('financing', 'By the date in your contract')),
    has('language') && task('06-3', 'Arrange an interpreter',
      'Tell the notary which languages each buyer understands. Ask early if an interpreter is needed and who books one.',
      'Appointment confirmation and an interpreter quote if needed.', ['notary']),
    young && task('07-5', 'Give the notary your exemption declaration',
      'The notary needs your signed declaration before the transfer. Ask whether it is part of the deed or a separate form. Each buyer who uses the exemption signs one.',
      'Signed declaration.', ['declaration', 'exemption'], on('transfer', 'Before transfer day', 'before')),
    task('07-1', 'Check the settlement statement',
      'Compare the nota van afrekening (settlement statement) with the deeds and invoices. Check that money you already paid is taken off.',
      'Draft deeds, purchase agreement, payment receipts and valid ID.', ['transfer', 'notary'], on('transfer', 'Before transfer day', 'before')),
    task('05-5', 'Pay the notary',
      'Ask when the notary needs the money, and check your bank’s daily limit. Before you pay, confirm the account by calling a number from the notary’s own website.',
      'Payment schedule, bank limits and written instructions from the notary.', ['notary'], on('transfer', 'Before transfer day', 'before')),
    task('07-2', 'Have your insurance start',
      flat ? 'Get the building policy from the owners’ association and check whether your upgrades are covered. Arrange contents cover yourself.'
        : 'Check the required start date with your insurer' + (cash ? '' : ' and your lender') + '. Building and contents cover are separate.',
      'Policy confirmation and start date.', ['insurance'], on(keys, keysDay)),
    task('07-4', build ? 'Inspect the finished home' : 'Do a final walk-through',
      build ? 'Take an inspector with you. Record every defect with the builder, agree repair dates and keep the signed report.'
        : 'Check repairs, fixtures, keys and meters against the contract. Report problems to the notary before you sign.',
      build ? 'Specification, agreed upgrades and meter photos.' : 'List of agreed fixtures, repair list and meter photos.', [build ? 'build' : 'handover'], on(keys, keysDay)),
  ];

  const after = [
    !otherUse && task('08-1', 'Tell your municipality you moved',
      `You can report it from ${limit.moveBefore} before you move. If you are arriving from abroad, you register in person instead.`,
      'Valid ID, proof of occupancy and actual move date.', ['newAddress', 'council'], on('move', `Within ${limit.moveAfter} of moving`, 'move')),
    build && task('08-7', 'Tell the notary about defects that are not repaired',
      'The notary holds back the last part of the price until the home is delivered as agreed. Ask by which date you have to object, and do it in writing.',
      'Signed handover report and messages about repairs.', ['build', 'notary'], {due: 'Soon after handover'}),
    otherUse && task('08-6', 'Confirm who manages the property',
      'Agree who handles repairs, access and emergency calls. Tell the insurer who lives there' + (a.use === 'second' ? ', and check how long the home can stand empty' : '') + '. Keep its written response.',
      'Key inventory, policy details and contact list.', [a.use === 'let' && 'letting', 'insurance']),
    task('08-2', 'Set up utilities',
      'Send opening readings to your suppliers. ' + (flat ? 'Check which services are already included in the building charges.' : 'Ask for the final bill of your old home too.'),
      'Dated meter photos, handover date and supplier details.', [], {due: 'When you get the keys'}),
    task('08-4', 'Keep the itemised invoices',
      'File the transfer deed, settlement and invoices together.' + (cash ? '' : ' Ask for mortgage and purchase costs to be shown separately for your tax return.'),
      'Final settlement, invoices and receipts.', live && !cash ? ['costs'] : []),
  ];

  return [look, offer, before, after].map((tasks, index) => ({...stages[index], tasks: tasks.filter(Boolean)}));
}

/** The last safe day for a task, if we know the day it depends on. */
export function dueDate({deadline}, answers) {
  // The sentence hides these two until the agreement is signed, so they do not count before that.
  if (!deadline || ['signed', 'transfer'].includes(deadline.from) && !signed(answers)) return;
  const day = answers[deadline.from];
  if (!validDate(day)) return;
  return {
    same: () => day,
    before: () => addDays(day, -1),
    cooling: () => coolingEnd(day),
    // Reported up to so many days after the move, so the move itself does not count.
    move: () => lastDay(addDays(day, 1), limit.moveAfter),
  }[deadline.rule]();
}

/** Every task someone could get, for saved progress and old links. */
export const allTasks = [...new Map([
  {buyers: 'together', property: 'flat', use: 'live', age: 'young', history: 'now', facts: chips.items.map(item => item.id)},
  {funding: 'cash', property: 'newHouse', use: 'let'}]
  .flatMap(answers => buyingStages(answers).flatMap((stage, index) => stage.tasks.map(item => [item.id, {...item, stage: index}])))).values()];
