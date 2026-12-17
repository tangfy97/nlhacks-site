// Guide text for living here, keyed by guide ID. A section holds a title, a body
// and, where it helps, a list or a table. Every guide names its official sources.
const reviewedOn = '17 December 2026';
const rijk = 'https://www.rijksoverheid.nl/';
const tax = 'https://www.belastingdienst.nl/wps/wcm/connect/';
const ind = 'https://ind.nl/en/';
const gov = 'https://www.government.nl/';
const hc = 'https://www.huurcommissie.nl/';
const years = ['', '2026', '2027'];

const guide = (sections, sources) => ({
  reviewedOn,
  sections: sections.map(([title, body, extra = {}]) => ({title, body, ...extra})),
  sources: sources.map(([name, url]) => ({name, url})),
});

export const guideText = {
  'residence-permit': guide([
    ['Do you need one?', 'With an EU, EEA or Swiss passport you do not. A valid passport or ID card is enough for the first three months. After that you need to work, study, look for work or have enough money to live on. Everyone else needs a residence permit to stay longer than 90 days.'],
    ['Do you also need an MVV?', 'An MVV (entry visa) lets you travel here to collect your permit. You apply for both at the same time. You do not need an MVV with a passport from Australia, Canada, Japan, Monaco, New Zealand, South Korea, the United Kingdom, the United States or Vatican City. You still need the permit.'],
    ['Who applies', 'The IND (immigration service) decides on every permit. Who sends the application depends on why you are moving.', {list: [
      'Highly skilled work: your employer, which normally has to be a recognised sponsor.',
      'European Blue Card: you or your employer. The employer does not have to be recognised.',
      'Other paid work: usually your employer.',
      'University: your university.',
      'Partner or child: usually the family member who lives here. They need enough income of their own.',
      'Your own business: you. Citizens of the US and Japan can use a treaty, usually with at least €4,500 invested.',
      'Orientation year after a degree or research: you, within three years.',
    ]}],
    ['Salary and money you need', 'Gross per month, without holiday pay. The amount on the day of the application counts for a first highly skilled migrant permit.', {table: {head: years, rows: [
      ['Highly skilled, 30 or older', '€5,942', '€6,168'],
      ['Highly skilled, under 30', '€4,357', '€4,523'],
      ['Highly skilled, after a recent degree', '€3,122', '€3,241'],
      ['European Blue Card', '€5,942', '€6,168'],
      ['Blue Card, after a recent degree', '€4,754', '€4,935'],
      ['University student, to live on', '€1,130.77', '€1,167.64'],
    ]}}],
    ['How long it takes', 'The legal limit is 90 days for most permits and 60 days for students. It is often quicker with a recognised sponsor. Application fees go up on 1 January 2027, so check the amount on the day you apply.'],
    ['After a positive decision', 'If you need an MVV, visit the embassy within three months of the decision. Miss that and you have to apply again. In the Netherlands, give your photo and fingerprints if the IND still needs them, then collect your card in person.'],
    ['TB test', 'You may need a tuberculosis test within three months of getting your permit. Citizens of many countries are exempt, as are children aged 11 or younger. Check the list from the IND first.'],
    ['Tell the IND about changes', 'Report a new job, lost job, lower salary, ended study or ended relationship within four weeks. If you lose highly skilled work, you usually have three months to find a new job. That can be six if you became unemployed on or after 22 May 2026 and have held this permit for at least two years. Your permit must still be valid.'],
  ], [
    ['IND · Staying as an EU, EEA or Swiss citizen', ind + 'residence-permits/eu-eea-or-swiss-citizens/staying-in-the-netherlands-as-an-eu-eea-or-swiss-citizen'],
    ['IND · Who does not need an MVV', ind + 'mvv-exemptions'],
    ['IND · Highly skilled migrant', ind + 'residence-permits/work/highly-skilled-migrant'],
    ['IND · European Blue Card', ind + 'residence-permits/work/european-blue-card-residence-permit'],
    ['IND · Student', ind + 'residence-permits/study/student-residence-permit-for-university-or-higher-professional-education'],
    ['IND · Partner', ind + 'residence-permits/family-and-partner/residence-permit-for-partner/check-the-requirements'],
    ['IND · Self-employed', ind + 'residence-permits/work/residence-permit-self-employed-person'],
    ['IND · Orientation year', ind + 'residence-permits/work/residence-permit-for-orientation-year'],
    ['IND · Required amounts 2026', ind + 'required-amounts-income-requirements'],
    ['IND · Fees and amounts 2027', ind + 'news/fees-and-required-amounts-for-2027-known'],
    ['IND · Decision periods', ind + 'after-your-application/decision-periods'],
    ['IND · Requirements for everyone', ind + 'requirements-that-apply-to-everyone'],
    ['IND · TB test, exempt nationalities (PDF)', ind + 'forms/7644.pdf'],
    ['IND · Report changes', ind + 'report-changes-in-situation'],
  ]),

  documents: guide([
    ['What to bring', 'Collect these before you leave. Getting an original from abroad can take much longer.', {list: [
      'Birth certificate for everyone who is moving',
      'Marriage, partnership or divorce papers',
      'Adoption or custody papers for children',
      'Diplomas, if your permit or profession needs them',
    ]}],
    ['Legalisation', 'Legalisation proves that a signature or stamp is real. Many countries use one stamp for this, called an apostille. The country that issued the document gives it, so you cannot get one in the Netherlands for a foreign certificate. Official papers from another EU country usually do not need legalisation.'],
    ['Translation', 'The IND accepts Dutch, English, French and German. Anything else needs a sworn translator. Municipalities can have their own rules, so check with yours. A translation made abroad may need legalisation too.'],
    ['How old they can be', 'For the IND, a legalised birth or marriage certificate generally has no expiry date. A declaration that you are unmarried cannot be older than six months.'],
  ], [
    ['IND · Translation and legalisation', ind + 'translation-and-legalisation-of-documents'],
    ['NetherlandsWorldwide · Apostille', 'https://www.netherlandsworldwide.nl/legalisation/where-get-apostille'],
    ['NetherlandsWorldwide · Documents from an EU country', 'https://www.netherlandsworldwide.nl/legalisation/foreign-documents/belgium'],
  ]),

  bsn: guide([
    ['Two ways to register', 'Your BSN (citizen service number) comes from registering. Where you register depends on how long you stay.', {list: [
      'At least four months in half a year: the BRP (population register), at the municipality where you live.',
      'Shorter, or living abroad: the RNI (register for non-residents), at a special desk.',
    ]}],
    ['Staying four months or longer', 'Register within five days of arriving. Everyone who moved with you has to come. If you are still waiting for a residence permit that you need, the five days do not apply yet. Registration is free.'],
    ['If there is no appointment in time', 'Book straight away and keep the confirmation. Some cities count the booking. In The Hague, your registration can start on the day you booked, if you booked after moving here. Amsterdam’s city offices need no appointment, except in Weesp.'],
    ['Staying less than four months', 'Since January 2026, only people with a European passport can choose from all 19 desks. With any other passport you can only go to Breda or Venlo. You get your BSN at the desk. If you stay longer after all, register with your municipality and keep the same number.'],
    ['What to bring', 'Passport or ID card, proof that you live at the address, proof of your right to stay if you need a permit, and original birth and marriage certificates. Your municipality’s site has the exact list.'],
    ['If your landlord says no', 'You register where you really live. Your landlord’s permission does not decide that. Show the municipality your contract and explain the situation. Never register at an address where you do not live, and do not buy one online.'],
    ['If you have no address', 'Ask the municipality about a briefadres (postal address). It is only for people without a home address, or in an institution.'],
    ['Starting work without a BSN', 'You can start if you are allowed to work. Show your employer that you have applied. Without that proof, 52% tax may be withheld from your pay.'],
  ], [
    ['Government.nl · Register as a resident', gov + 'themes/government-and-democracy/personal-data/question-and-answer/when-should-i-register-with-the-personal-records-database-as-a-resident'],
    ['Rijksoverheid · Registering within five days', rijk + 'themas/overheid-en-democratie/digitale-overheid/digitale-veiligheid-en-identiteit/vraag-en-antwoord/privacy-en-persoonsgegevens/wanneer-in-brp-inschrijven'],
    ['NetherlandsWorldwide · Register as a non-resident', 'https://www.netherlandsworldwide.nl/non-residents-records-database/register'],
    ['The Hague · First registration', 'https://www.denhaag.nl/en/moving-and-immigration/1st-brp-registration-when-coming-from-abroad-with-residence-permit-you-do-not-have-a-bsn/'],
    ['Amsterdam · Moving from abroad', 'https://www.amsterdam.nl/english/en/moving-abroad-immigration'],
    ['RvIG · Registering where you live', 'https://www.rvig.nl/inschrijven-brp-op-een-adres-zonder-woonbestemming'],
    ['Rijksoverheid · Postal address', rijk + 'themas/familie-zorg-en-gezondheid/beschermd-wonen-en-maatschappelijke-opvang/vraag-en-antwoord/gemeenten/kan-ik-een-briefadres-krijgen-als-ik-geen-vast-woonadres-heb'],
    ['Belastingdienst · Anonymous rate', tax + 'bldcontenten/belastingdienst/business/payroll_taxes/you_are_not_established_in_the_netherlands_are_you_required_to_withhold_payroll_taxes/when_you_are_going_to_withhold_payroll_taxes/obtain_the_data_required_for_the_payroll_taxes/anonymous_rate'],
  ]),

  digid: guide([
    ['What it is for', 'DigiD is your personal login for the government, your health insurer, your pension and many hospitals. Never share it, not even with someone who helps you.'],
    ['Before you apply', 'You need a BSN, an address registered with a Dutch municipality and a phone that gets text messages. A foreign number works.'],
    ['Apply and activate', 'Apply on the DigiD site. A code comes by post, usually within five working days. Activate within 21 days or you have to start again. The letter goes to your registered address, so update that first if you have moved.'],
    ['Children', 'You can help a child under 14 apply. From 14, they apply themselves.'],
    ['If you live abroad', 'There is a separate route. You collect a code at a service desk or by video call.'],
  ], [
    ['DigiD · Apply', 'https://www.digid.nl/en/apply-and-activate/apply-digid'],
    ['DigiD · Activate', 'https://www.digid.nl/en/apply-and-activate/activate-your-digid'],
    ['DigiD · Text message check', 'https://www.digid.nl/inlogmethodes/sms-controle'],
    ['NetherlandsWorldwide · Apply from abroad', 'https://www.netherlandsworldwide.nl/digid-abroad/how-to-apply'],
  ]),

  'civic-integration': guide([
    ['Two separate duties', 'The exam abroad comes before you move. Civic integration happens after you arrive. Being exempt from one does not mean you are exempt from the other.'],
    ['The exam abroad', 'It is mainly for people who need an MVV (entry visa) to join a partner. It tests speaking, reading and knowledge of Dutch society. The full exam costs €150 and you get the result within eight weeks. Apply for your MVV within one year of passing.'],
    ['Who does not need the exam', 'You are exempt if you do not need an MVV, or if you join someone who is here for a temporary purpose such as highly skilled work or study. Some diplomas also count.'],
    ['Civic integration in the Netherlands', 'Many people who come for family have to do it. People who are here temporarily for work or study do not, and neither do EU, EEA and Swiss citizens. DUO writes to you if it applies.'],
    ['What happens then', 'Your municipality invites you and makes a personal plan with you. You then have three years. You normally arrange and pay for your own course if you came for family. Ask for more time before the deadline if you are ill or have another good reason.'],
    ['Turkish citizens', 'Since 1 January 2022, most people with Turkish nationality who come for family have to pass the exam and do civic integration. Some English pages still say otherwise.'],
  ], [
    ['IND · Exam abroad', ind + 'civic-integration-exam-abroad'],
    ['DUO · Register and pay for the exam', 'https://english.naarnederland.nl/registering-for-the-exam'],
    ['IND · Temporary purposes', ind + 'temporary-residence-purposes-under-the-civic-integration-act'],
    ['Rijksoverheid · Who has to integrate', rijk + 'themas/migratie-en-reizen/inburgeren-in-nederland/vraag-en-antwoord/immigratie-naar-nederland/moet-ik-als-nieuwkomer-inburgeren'],
    ['Government.nl · Civic Integration Act', gov + 'themes/migration-and-travel/integration-in-the-netherlands/civic-integration-act'],
    ['Rijksoverheid · Turkish nationality', rijk + 'themas/migratie-en-reizen/inburgeren-in-nederland/nieuwe-wet-inburgering/vraag-en-antwoord/immigratie-naar-nederland/inburgeren-turkse-nationaliteit'],
  ]),

  renting: guide([
    ['Where to look', 'Most newcomers start with private landlords, because social housing often has a waiting list of years.', {list: [
      'Employer or university: ask first, some have homes or rooms.',
      'Private landlord or agent: the quickest route, and often the most expensive.',
      'Social housing: register early. There are income limits and long waits.',
      'Short stay: useful for the first weeks. Check whether you can register there.',
    ]}],
    ['Check before you pay', 'Scammers copy photos and rent out homes they do not own.', {list: [
      'See the home yourself, or ask someone you trust to go or join by live video.',
      'Look up the owner at the Kadaster (land registry) for €3.70 and compare it with the name on the contract.',
      'Search for the photos and the address online.',
      'Stop if the price is far below similar homes, the owner is “abroad”, or you must pay at once to a foreign account.',
    ]}],
    ['Can you register there?', 'Ask before you sign. You need to register within five days if you stay four months or longer. A holiday home or an illegal sublet can cost you the home.'],
    ['Does the city need a permit?', 'Some cities ask for a permit for certain rentals, or limit how many people can share. Rules differ per municipality, so check the address with yours.'],
    ['Costs you should not pay', 'A landlord cannot ask for key money or charge you for drawing up the contract. An agent who works for the landlord cannot charge you a fee. You only pay an agent you hired yourself to search for you.'],
  ], [
    ['Government.nl · Step-by-step plan for tenants', gov + 'themes/building-and-housing/housing/rented-housing/step-by-step-plan-for-tenants'],
    ['Fraudehelpdesk · Check before you rent', 'https://www.fraudehelpdesk.nl/campagnes/een-dak-boven-je-hoofd-of-van-je-centen-beroofd/'],
    ['Kadaster · Ownership information', 'https://www.kadaster.nl/producten/woning/eigendomsinformatie'],
    ['Rijksoverheid · Costs a landlord can charge', rijk + 'themas/bouwen-en-wonen/woning-huren/vraag-en-antwoord/woning-huren/welke-extra-kosten-mag-verhuurder-bij-een-huurcontract-vragen'],
    ['Rijksoverheid · Waiting for social housing', rijk + 'documenten/vraag-en-antwoord/huurwoning-zoeken/hoe-lang-duurt-het-voordat-ik-een-huurwoning-krijg'],
    ['Study in NL · Student housing', 'https://www.studyinnl.org/life-in-nl/finding-a-place-to-live'],
  ]),

  'rental-contract': guide([
    ['How long it lasts', 'Since 1 July 2024, a contract normally has no end date. A temporary one is only allowed in certain cases, for example if you rent in another municipality for your studies. Being an expat is not one of them.'],
    ['What has to be in writing', 'You should get the contract, the points list for the home, the landlord’s contact details, the rules for the deposit and a breakdown of service costs.'],
    ['Your deposit', 'It can be at most two months’ rent without extras. You should get it back within 14 days of the end of the contract, or 30 days if the landlord makes allowed deductions. Normal wear is not a reason to keep it.'],
    ['Is the rent too high?', 'A points system sets the maximum for most homes. It looks at size, energy label, value and facilities. These are the limits for a new contract on a self-contained home. Rooms have their own points table.', {table: {head: ['Points', '2026', '2027'], rows: [
      ['Up to 143', 'At most €932.93', 'At most €959.71'],
      ['144 to 186', 'At most €1,228.07', 'At most €1,263.32'],
      ['187 or more', 'No maximum', 'No maximum'],
    ]}}],
    ['Ask for a review', 'The Huurcommissie (rent tribunal) can check your starting rent if you ask within six months of the start of your contract. It costs €25, which you get back if you win. Keep paying your rent while you wait.'],
    ['Rent increases', 'In 2027, rent can rise by at most 5.2% for homes with 144 to 186 points and 4.1% for homes without a maximum rent. For social housing, the normal limit is 4.1% until 1 July 2027. Your contract can set a lower increase.'],
    ['When you get the keys', 'Take dated photos of every room and the meters. List any damage and ask the landlord to sign. This protects your deposit.'],
    ['Where to get help', 'Every municipality has a reporting point for bad landlords. The Juridisch Loket (legal advice desk) helps people with a low income for free. In Amsterdam, !WOON gives free advice to tenants.'],
  ], [
    ['Rijksoverheid · Temporary contracts', rijk + 'themas/bouwen-en-wonen/woning-verhuren/woningwet-regels-voor-woningcorporaties/vraag-en-antwoord/huurwoning-zoeken/wanneer-kan-ik-tijdelijk-huren'],
    ['Rijksoverheid · Deposit', rijk + 'documenten/vraag-en-antwoord/woning-huren/woning-huren-waarborgsom'],
    ['Huurcommissie · Rent limits 2026', hc + 'actueel/nieuws/2025/12/23/wettelijke-wijzigingen-per-1-januari-2026'],
    ['Rijksoverheid · Rent limits 2027', rijk + 'actueel/nieuws/2026/12/04/grensbedragen-voor-woningtoewijzing-huurprijzen-en-huurtoeslag-voor-2027-bekend'],
    ['Huurcommissie · Review your starting rent', hc + 'onderwerpen/huurder-vrije-sector/huurprijs-punten-vrije-sector-huurder/verlaging-aanvangshuurprijs'],
    ['Huurcommissie · Costs', hc + 'onderwerpen/procedure/procedure-starten/kosten'],
    ['Rijksoverheid · Rent increase 2027, middle segment', rijk + 'documenten/vraag-en-antwoord/woning-huren/maximale-huurverhoging-middenhuur-2027'],
    ['Rijksoverheid · Rent increase 2027, free sector', rijk + 'documenten/vraag-en-antwoord/woning-huren/maximale-huurverhoging-vrijesectorhuur-2027'],
    ['Rijksoverheid · Rent increase until July 2027', rijk + 'actueel/nieuws/2025/12/15/maximale-huurverhoging-2026-in-sociale-sector-41-middenhuur-61-en-vrije-sector-44'],
    ['Juridisch Loket · Contact', 'https://www.juridischloket.nl/contact/'],
    ['!WOON · Check your rights', 'https://www.wooninfo.nl/check-je-recht/'],
  ]),

  'moving-address': guide([
    ['When to report it', 'Tell the municipality you are moving to. You can do it from four weeks before the move until five days after. Report later and your official moving date becomes the day you reported it. You can also get a fine of up to €325.'],
    ['What you need', 'ID and proof that you live at the new address, such as a contract or written consent from the person you live with. Include everyone who moves with you.'],
    ['Who is told automatically', 'Your old municipality hears it from the new one. If you report on time, the IND is told too. Tell your bank, employer and insurer yourself.'],
    ['Leaving the Netherlands', 'Deregister if you will be abroad for more than eight months in a year, even if you keep your home here. You can do it from five days before you leave. Your BSN stays the same.'],
  ], [
    ['Government.nl · Change of address', gov + 'themes/government-and-democracy/municipalities/question-and-answer/how-do-i-inform-the-municipality-of-a-change-of-address'],
    ['Government.nl · Deregister', gov + 'documents/question-and-answer/when-should-i-deregister-from-the-personal-records-database'],
    ['IND · Obligations for families', ind + 'obligations-foreign-national-and-sponsor-of-family-member'],
  ]),

  'health-insurance': guide([
    ['Do you need Dutch insurance?', 'Usually yes if you live or work here. These are the main exceptions.', {list: [
      'You only study and have no paid job: you usually cannot take it out. Keep cover from home or a student policy.',
      'Your employer abroad posted you here and you have an A1 certificate: you usually stay insured at home.',
      'You are only visiting: your insurer at home stays responsible.',
    ]}],
    ['The four months', 'Take out insurance within four months of the day you have to be insured. That is often the day you move or start work. If you are on time, your cover starts on that day and you pay premium from then. If you are late, your cover starts when you sign up. You pay any earlier medical bills yourself.'],
    ['If you are not sure', 'Ask the SVB (social insurance bank) to check whether you are insured under the long-term care act. That decides whether you need health insurance. It can take up to eight weeks.'],
    ['What it costs', 'Insurers set their own premium. The eigen risico (deductible) is what you pay yourself each year before most cover starts. GP visits do not count towards it.', {table: {head: years, rows: [
      ['Average premium per month', '€157', '€169.83'],
      ['Deductible per year', '€385', '€400'],
      ['Children under 18', 'Free', 'Free'],
    ]}}],
    ['Choosing a policy', 'Every insurer has to accept you for the basic policy. The government decides what it covers. Compare the premium and which hospitals have a contract. Extra cover, for example for the dentist, is optional, and an insurer can refuse you for it.'],
    ['Children', 'Children need their own registration with an insurer. Register a newborn within four months of birth.'],
    ['If you get a letter from the CAK', 'It means you seem to be uninsured. Act within three months. The fine is €529.74 in 2026. After two fines the CAK takes out insurance for you and charges the premium. If you think you are exempt, ask the SVB for a check straight away.'],
    ['Switching', 'You can change insurer once a year. Choose a new one by 31 December and it cancels the old policy for you.'],
  ], [
    ['Government.nl · When to take out insurance', gov + 'themes/migration-and-travel/immigration-to-the-netherlands/question-and-answer/health-insurance/when-do-i-need-to-take-out-health-insurance-if-i-come-to-live-in-the-netherlands'],
    ['SVB · Students and interns', 'https://www.svb.nl/en/the-wlz-scheme/insurance-under-the-wlz-scheme/you-are-a-student-or-doing-an-internship'],
    ['SVB · Working in the Netherlands', 'https://www.svb.nl/en/the-wlz-scheme/insurance-under-the-wlz-scheme/you-work-in-the-netherlands'],
    ['SVB · Ask for a check', 'https://svb.nl/en/the-wlz-scheme/assessment-of-your-wlz-insurance-position/apply-for-an-assessment-of-your-wlz-insurance-position'],
    ['Rijksoverheid · Premium', rijk + 'documenten/vraag-en-antwoord/zorgverzekering/premie-zorgverzekering'],
    ['Rijksoverheid · Deductible', rijk + 'documenten/vraag-en-antwoord/zorgverzekering/eigen-risico-zorgverzekering'],
    ['Government.nl · Basic insurance', gov + 'themes/family-health-and-care/health-insurance/standard-health-insurance'],
    ['CAK · Fines', 'https://www.hetcak.nl/en/uninsured/have-been-fined/why-fined/'],
    ['Government.nl · Switching', gov + 'documents/question-and-answer/health-insurance/when-and-how-can-i-change-my-health-insurance'],
  ]),

  gp: guide([
    ['Why you need one', 'The huisarts (GP) is the first person you call about your health, and refers you to a specialist. Registering is not compulsory, but it is much easier than looking for a doctor when you are ill.'],
    ['How to register', 'Call practices near your home and ask whether they take new patients. A practice can refuse if it is full or you live too far away. Your health insurer can then help you find one. Ask your old doctor for your records.'],
    ['Who to call', 'Save these before you need them.', {table: {head: ['When', 'Call'], rows: [
      ['Normal opening hours', 'Your GP'],
      ['Evening, night or weekend, and it cannot wait', 'The local huisartsenpost (out-of-hours GP)'],
      ['A life is in danger', '112'],
    ]}}],
    ['Emergency departments', 'Call the GP or the huisartsenpost before you go to hospital, unless a life is in danger. Hospital care counts towards your deductible. GP care does not.'],
    ['Dentist and pharmacy', 'Find a tandarts (dentist) yourself. The basic policy covers most dental care for children, but usually not for adults. Register with a pharmacy near you and bring a list of your medicines.'],
    ['If you are pregnant', 'Contact a verloskundige (midwife) yourself. Try to arrange kraamzorg (maternity care at home) before week 16.'],
    ['Vaccinations for children', 'The national programme is free and voluntary. Bring your child’s vaccination record to the local youth health clinic and ask what is missing.'],
  ], [
    ['Rijksoverheid · Choosing a GP', rijk + 'themas/familie-zorg-en-gezondheid/eerstelijnszorg/vraag-en-antwoord/eerstelijnszorg/ben-ik-vrij-om-zelf-een-huisarts-te-kiezen-en-hoe-verander-ik-van-huisarts'],
    ['Rijksoverheid · Out-of-hours and emergency care', rijk + 'themas/familie-zorg-en-gezondheid/zorgverzekering/vraag-en-antwoord/eerstelijnszorg/huisartsenpost-spoedeisende-hulp'],
    ['Zorginstituut · Dental care', 'https://www.zorginstituutnederland.nl/verzekerde-zorg/m/mondzorg'],
    ['Zorginstituut · Midwife', 'https://www.zorginstituutnederland.nl/verzekerde-zorg/v/verloskundige-zorg-zvw'],
    ['Rijksoverheid · Pregnancy', rijk + 'documenten/vraag-en-antwoord/zwangerschap-en-geboorte/informatie-over-zwanger-zijn-in-nederlandse-gebarentaal-ngt'],
    ['RIVM · Vaccinations', 'https://rijksvaccinatieprogramma.nl/en/what-is-the-national-immunisation-programm/who-it-is-for'],
  ]),

  'healthcare-allowance': guide([
    ['Who can get it', 'You are 18 or older, have Dutch basic insurance, live here lawfully, and your income and savings are under the limit. A student policy or insurance from abroad does not count.'],
    ['The limits', 'Income is for the whole year. Savings and investments count on 1 January.', {table: {head: years, rows: [
      ['Income, alone', '€40,857', '€43,017'],
      ['Income, with a partner', '€51,142', '€54,290'],
      ['Savings, alone', '€146,011', '€119,122'],
      ['Savings, with a partner', '€184,633', '€158,748'],
    ]}}],
    ['How to apply', 'Log in to Mijn toeslagen (My allowances) with DigiD. For 2026 you can apply until 31 December 2027. You usually hear back within five weeks.'],
    ['Avoid paying it back', 'You get the allowance in advance, based on the income you expect. Report changes in income, partner or insurance within four weeks.'],
  ], [
    ['Dienst Toeslagen · Income limits', tax + 'nl/zorgtoeslag/content/maximaal-inkomen-voor-zorgtoeslag'],
    ['Dienst Toeslagen · Savings limits', tax + 'nl/zorgtoeslag/content/maximaal-vermogen-zorgtoeslag'],
    ['Dienst Toeslagen · Other nationalities', tax + 'nl/zorgtoeslag/content/zorgtoeslag-andere-nationaliteit'],
    ['Dienst Toeslagen · Which insurance counts', tax + 'nl/zorgtoeslag/content/voor-welke-zorgverzekering-zorgtoeslag'],
    ['Dienst Toeslagen · Deadlines', tax + 'nl/toeslagen/content/tot-wanneer-kan-ik-toeslag-aanvragen'],
  ]),

  'tax-return': guide([
    ['The year you moved', 'You lived here for only part of that year, so you file a special return, the M-aangifte (migration return). You can do it online with DigiD or ask for the paper form.'],
    ['Do you have to file?', 'Yes if you get a letter that asks you to. Without a letter, you still have to file if you owe more than €58 for 2026. Filing can also get you money back, often because you worked for only part of the year.'],
    ['Deadline', 'The date in your letter counts. Without a letter, file before 14 July of the next year. For 2026 that is before 14 July 2027. You can ask for more time before the deadline.'],
    ['Income and savings abroad', 'While you live here you report your worldwide income and assets. Rules against double taxation often mean you do not pay twice, but you still have to report it.'],
    ['What to keep', 'The date you moved, yearly income statements from every employer, foreign tax papers, and bank and investment balances on 1 January.'],
    ['After you file', 'You usually hear something within three months. The final decision for a year in which you moved can take up to three years.'],
  ], [
    ['Belastingdienst · Return for the year you moved', tax + 'en/individuals/content/partly-living-outside-the-netherlands-m-tax-return'],
    ['Belastingdienst · Who has to file', tax + 'bldcontentnl/belastingdienst/prive/inkomstenbelasting/hoe_werkt_inkomstenbelasting/aangifte_doen/aangifte-doen'],
    ['Belastingdienst · Minimum amounts', tax + 'bldcontentnl/belastingdienst/prive/inkomstenbelasting/hoe_werkt_inkomstenbelasting/aanslag/definitieve_aanslag'],
    ['Belastingdienst · Income from abroad', tax + 'nl/buitenland/content/wonen-in-nederland-buitenlands-inkomen'],
  ]),

  '30-percent': guide([
    ['What it does', 'Your employer can pay part of your salary tax-free to cover the extra costs of working abroad. It used to be called the 30% ruling. Your employer decides whether to offer it.'],
    ['Who can use it', 'You are employed and were recruited from abroad. You lived more than 150 km from the Dutch border for more than 16 of the 24 months before your first working day. Your taxable salary must be above the limit.', {table: {head: ['Taxable salary in 2026', 'More than'], rows: [
      ['Most employees', '€48,013'],
      ['Under 30 with a master’s degree', '€36,497'],
    ]}}],
    ['It is not your total salary', 'The limit applies to what is left after the tax-free part is taken out. Researchers at certain institutions do not have a salary limit.'],
    ['Apply within four months', 'You and your employer apply together. Do it within four months of your first working day, and it counts from that day. Later, it only counts from a later date. You can send your BSN afterwards.'],
    ['How much and how long', 'At most five years, and over at most €262,000 of salary in 2026. The maximum is 30% in 2026. From 2027 it is 27%, unless you already used the scheme in 2023.'],
    ['Changes in 2027', 'If you started in 2025 or later, a higher salary limit also applies from 2027. Check the amount with your employer before you plan around it.'],
    ['Driving licence', 'With this scheme you can exchange a driving licence from any country, under some conditions.'],
  ], [
    ['Belastingdienst · Conditions', tax + 'nl/buitenland/content/ik-kom-in-nederland-werken-30-procent-regeling-aanvragen'],
    ['Belastingdienst · Salary limits', tax + 'bldcontenten/belastingdienst/business/payroll_taxes/you_are_not_established_in_the_netherlands_are_you_required_to_withhold_payroll_taxes/when_you_are_going_to_withhold_payroll_taxes/etraterritorial_costs_and_the_30percent-facility/conditions_attached_to_the_30percent-facility/expertise_requirement'],
    ['Belastingdienst · Application form 2026 (PDF)', 'https://download.belastingdienst.nl/belastingdienst/docs/applic_2026_Inc_tax_nat_insur_lh5981z61foleng.pdf'],
    ['Rijksoverheid · Changes from 2027', rijk + 'themas/werk/inkomstenbelasting/belastingvoordeel-buitenlandse-werknemers'],
    ['RDW · Exchange a driving licence', 'https://www.rdw.nl/en/driving-licence/foreign-driving-licence/exchanging-a-foreign-driving-licence'],
  ]),

  allowances: guide([
    ['What you may get', 'These come from the Dienst Toeslagen (benefits office), apart from child benefit, which comes from the SVB.', {list: [
      'Zorgtoeslag, for health insurance',
      'Huurtoeslag, for rent',
      'Kinderopvangtoeslag, for childcare',
      'Kindgebonden budget, extra help for families with a lower income',
      'Kinderbijslag, child benefit for most families',
    ]}],
    ['Rent', 'It depends on your income, rent, age and household. You have to be registered at the address. Since 2026 a higher rent no longer rules you out. On 1 January 2027 your savings can be at most €39,480 per person.'],
    ['Childcare', 'You and your partner usually both need to work or study. The provider must be in the LRK (childcare register). Apply within three months of the start. If childcare starts on 1 May, apply by 31 July.'],
    ['Child benefit', 'Claim it from the SVB when you start living or working here. For the last quarter of 2026 it is €298.40 for a child up to 5, €362.35 from 6 to 11 and €426.29 from 12 to 17.'],
    ['Deadlines', 'For health, rent and the child budget, you can apply for 2026 until 31 December 2027.'],
    ['Avoid paying it back', 'Allowances are paid in advance. Estimate your income on the high side and report changes within four weeks. After the year ends, the office compares the estimate with your real income.'],
  ], [
    ['Dienst Toeslagen · Apply', tax + 'bldcontenten/belastingdienst/individuals/benefits/how_do_benefits_work/i_want_to_apply_for_a_benefit/i_want_to_apply_for_a_benefit'],
    ['Dienst Toeslagen · Deadlines', tax + 'nl/toeslagen/content/tot-wanneer-kan-ik-toeslag-aanvragen'],
    ['Dienst Toeslagen · Rent allowance since 2026', tax + 'nl/huurtoeslag/content/huurtoeslag-verandert-vanaf-2026'],
    ['Dienst Toeslagen · Savings and rent allowance', tax + 'nl/huurtoeslag/content/maximaal-vermogen-huurtoeslag'],
    ['Dienst Toeslagen · Childcare allowance', tax + 'nl/kinderopvangtoeslag/content/kan-ik-kinderopvangtoeslag-krijgen'],
    ['Dienst Toeslagen · Child budget', tax + 'bldcontentnl/belastingdienst/prive/toeslagen/kindgebonden-budget/voorwaarden/'],
    ['SVB · Child benefit amounts', 'https://www.svb.nl/en/child-benefit/amounts-and-payment-dates/child-benefit-amounts'],
    ['Dienst Toeslagen · Report a change', tax + 'bldcontentnl/belastingdienst/prive/toeslagen/wijzigingen_doorgeven/wijzigingen_doorgeven'],
  ]),

  'local-taxes': guide([
    ['Two separate bills', 'Your gemeente (municipality) and your waterschap (water authority) each send their own. Amounts differ a lot from place to place.', {list: [
      'Municipality: afvalstoffenheffing (waste) and sometimes rioolheffing (sewer).',
      'Water authority: a fixed amount per home, and a charge for cleaning waste water.',
    ]}],
    ['Tenants and owners', 'Property tax is for owners. Tenants usually pay for waste and the water charges. In The Hague, for example, a tenant only pays the waste tax to the municipality.'],
    ['One person or more', 'For waste water, one person pays for one unit and two or more people pay for three. Check that the number is right.'],
    ['When to pay', 'Bills often come early in the year. The last payment date is on the bill. If you cannot pay, ask about paying in parts or kwijtschelding (waiving part or all of the bill) before that date.'],
  ], [
    ['Rijksoverheid · Municipal taxes', rijk + 'themas/overheid-en-democratie/financien-gemeenten-en-provincies/belastinginkomsten-en-specifieke-uitkeringen-gemeenten-en-provincies/gemeentelijke-belastingen/vraag-en-antwoord/gemeenten/welke-belastingen-heft-de-gemeente'],
    ['The Hague · Municipal tax bill', 'https://www.denhaag.nl/en/taxes/municipal-tax-assessment/'],
    ['Regionale Belasting Groep · Your bill explained', 'https://www.derbg.nl/brief-uitleg/aanslagbiljet-belastingen/'],
  ]),

  'bank-account': guide([
    ['Do you need a Dutch account?', 'Not always. An employer or landlord cannot refuse a euro account from another EU or EEA country for transfers and direct debits. A Dutch card and app do make daily life easier.'],
    ['Without a BSN', 'Banks have different rules. These are two examples, not recommendations.', {list: [
      'ABN AMRO says you can open an account first and add your BSN within 120 days. You do need a Dutch home address.',
      'Rabobank does not open an account online without a BSN.',
    ]}],
    ['What to have ready', 'Passport or ID, Dutch address and, if you need one, your residence document. The bank can ask where your money comes from.'],
    ['If a bank says no', 'Anyone who lives lawfully in the EU can ask for a basisbetaalrekening (basic payment account). You can pay and get paid with it, but you cannot go overdrawn. A bank can only refuse it for specific legal reasons.'],
  ], [
    ['De Nederlandsche Bank · Foreign account numbers', 'https://www.dnb.nl/en/payments/how-do-payments-work/sepa-and-iban-discrimination/'],
    ['Rijksoverheid · If you cannot get an account', rijk + 'themas/economie/betalingsverkeer/vraag-en-antwoord/betalingsverkeer/afwijzing-betaalrekening-consument'],
    ['Rijksoverheid · Basic payment account', rijk + 'themas/economie/betalingsverkeer/vraag-en-antwoord/betalingsverkeer/wat-kan-ik-met-een-basisbetaalrekening'],
    ['ABN AMRO · Open an account', 'https://www.abnamro.nl/en/personal/payments/open-an-account/index.html'],
    ['Rabobank · Open an account online', 'https://www.rabobank.nl/particulieren/klant-worden/online-betaalrekening-openen'],
  ]),

  payments: guide([
    ['In shops', 'Most people pay with a debit card, called pinnen. Some shops do not take credit cards, so carry another way to pay.'],
    ['Online', 'Many Dutch shops use iDEAL, which is becoming Wero. You choose your bank and approve the payment in its app. You cannot reverse it afterwards, so check the shop first.'],
    ['Public transport', 'Tap in and out with a contactless card or your phone. Use the same one both times. Your phone and your card count as two different cards, even for the same account.'],
    ['Travel cards', 'Since 1 July 2026 you can no longer buy an anonymous OV-chipkaart. The new OV-pas is an option if you do not want to use your bank card. Some subscriptions still need the old card.'],
  ], [
    ['Betaalvereniging Nederland · Paying by card', 'https://www.betaalvereniging.nl/kennisbank/kaartbetalingen/pinnen/'],
    ['iDEAL | Wero · How it works', 'https://ideal.nl/en/wat-is-ideal.html'],
    ['NS · Travel with a payment card', 'https://www.ns.nl/en/service-and-contact/your-card/frequently-asked-questions-about-travelling-with-a-payment-card'],
    ['OV-chipkaart · What is changing', 'https://www.ov-chipkaart.nl/reizen-met-de-ov-chipkaart'],
  ]),

  budget: guide([
    ['Before your first salary', 'Moving costs come at once, and your first pay often comes at the end of the month. Keep enough for these.', {list: [
      'First month’s rent',
      'Deposit, at most two months’ rent without extras',
      'Travel, moving and furniture',
      'Permit fees, translations and legalisation',
    ]}],
    ['An example', 'With a rent of €1,000 and the highest deposit allowed, you may have to pay €3,000 on day one. You should get €2,000 of that back when you leave.'],
    ['Every month', 'National averages, not quotes for your home.', {table: {head: ['', 'Average'], rows: [
      ['Health insurance per adult, 2027', '€169.83'],
      ['Gas and electricity per household, January 2026 prices', '€166'],
    ]}}],
    ['Easy to forget', 'Waste and water taxes arrive as yearly bills. If you take out health insurance later but within four months, you pay the earlier months at once.'],
    ['Check what the rent includes', 'Ask for the rent without extras, service costs and energy as separate amounts. The landlord has to send a yearly overview of service costs.'],
  ], [
    ['Rijksoverheid · Deposit', rijk + 'documenten/vraag-en-antwoord/woning-huren/woning-huren-waarborgsom'],
    ['Rijksoverheid · Health insurance premium', rijk + 'documenten/vraag-en-antwoord/zorgverzekering/premie-zorgverzekering'],
    ['CBS · Average energy bill', 'https://www.cbs.nl/nl-nl/nieuws/2026/09/energierekening-gemiddeld-iets-lager'],
    ['Rijksoverheid · Service costs', rijk + 'themas/bouwen-en-wonen/woning-huren/vraag-en-antwoord/woning-huren/waarom-betaal-ik-servicekosten-en-kosten-voor-gas-water-en-elektriciteit'],
  ]),
};
