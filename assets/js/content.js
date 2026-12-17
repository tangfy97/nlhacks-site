import { buyingGuides } from './buying-data.js';
import { guideText } from './moving-guides.js';
// IDs connect topics, routes, tasks and saved guides. Guide text for living
// here is in moving-guides.js; a guide without text shows as in preparation.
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
const benefits = { nl: 'Dienst Toeslagen', en: 'Benefits Office' };
const municipality = { nl: 'Gemeente', en: 'Municipality' };

const list = [
  { id: 'residence-permit', topic: 'residence', title: { en: 'Residence permit' }, dutch: 'Verblijfsvergunning', keywords: 'visa immigration permits work permit', terms: [
    { nl: 'Immigratie- en Naturalisatiedienst (IND)', en: 'Immigration and Naturalisation Service' },
    { nl: 'Machtiging tot voorlopig verblijf (MVV)', en: 'Provisional residence permit' },
    { nl: 'Verblijfsvergunning voor bepaalde tijd', en: 'Temporary residence permit' },
    { nl: 'Verblijfsvergunning voor onbepaalde tijd', en: 'Permanent residence permit' },
    { nl: 'Tewerkstellingsvergunning (TWV)', en: 'Employment permit' },
    { nl: 'Gecombineerde vergunning voor verblijf en arbeid (GVVA)', en: 'Combined residence and work permit' },
  ] },
  { id: 'documents', topic: 'residence', title: { en: 'Foreign documents' }, dutch: 'Buitenlandse documenten', keywords: 'apostille birth marriage certificate translation', terms: [
    { nl: 'Legalisatie', en: 'Legalisation' }, { nl: 'Beëdigd vertaler', en: 'Sworn translator' }, { nl: 'Geboorteakte', en: 'Birth certificate' }, { nl: 'Huwelijksakte', en: 'Marriage certificate' },
  ] },
  { id: 'bsn', topic: 'residence', title: { en: 'Citizen service number (BSN)' }, dutch: 'Burgerservicenummer (BSN)', keywords: 'registration', terms: [municipality, { nl: 'Basisregistratie Personen (BRP)', en: 'Personal Records Database' }, { nl: 'Registratie Niet-ingezetenen (RNI)', en: 'Non-residents Records Database' }, { nl: 'Briefadres', en: 'Postal address for people without a home address' }] },
  { id: 'digid', topic: 'residence', title: { en: 'Digital identity (DigiD)' }, dutch: 'DigiD', keywords: 'digital identity government login' },
  { id: 'civic-integration', topic: 'residence', title: { en: 'Civic integration' }, dutch: 'Inburgering', keywords: 'exam language course integration', terms: [
    { nl: 'Basisexamen inburgering buitenland', en: 'Civic integration exam abroad' }, { nl: 'Dienst Uitvoering Onderwijs (DUO)', en: 'Education Executive Agency' },
  ] },
  { id: 'renting', topic: 'housing', title: { en: 'Finding a rental' }, dutch: 'Huurwoning zoeken', keywords: 'housing apartment renting scam', terms: [{ nl: 'Sociale huur', en: 'Social housing' }, { nl: 'Vrije sector', en: 'Homes without a maximum rent' }, { nl: 'Woningcorporatie', en: 'Housing association' }] },
  { id: 'rental-contract', topic: 'housing', title: { en: 'Rental contract' }, dutch: 'Huurcontract', keywords: 'tenancy deposit renting points', terms: [{ nl: 'Kale huur', en: 'Rent without extras' }, { nl: 'Servicekosten', en: 'Service costs' }, { nl: 'Puntentelling', en: 'Points list' }, { nl: 'Huurcommissie', en: 'Rent tribunal' }] },
  { id: 'moving-address', topic: 'housing', title: { en: 'Changing address' }, dutch: 'Verhuizing doorgeven', keywords: 'moving registration', terms: [municipality] },
  ...buyingGuides,
  { id: 'health-insurance', topic: 'health', title: { en: 'Health insurance' }, dutch: 'Zorgverzekering', keywords: 'zorgverzekering insurance', terms: [{ nl: 'Basisverzekering', en: 'Basic health insurance' }, { nl: 'Eigen risico', en: 'Deductible' }, { nl: 'Sociale Verzekeringsbank (SVB)', en: 'Social Insurance Bank' }] },
  { id: 'gp', topic: 'health', title: { en: 'Registering with a GP' }, dutch: 'Inschrijven bij de huisarts', keywords: 'huisarts doctor healthcare medical emergency dentist pharmacy pregnancy', terms: [{ nl: 'Huisartsenpost', en: 'Out-of-hours GP' }, { nl: 'Spoedeisende hulp (SEH)', en: 'Emergency department' }, { nl: 'Tandarts', en: 'Dentist' }, { nl: 'Apotheek', en: 'Pharmacy' }, { nl: 'Verloskundige', en: 'Midwife' }, { nl: 'Kraamzorg', en: 'Maternity care at home' }] },
  { id: 'healthcare-allowance', topic: 'health', title: { en: 'Healthcare allowance' }, dutch: 'Zorgtoeslag', keywords: 'benefits health insurance', terms: [benefits] },
  { id: 'tax-return', topic: 'tax', title: { en: 'Income tax return' }, dutch: 'Aangifte inkomstenbelasting', keywords: 'income return tax belastingaangifte', terms: [taxOffice] },
  { id: 'allowances', topic: 'tax', title: { en: 'Allowances and child benefit' }, dutch: 'Toeslagen', keywords: 'benefits rent childcare children family', terms: [
    benefits, { nl: 'Huurtoeslag', en: 'Rent allowance' }, { nl: 'Kinderopvangtoeslag', en: 'Childcare allowance' }, { nl: 'Kindgebonden budget', en: 'Child budget' }, { nl: 'Kinderbijslag', en: 'Child benefit' },
  ] },
  { id: '30-percent', topic: 'tax', title: { en: 'Expat tax scheme' }, dutch: 'Expatregeling', keywords: '30% ruling 30 percent ruling tax expat', terms: [{ nl: '30%-regeling', en: '30% ruling, the earlier name' }, taxOffice] },
  { id: 'local-taxes', topic: 'tax', title: { en: 'Local taxes' }, dutch: 'Lokale belastingen', keywords: 'water tax', terms: [municipality, { nl: 'Waterschap', en: 'Water authority' }, { nl: 'Afvalstoffenheffing', en: 'Waste tax' }] },
  { id: 'bank-account', topic: 'banking', title: { en: 'Opening a bank account' }, dutch: 'Bankrekening openen', keywords: 'banking account iban', terms: [{ nl: 'Basisbetaalrekening', en: 'Basic payment account' }] },
  { id: 'payments', topic: 'banking', title: { en: 'Everyday payments' }, dutch: 'Betalen', keywords: 'ideal wero debit pin tikkie banking transport train', terms: [{ nl: 'Pinnen', en: 'Paying by debit card' }, { nl: 'OV-chipkaart', en: 'Older public transport card' }, { nl: 'OV-pas', en: 'New public transport card' }] },
  { id: 'budget', topic: 'banking', title: { en: 'Living costs' }, dutch: 'Kosten van levensonderhoud', keywords: 'cost living budget expenses banking' },
];
export const guides = list.map(guide => ({ ...guide, ...guideText[guide.id] }));
