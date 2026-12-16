// Planned information architecture; article bodies remain empty.
// IDs connect topics, routes, checklist tasks and saved guides.
export const topics = [
  { id: 'residence', title: { en: 'Visa & residence' }, nav: { en: 'Residence' } },
  { id: 'housing', title: { en: 'Housing & renting' }, nav: { en: 'Housing' } },
  { id: 'mortgage', title: { en: 'Buying a home' }, nav: { en: 'Buying a home' } },
  { id: 'health', title: { en: 'Health & insurance' }, nav: { en: 'Health' } },
  { id: 'tax', title: { en: 'Taxes & allowances' }, nav: { en: 'Taxes' } },
  { id: 'banking', title: { en: 'Banking & payments' }, nav: { en: 'Banking' } },
];

// Keep official names separate from English text for future translation.
const taxOffice = { nl: 'Belastingdienst', en: 'Dutch Tax Administration' };
const municipality = { nl: 'Gemeente', en: 'Municipality' };

export const guides = [
  { id: 'residence-permit', topic: 'residence', title: { en: 'Residence permit' }, dutch: 'Verblijfsvergunning', keywords: 'visa immigration permits work permit', terms: [
    { nl: 'Immigratie- en Naturalisatiedienst (IND)', en: 'Immigration and Naturalisation Service' },
    { nl: 'Machtiging tot voorlopig verblijf (MVV)', en: 'Provisional residence permit' },
    { nl: 'Verblijfsvergunning voor bepaalde tijd', en: 'Temporary residence permit' },
    { nl: 'Verblijfsvergunning voor onbepaalde tijd', en: 'Permanent residence permit' },
    { nl: 'Tewerkstellingsvergunning (TWV)', en: 'Employment permit' },
    { nl: 'Gecombineerde vergunning voor verblijf en arbeid (GVVA)', en: 'Combined residence and work permit' },
  ] },
  { id: 'bsn', topic: 'residence', title: { en: 'Citizen service number (BSN)' }, dutch: 'Burgerservicenummer (BSN)', keywords: 'registration', terms: [municipality, { nl: 'Basisregistratie Personen (BRP)', en: 'Personal Records Database' }] },
  { id: 'digid', topic: 'residence', title: { en: 'Digital identity (DigiD)' }, dutch: 'DigiD', keywords: 'digital identity government' },
  { id: 'renting', topic: 'housing', title: { en: 'Finding a rental' }, dutch: 'Huurwoning zoeken', keywords: 'housing apartment renting' },
  { id: 'rental-contract', topic: 'housing', title: { en: 'Rental contract' }, dutch: 'Huurcontract', keywords: 'tenancy deposit renting' },
  { id: 'moving-address', topic: 'housing', title: { en: 'Changing address' }, dutch: 'Verhuizing doorgeven', keywords: 'moving registration', terms: [municipality] },
  { id: 'buying', topic: 'mortgage', title: { en: 'Buying a property' }, dutch: 'Huis kopen', keywords: 'house purchase home mortgage' },
  { id: 'mortgage', topic: 'mortgage', title: { en: 'Mortgage' }, dutch: 'Hypotheek', keywords: 'hypotheek loan borrowing' },
  { id: 'buying-costs', topic: 'mortgage', title: { en: 'Purchase costs' }, dutch: 'Aankoopkosten', keywords: 'notary valuation purchase mortgage' },
  { id: 'health-insurance', topic: 'health', title: { en: 'Health insurance' }, dutch: 'Zorgverzekering', keywords: 'zorgverzekering insurance' },
  { id: 'gp', topic: 'health', title: { en: 'Registering with a GP' }, dutch: 'Inschrijven bij de huisarts', keywords: 'huisarts doctor healthcare medical' },
  { id: 'healthcare-allowance', topic: 'health', title: { en: 'Healthcare allowance' }, dutch: 'Zorgtoeslag', keywords: 'benefits health insurance', terms: [{ nl: 'Dienst Toeslagen', en: 'Benefits Office' }] },
  { id: 'tax-return', topic: 'tax', title: { en: 'Income tax return' }, dutch: 'Aangifte inkomstenbelasting', keywords: 'income return tax belastingaangifte', terms: [taxOffice] },
  { id: '30-percent', topic: 'tax', title: { en: '30% ruling' }, dutch: '30%-regeling', keywords: '30 percent ruling tax expat', terms: [taxOffice] },
  { id: 'local-taxes', topic: 'tax', title: { en: 'Local taxes' }, dutch: 'Lokale belastingen', keywords: 'water tax', terms: [municipality, { nl: 'Waterschap', en: 'Water authority' }] },
  { id: 'bank-account', topic: 'banking', title: { en: 'Opening a bank account' }, dutch: 'Bankrekening openen', keywords: 'banking account iban' },
  { id: 'payments', topic: 'banking', title: { en: 'Everyday payments' }, dutch: 'Betalen', keywords: 'ideal debit pin tikkie banking' },
  { id: 'budget', topic: 'banking', title: { en: 'Living costs' }, dutch: 'Kosten van levensonderhoud', keywords: 'cost living budget expenses banking' },
];

export const stages = [
  { id: 'before', title: { en: 'Before arrival' }, tasks: [
    { id: 'permit', guide: 'residence-permit' },
    { id: 'home', guide: 'renting' },
    { id: 'budget', guide: 'budget' },
  ] },
  { id: 'arrival', title: { en: 'On arrival' }, tasks: [
    { id: 'bsn', guide: 'bsn' },
    { id: 'bank', guide: 'bank-account' },
    { id: 'digid', guide: 'digid' },
  ] },
  { id: 'settling', title: { en: 'Settling in' }, tasks: [
    { id: 'insurance', guide: 'health-insurance' },
    { id: 'gp', guide: 'gp' },
    { id: 'tax', guide: 'tax-return' },
  ] },
];
