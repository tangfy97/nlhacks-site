import { sources } from './buying-articles.js';

// Every task has one home in the seven steps and points to the guide behind it.
export const taskGuides = {
  '01-1':2, '01-2':8, '01-3':16, '01-4':2, '01-5':17, '01-6':18, '01-7':7,
  '02-1':18, '02-2':26, '02-3':25, '02-4':29, '03-1':24,
  '04-1':18, '04-2':12, '04-3':19, '04-4':20,
  '05-1':21, '05-2':9, '05-3':22, '05-4':22, '05-5':30,
  '06-1':5, '06-2':10, '06-3':30, '06-4':34,
  '07-1':30, '07-2':35, '07-3':6, '07-4':30,
  '08-1':31, '08-2':31, '08-4':31, '08-6':35,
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

// Official links sit inside the task they help with. A step decides which apply.
const taskLinks = {
  '01-1':['credit'], '01-2':['duo'], '01-3':['fees','build','svn'], '01-4':['notary'], '01-5':['afm','compare'],
  '01-6':['transfer'], '01-7':['equity'],
  '02-1':['prices','label','build'], '02-3':['planning','kadaster'], '02-4':['council'], '03-1':['vve'],
  '04-1':['build'], '04-2':['rates','exemption'], '04-3':['agreement','notary'], '04-4':['cooling'],
  '05-2':['wages','employer'], '05-3':['signing'], '05-4':['security'], '05-5':['notary'],
  '06-3':['notary'], '06-4':['notary'],
  '07-1':['transfer','declaration','notary'], '07-2':['insurance'], '07-3':['together'], '07-4':['build'],
  '08-1':['moving','council','arrival'], '08-4':['costs'], '08-6':['letting','insurance','council'],
};

function resource(key) {
  if (resources[key]) {
    const [provider, label, url] = resources[key];
    return {provider,label,url};
  }
  const {name,url} = sources[key];
  const [provider,label] = name.split(' · ');
  return {provider,label,url};
}

const task = (id, label, how, documents, guide = taskGuides[id]) => ({id:'CHK-' + id, label, how, documents, guide});
const funds = task('01-4','Trace your deposit and savings','Ask the notary which statements show where the money came from. For help from family, explain whether you will repay it.','Savings statements and any gift letter, loan agreement or sale statement.');
const coOwners = task('07-3','Agree how you’ll split ownership','Tell the notary what each buyer contributes. Ask how you would divide the proceeds or a loss if you sold.','Each buyer’s contribution, proposed shares and any partnership agreement.');
const permit = task('06-1','Check your residence documents','Ask the lender which proof it accepts and whose income it can use. Include the purpose of stay as well as the expiry date.','Valid ID, residence card and any decision letter requested.');
const international = task('06-4','Check foreign documents early','Ask the notary which civil records need translation. Ask the lender separately about income paid in another currency.','Marriage or partnership record if applicable, contract and payslips showing currency.');
const ruling = task('06-2','Plan for the end of the expat tax ruling','If you use the 30%-regeling (expat tax scheme), ask payroll for a take-home pay estimate after it ends. Ask the lender how it treats the allowance.','Date your employer first applied the scheme and recent payslips.');
const balance = task('05-5','Schedule the balance payment','Ask when the notary needs cleared funds. Check your bank’s daily limit and processing time before scheduling payment. Verify the account by calling the office on a known number.','Payment schedule, bank limits and written instructions from the notary.');
const local = task('02-4','Check restrictions at this address','Ask the municipality whether opkoopbescherming (purchase-to-let restrictions) applies. Describe who will live there and request a written answer.','Exact address, intended use and proposed transfer date.');
const timing = task('05-3','Line up the financing dates','Compare the offer expiry with the transfer date. If the lender needs more time, ask for a written extension before the financing deadline.','Signed contract, lender’s timeline and offer expiry date.');
const statement = task('07-1','Reconcile the settlement statement','Compare the nota van afrekening (settlement statement) with the deeds and invoices. Check credits for money already paid and confirm payment instructions by calling the notary on a known number.','Draft deeds, purchase agreement, payment receipts and valid ID.');
const records = task('08-4','Keep the itemised invoices','File the transfer deed, settlement and invoices together. If financing, ask for mortgage and purchase costs to be shown separately for your tax return.','Final settlement, invoices, receipts and annual mortgage statement if applicable.');

export function buyingSteps(a = {}) {
  const cash = a.funding === 1;
  const flat = a.property === 1;
  const build = a.property === 2;
  const joint = a.buyers === 1;
  const otherUse = [1,2,3].includes(a.use);
  const letHome = a.use === 2 || a.use === 3;
  const previous = a.history === 1 || a.history === 2;
  const starterLoan = a.use === 0 && a.history === 0 && !cash;
  const young = a.use === 0 && a.age === 1 && !build;
  const permits = a.international === 0 || a.international === 2;
  const overseas = a.international === 1 || a.international === 2;
  const foreign = permits || overseas;
  const step = (label,title,actions,trap,links) => {
    const keys = [...new Set(links.filter(Boolean))];
    return {label, title, trap, links:keys, actions:actions.filter(Boolean).map(item => ({
      ...item, links:(taskLinks[item.id.slice(4)] ?? []).filter(key => keys.includes(key)).map(resource),
    }))};
  };
  return [
    step('Prepare',cash ? 'Prepare for a cash purchase' : a.funding === 0 ? 'Get a borrowing estimate' : 'Check how you’ll fund the purchase',[
      !cash && task('01-5','Book an introductory call','If you need a mortgage, ask a bank or hypotheekadviseur (mortgage adviser) for a written borrowing estimate. Compare fees, lenders covered and what happens if the sale falls through.','Recent payslips or business accounts, savings balance and monthly debts.'),
      funds,
      joint && coOwners,
      permits && !cash && permit,
      foreign && cash ? task('06-4','Check overseas documents','Ask the notary which civil records or foreign bank statements need translation or certification.','Civil status records and proof of funds from abroad.') : overseas && international,
      overseas && !cash && ruling,
      !cash && task('01-1','Check your credit record','Log in to BKR and compare open credit agreements with your current debts. Flag anything outdated before the appointment.','Your credit overview and any proof of repayment.'),
      !cash && task('01-2','Include any student debt','Open Mijn DUO (student finance account). If your lender needs a newer balance, use DUO’s contact form to request one.','Current balance and monthly repayment notice, if you have a student loan.'),
      cash && task('01-6','Plan your purchase conditions','Ask a notaris (civil-law notary) which conditions to include before making a cash offer. Allow time for transfers from abroad.','Proposed dates, proof of funds and bank transfer limits.'),
    ], a.age === 0 ? 'If a buyer is under 18, speak to a notary about signing authority and approvals before making an offer.'
      : cash ? 'Confirm when the money will actually clear. A pending sale can leave you short on transfer day.'
      : joint ? 'Ask for the estimate to show each income separately. A lender may count only part of one buyer’s income.'
      : 'Ask for the vergelijkingskaart (service comparison sheet) before choosing an adviser. It shows fees and how independent the advice is.',
    [!cash && 'afm','notary',joint && 'together',cash ? 'transfer' : 'credit',!cash && 'duo',!cash && 'compare']),

    step('Budget','Set your bidding limit',[
      task('01-3','Get quotes for the upfront costs',build ? 'Ask the developer what vrij op naam (transfer costs included) covers. Price upgrades, construction interest and any overlap with rent separately.'
        : cash ? 'Subtract fees, tax, immediate repairs and the reserve you want to keep from your available funds.'
        : 'Add the gap between your intended bid and the expected loan to the purchase costs. Request quotes for advice, valuation and the notary before setting your ceiling.',
        'Fee quotes, savings balance, repair estimates and your monthly budget.'),
      !build && task('04-2',young ? 'Check the exemption before budgeting' : 'Check transfer tax for your intended use',
        young ? 'Ask the notary to check age on transfer day, prior exemption use and the full property value. Check each buyer separately.'
        : otherUse ? 'Tell the notary who will occupy the home. Ask for a written tax estimate for that use and transfer date.'
        : 'Ask the notary which rate applies to each buyer and what property value they will use.',
        'Transfer date, price, intended use, ownership shares and any previous deed.',young ? 4 : 12),
      previous && task('01-7','Trace your equity and other funds','Ask your adviser how the sale date and equity affect funds available at transfer and any mortgage interest relief.','Savings records, sale statement or expected proceeds and outstanding loan balance.'),
    ],previous ? 'If you need your old home’s proceeds, compare the two completion dates before committing.'
      : starterLoan ? 'Check whether the municipality offers a Starterslening (starter loan). A first purchase alone does not establish eligibility.'
      : cash ? 'Keep a separate reserve for repairs and moving costs.'
      : 'A lower valuation can increase the cash you need. Ask your adviser to rerun the estimate below your intended bid.',
    [build ? 'build' : 'fees',young ? 'exemption' : !build && 'rates',starterLoan && 'svn',previous && 'equity']),

    step('Viewing',build ? 'Check the plans and specifications' : flat ? 'Check the flat and the building' : 'Check the property before bidding',[
      task('02-1',build ? 'Ask what the base price includes' : 'Request the seller’s file',
        build ? 'Compare the floor plan with the specification. Get a written price and decision deadline for each upgrade.'
        : 'Ask the selling agent for the vragenlijst (seller questionnaire) and lijst van zaken (included items). Bring both to the viewing and mark unanswered questions.',
        build ? 'Plans, specification, upgrade list and payment schedule.' : 'Floor plan, energy label, seller disclosures and list of fixtures.'),
      flat && task('03-1','Read the VvE paperwork','Ask the Vereniging van Eigenaars (owners’ association) about planned work, reserve shortfalls and extra contributions.','Recent minutes, accounts, house rules, service charges and maintenance plan.'),
      letHome && local,
      task('02-3','Check the land and permitted use','Look up the plot in Kadaster (Land Registry) and check the planning map. For erfpacht (leasehold), find the next ground rent adjustment.','Address, plot details and any leasehold deed.'),
      !build && task('02-2','Follow up on defects','Ask for repair invoices and inspection reports. Get a specialist quote if the foundation, roof or damp is a concern.','Viewing notes, photos taken with permission and inspection reports.'),
    ],build ? 'Land transfer and delivery can be months apart. Budget for both dates.' : flat ? 'A low monthly service charge can hide a shortfall for planned work. Compare the reserve with the next major project.'
      : 'Compare recorded sales with asking prices. Recent sales may not yet appear in the register.',
    [build ? 'build' : 'prices',flat && 'vve',letHome && 'council','planning','kadaster',!build && 'label']),

    step('Offer',build ? 'Review the building agreement' : 'Make a conditional offer',[
      task('04-1',build ? 'Check the payment milestones' : 'Put your conditions in writing',
        build ? 'Compare the koop-/aannemingsovereenkomst (purchase and construction agreement) with the quote. Mark instalments, construction interest and handover terms.'
        : 'Send the agent your price, transfer date and proposed inspection terms. ' + (cash ? 'Confirm when your funds will be available.' : 'Specify the mortgage amount you need and the financing deadline.'),
        build ? 'Developer quote, plans, agreed upgrades and instalment schedule.' : 'Written offer, inclusions, repair agreements and proposed dates.',build ? 23 : 18),
      task('04-3','Compare the draft with your offer','Read the ontbindende voorwaarden (cancellation conditions) with your adviser or notary. Identify who must receive notice, how and with what evidence.','Draft agreement, accepted terms and correspondence.'),
      task('04-4','Save the signed copy and set reminders','Record when you receive the signed agreement. Put each deadline in your calendar with an earlier reminder to gather evidence.','Signed copy, receipt email and contact details for notices.'),
    ],build ? 'Ask how delays affect the payment schedule and any financing deadlines.'
      : 'The bedenktijd (cooling-off period) and negotiated conditions have separate deadlines. Ask the notary to confirm the exact dates.',
    [build && 'build','agreement','cooling','notary']),

    step(cash ? 'Funds' : 'Mortgage',cash ? 'Confirm funds and deadlines' : 'Complete your mortgage application',[
      !cash && task('05-2','Send your lender the agreed documents','Use the lender’s secure portal. If asked for a UWV employment record, download the PDF under Persoonlijke gegevens (personal details) in Mijn UWV. Ask which income evidence is accepted.','Signed contract, ID and requested payslips, employer statement or business accounts.'),
      cash && balance,
      !build && task('05-1',cash ? 'Check the inspection report' : 'Arrange valuation and inspection',cash ? 'Compare repair estimates with the inspection clause while there is time to act.'
        : 'Confirm the lender accepts your valuer. Book a separate building inspection in time to use any agreed condition.',cash ? 'Inspection report and contract.' : 'Valuation report, inspection report and clause deadlines.'),
      !cash && timing,
      task('05-4','Arrange the agreed security','Look for waarborgsom (deposit) or bankgarantie (bank guarantee) in the contract. Confirm the amount and due date with the notary and request receipt confirmation.','Contract clause and deposit receipt or guarantee confirmation.'),
    ], cash ? 'A deposit can tie up money before completion. Check bank limits and transfer times now.'
      : 'A pending application does not pause your contract deadlines. Request any extension in writing before the deadline.',
    [!cash && 'wages',!cash && 'employer',!cash && 'signing','security',cash && 'notary']),

    step('Transfer',build ? 'Prepare for transfer and handover' : 'Check the deeds and collect the keys',[
      statement,
      !cash && balance,
      foreign && task('06-3','Confirm language arrangements','Tell the notary which languages each buyer understands. Ask early if an interpreter is needed and who books one.','Appointment confirmation, language requirements and interpreter quote if needed.'),
      task('07-2','Confirm when insurance starts',flat ? 'Get the building policy from the owners’ association and check whether your upgrades are covered.' : 'Check the required start date with your insurer and any lender. Review the building and contents cover separately.','Policy confirmation and start date.'),
      task('07-4',build ? 'Inspect the finished home' : 'Do a final walk-through',build ? 'At handover, record defects with the builder and agree repair dates. Keep the signed report.' : 'Check repairs, fixtures, keys and meters against the contract. Report discrepancies to the notary before signing.','Agreed fixtures or specification, repair list and meter photos.'),
    ], young ? 'Ask whether the notary has your signed exemption declaration before transfer.'
      : 'Independently verify any new payment instructions. Use the notary’s published phone number.',
    [young && 'declaration','transfer',build && 'build','notary','insurance']),

    step(otherUse ? 'Aftercare' : 'Moving in',otherUse ? 'Set up property management' : 'Register your move and file the paperwork',[
      !otherUse && task('08-1','Tell your new municipality','For a move within the Netherlands, look for verhuizing doorgeven (report a move) on your municipality’s site. Report from four weeks before the move up to five days afterwards.','Valid ID, proof of occupancy and actual move date.'),
      otherUse && task('08-6','Confirm who manages the property','Agree who handles repairs, access and emergency calls. Tell the insurer who occupies the property and keep its written response.','Key inventory, policy details and contact list.'),
      task('08-2','Set up utilities','Send opening readings to your suppliers. Check which services are already included in building charges.','Dated meter photos, handover date and supplier details.'),
      records,
    ], letHome ? 'Check permissions before handing over the keys to another household.' : otherUse ? 'Check your policy for limits on how long the home can stand empty.'
      : 'Use your actual move date. If you are arriving from abroad, check first registration separately.',
    ['council',letHome ? 'letting' : otherUse ? 'insurance' : 'moving',!otherUse && 'arrival',!otherUse && !cash && 'costs']),
  ];
}

// The self-check asks about these tasks only. The rest appear inside each step.
const essential = new Set(['01-1','01-3','01-4','01-5','01-6','02-1','03-1','04-1','04-2','04-3','04-4',
  '05-1','05-2','05-4','05-5','06-1','06-4','07-1','07-2','07-3'].map(id => 'CHK-' + id));

// Where a buyer is decides which steps the check looks back over.
export const stages = [
  {label:'Just exploring', step:0, from:0, to:1, goal:'before you view homes'},
  {label:'Viewing homes', step:2, from:0, to:2, goal:'before you make an offer'},
  {label:'Making an offer', step:3, from:1, to:3, goal:'before you sign'},
  {label:'Offer accepted', step:4, from:3, to:4, goal:'before transfer day'},
  {label:'Getting the keys soon', step:5, from:4, to:5, goal:'before you get the keys'},
];
export const stageOf = answers => stages[answers.stage] ?? stages[0];

export function keyTasks(answers, steps = buyingSteps(answers)) {
  const {step, from, to} = stageOf(answers);
  return steps.flatMap((item, index) => index < from || index > to ? [] : item.actions
    .filter(task => essential.has(task.id) && (task.id !== 'CHK-04-4' || step > 3))
    .map(task => ({...task, step:index})));
}
