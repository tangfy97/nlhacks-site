// Letters in Dutch, with the same letter in English beside them. The titles and
// groups stand in ../tools.js, because search and the guides use them too.
//
// A line holds {field} for what the visitor fills in. A line written as
// [condition, dutch, english] only shows when the condition holds: 'field' when it
// is filled in, 'field=value' for a choice, 'field!' when it is empty.
// The letters say only what the official pages under `keys` say.
import { limit } from '../official.js';

const text = (id, label, example = '') => ({id, label, type: 'text', example});
// A word that goes into the letter as it is typed, so it has to be Dutch.
const word = (id, label, example) => ({id, label, type: 'text', example, dutch: true});
// A moment. Months and weekdays come out in the language of the letter.
const when = (id, label, example) => ({id, label, type: 'when', example});
const weekdays = (id, label) => pick(id, label, '', ...[['Monday', 'maandag'], ['Tuesday', 'dinsdag'], ['Wednesday', 'woensdag'], ['Thursday', 'donderdag'], ['Friday', 'vrijdag'], ['Saturday', 'zaterdag'], ['Sunday', 'zondag']]);
const day = (id, label) => ({id, label, type: 'date'});
const money = (id, label) => ({id, label, type: 'money'});
// Answers to pick in English that come out in Dutch. `example` is for adding your own, in Dutch.
// After “omdat” the verb stands at the end, so those answers are written that way.
const pick = (id, label, example, ...options) => ({id, label, type: 'pick', example, options: options.map(([en, nl]) => ({en, nl}))});
const choice = (id, label, ...options) => ({id, label, type: 'choice', options: options.map(([value, en, nl]) => ({value, en, nl}))});

export const templates = {
  // Home
  'end-rental': {
    to: 'landlord', send: `The notice is usually ${limit.rentNotice}. Post the letter as a registered one and keep the receipt. An e-mail only counts once the landlord confirms it.`, keys: ['rentEnd'],
    fields: [text('home', 'Address of the home', 'Voorbeeldstraat 1, Utrecht'), day('end', 'Last day of the tenancy')],
    subject: ['Opzegging huurovereenkomst {home}', 'End of the tenancy of {home}'],
    body: [
      ['Hierbij zeg ik de huur op van de woning {home}. De huur eindigt op {end}.', 'With this letter I end the tenancy of {home}. The tenancy ends on {end}.'],
      ['Ik wil graag een afspraak maken om de woning samen te bekijken en de sleutels in te leveren. Wilt u mij laten weten welke dagen u schikken?', 'I would like to make an appointment to look at the home together and hand in the keys. Could you let me know which days suit you?'],
      ['Wilt u de ontvangst van deze opzegging schriftelijk bevestigen?', 'Please confirm in writing that you have received this notice.'],
    ],
  },
  'deposit-back': {
    to: 'landlord', send: 'E-mail is fine. Keep the photos and the report of the last inspection.', keys: ['rentCosts', 'deposit'],
    fields: [text('home', 'Address of the home', 'Voorbeeldstraat 1, Utrecht'), day('end', 'Day the tenancy ended'), money('amount', 'Deposit'), text('iban', 'Your account number', 'NL00 BANK 0123 4567 89')],
    subject: ['Terugbetaling waarborgsom {home}', 'Return of the deposit for {home}'],
    body: [
      ['Op {end} is de huur van de woning {home} geëindigd. Ik heb de sleutels ingeleverd.', 'The tenancy of {home} ended on {end}. I have handed in the keys.'],
      ['Bij het begin van de huur heb ik een waarborgsom van {amount} betaald. Ik heb dit bedrag nog niet terug.', 'At the start of the tenancy I paid a deposit of {amount}. I have not had this amount back yet.'],
      [`U moet de waarborgsom binnen 14 dagen na het einde van de huur terugbetalen. Houdt u kosten in? Dan moet u binnen 30 dagen het restant betalen en mij een overzicht van de kosten sturen.`, `You have to pay back the deposit within ${limit.depositBack} of the end of the tenancy. Are you keeping part of it for costs? Then you have to pay the rest within ${limit.depositCosts} and send me a list of the costs.`],
      ['Wilt u het bedrag overmaken op rekening {iban}?', 'Please transfer the amount to account {iban}.'],
    ],
  },
  'report-defects': {
    to: 'landlord', send: 'Send it by e-mail or post, with photos, and keep a copy.', keys: ['defectLetter', 'rentRepair'],
    fields: [text('home', 'Address of the home', 'Voorbeeldstraat 1, Utrecht'), pick('defects', 'What is broken', 'een kapot slot', ['mould', 'schimmel'], ['a leak', 'een lekkage'], ['damp', 'vocht'], ['no hot water', 'geen warm water'], ['heating that does not work', 'verwarming die niet werkt'], ['windows that let in a draught', 'tocht bij de ramen'], ['mice', 'muizen'], ['unsafe wiring', 'onveilige elektriciteit']), day('since', 'Since when')],
    subject: ['Gebreken aan de woning {home}', 'Defects in {home}'],
    body: [
      ['Ik huur van u de woning {home}. De woning heeft deze gebreken: {defects}.', 'I rent {home} from you. The home has these defects: {defects}.'],
      ['since', 'De gebreken zijn er sinds {since}.', 'The defects have been there since {since}.'],
      [`Ik verzoek u de gebreken binnen 6 weken te repareren. Wilt u mij laten weten wanneer dat gebeurt?`, `I ask you to repair the defects within ${limit.rentRepair}. Could you let me know when that will happen?`],
      ['Gebeurt dit niet op tijd, dan kan ik de Huurcommissie vragen om een uitspraak.', 'If this does not happen in time, I can ask the rent tribunal (Huurcommissie) for a ruling.'],
      ['Ik stuur foto’s van de gebreken mee.', 'I am sending photos of the defects with this letter.'],
    ],
  },
  'rent-objection': {
    to: 'landlord', send: 'Send it before the day the new rent starts, and keep a copy.', keys: ['rentIncrease'],
    fields: [text('home', 'Address of the home', 'Voorbeeldstraat 1, Utrecht'), day('start', 'Day the new rent starts'), money('old', 'Rent now'), money('new', 'New rent'),
      choice('reason', 'Why you object', ['high', 'It goes up by more than is allowed', 'De huurverhoging is hoger dan wettelijk is toegestaan.'], ['late', 'The letter came too late', 'U hebt de huurverhoging te laat aangekondigd.'], ['wrong', 'There are mistakes in the proposal', 'In uw voorstel staan fouten.'], ['soon', 'It follows too soon after the last one', 'De huurverhoging volgt te snel op de vorige.'])],
    subject: ['Bezwaar tegen huurverhoging {home}', 'Objection to the rent increase for {home}'],
    body: [
      ['U wilt de huur van de woning {home} per {start} verhogen van {old} naar {new}. Ik maak bezwaar tegen deze huurverhoging.', 'You want to raise the rent of {home} from {old} to {new} as of {start}. I object to this rent increase.'],
      ['{reason}', '{reason}.'],
      ['Wilt u mij schriftelijk laten weten of u de huurverhoging intrekt?', 'Please let me know in writing whether you withdraw the increase.'],
    ],
  },
  'small-change': {
    to: 'landlord', send: 'E-mail is fine. Wait for the answer before you start.', keys: ['rentAlter'],
    fields: [text('home', 'Address of the home', 'Voorbeeldstraat 1, Utrecht'), pick('plan', 'What you want to change', 'een kast inbouwen', ['a new kitchen', 'een nieuwe keuken'], ['a new bathroom', 'een nieuwe badkamer'], ['a new floor', 'een nieuwe vloer'], ['a wall taken out', 'een muur weghalen'], ['a shed in the garden', 'een schuur in de tuin']), day('start', 'When you want to start')],
    subject: ['Verzoek om toestemming voor een verandering in {home}', 'Request to change something in {home}'],
    body: [
      ['Ik huur van u de woning {home}. Ik wil graag het volgende veranderen: {plan}.', 'I rent {home} from you. I would like to change the following: {plan}.'],
      ['start', 'Ik wil op {start} beginnen. Ik laat het werk netjes uitvoeren en betaal de kosten zelf.', 'I would like to start on {start}. The work will be done properly and I will pay for it myself.'],
      [`Geeft u mij hiervoor toestemming? Ik ontvang uw antwoord graag schriftelijk, binnen 8 weken.`, `Do you give me permission for this? I would like to have your answer in writing, within ${limit.rentAlter}.`],
      ['Wilt u daarbij ook zeggen of de verandering mag blijven als ik vertrek?', 'Could you also say whether the change may stay when I move out?'],
    ],
  },
  'agency-fee': {
    to: 'letting agent', send: 'Send it by e-mail, with the bill or the bank statement that shows the payment.', keys: ['agentRefuse', 'agentFees'],
    fields: [text('home', 'Address of the home', 'Voorbeeldstraat 1, Utrecht'), money('amount', 'What you paid'), day('paid', 'When you paid'), text('iban', 'Your account number', 'NL00 BANK 0123 4567 89')],
    subject: ['Terugbetaling bemiddelingskosten {home}', 'Refund of agency fees for {home}'],
    body: [
      ['Op {paid} heb ik aan u {amount} betaald voor de bemiddeling bij de huur van {home}.', 'On {paid} I paid you {amount} for arranging the rental of {home}.'],
      ['U werkte bij deze woning voor de verhuurder. U mag dan geen kosten in rekening brengen bij de huurder. Dat geldt ook voor inschrijvingskosten, administratiekosten en contractkosten.', 'For this home you were working for the landlord. In that case you may not charge the tenant. That includes registration, administration and contract costs.'],
      ['Ik verzoek u het bedrag binnen 14 dagen terug te betalen op rekening {iban}.', 'I ask you to pay back the amount within 14 days to account {iban}.'],
    ],
  },
  'service-costs': {
    to: 'landlord', send: 'E-mail is fine.', keys: ['serviceCosts'],
    fields: [text('home', 'Address of the home', 'Voorbeeldstraat 1, Utrecht'), text('year', 'Which year', '2025')],
    subject: ['Afrekening servicekosten {year}, {home}', 'Service costs for {year}, {home}'],
    body: [
      ['Ik huur van u de woning {home} en betaal elke maand een voorschot voor servicekosten.', 'I rent {home} from you and pay an advance for service costs every month.'],
      ['Ik heb nog geen afrekening over {year} ontvangen. Wilt u mij een overzicht sturen van de werkelijke kosten, per onderdeel?', 'I have not received the statement for {year} yet. Please send me an overview of the actual costs, item by item.'],
      ['Ik wil ook graag de facturen inzien waarop de afrekening is gebaseerd.', 'I would also like to see the invoices that the statement is based on.'],
      ['Heb ik te veel betaald, dan krijg ik dat bedrag graag terug.', 'If I have paid too much, I would like to have that amount back.'],
    ],
  },
  'party-note': {
    to: 'neighbours', plain: true, send: 'Print it or write it by hand, and put it through the letterboxes a few days before.', keys: [],
    fields: [day('date', 'Day of the party'), text('until', 'Until what time', '23.30'), text('house', 'Your house number', '12'), text('phone', 'Your phone number', '06 …')],
    subject: ['Feestje op {date}', 'A party on {date}'],
    body: [
      ['Op {date} geven wij een feestje op nummer {house}. Het kan die avond wat drukker zijn en u hoort misschien muziek. Om {until} uur zetten we de muziek uit.', 'On {date} we are having a party at number {house}. It may be a bit busier that evening and you may hear music. We will turn the music off at {until}.'],
      ['Hebt u last van ons? Bel of app dan gerust: {phone}. Of kom gezellig even langs.', 'Are we bothering you? Feel free to call or text: {phone}. Or drop in for a drink.'],
    ],
  },
  'noise-note': {
    to: 'neighbour', plain: true, send: 'Talk to your neighbour first if you can. A friendly note is the next step.', keys: ['neighbours'],
    fields: [pick('noise', 'What you hear', 'een piano', ['loud music', 'harde muziek'], ['a barking dog', 'een blaffende hond'], ['loud voices', 'harde stemmen'], ['heavy footsteps', 'harde voetstappen'], ['drilling', 'boren']), pick('when', 'When', 'op zondag', ['late in the evening', 'laat in de avond'], ['at night', '’s nachts'], ['early in the morning', 'vroeg in de ochtend'], ['at the weekend', 'in het weekend']), text('house', 'Your house number', '12')],
    subject: ['Een vraag van uw buren', 'A question from your neighbours'],
    body: [
      ['Wij wonen op nummer {house}. Misschien weet u het niet, maar wij horen bij ons vaak {noise}, vooral {when}. Wij slapen daardoor slecht.', 'We live at number {house}. You may not know it, but we often hear {noise} in our home, especially {when}. It keeps us awake.'],
      ['Zullen we samen kijken wat we eraan kunnen doen? Loop gerust even langs.', 'Shall we see together what we can do about it? Feel free to drop by.'],
    ],
  },

  // Work
  resign: {
    to: 'employer', send: 'Hand it in or e-mail it before the first of the month, and ask for a confirmation.', keys: ['resignNotice'],
    fields: [word('job', 'Your job', 'projectmanager'), day('end', 'Last day of your contract')],
    subject: ['Opzegging arbeidsovereenkomst', 'End of my employment contract'],
    body: [
      ['Hierbij zeg ik mijn arbeidsovereenkomst als {job} op. Mijn laatste dag is {end}.', 'With this letter I end my employment contract as {job}. My last day is {end}.'],
      ['Wilt u de opzegging en de einddatum schriftelijk bevestigen? Ik ontvang ook graag een overzicht van mijn resterende vakantiedagen en de eindafrekening.', 'Please confirm the notice and the end date in writing. I would also like an overview of my remaining holiday days and the final payment.'],
      ['Ik draag mijn werk zorgvuldig over. Bedankt voor de samenwerking.', 'I will hand over my work carefully. Thank you for working together.'],
    ],
  },
  'change-hours': {
    to: 'employer', send: `Send it at least ${limit.hoursAsk} before the new hours start.`, keys: ['changeHours'],
    fields: [text('now', 'Hours a week now', '40'), text('wanted', 'Hours a week you want', '32'), day('start', 'From which day'), weekdays('days', 'Which days')],
    subject: ['Verzoek tot wijziging van mijn arbeidsduur', 'Request to change my working hours'],
    body: [
      ['Ik werk nu {now} uur per week. Op grond van de Wet flexibel werken verzoek ik u mijn arbeidsduur per {start} te wijzigen naar {wanted} uur per week.', 'I now work {now} hours a week. Under the Flexible Working Act I ask you to change my hours to {wanted} a week as of {start}.'],
      ['days', 'Ik wil graag werken op {days}.', 'I would like to work on {days}.'],
      [`Ik overleg graag met u over dit verzoek. Ik ontvang uw schriftelijke reactie uiterlijk 1 maand voor de gewenste ingangsdatum.`, `I would be glad to discuss this request. I expect your written answer at least ${limit.hoursReply} before the day I asked for.`],
    ],
  },
  'work-from-home': {
    to: 'employer', send: `Send it at least ${limit.hoursAsk} before you want to start.`, keys: ['homeWork'],
    fields: [weekdays('days', 'Which days at home'), day('start', 'From which day')],
    subject: ['Verzoek om thuis te werken', 'Request to work from home'],
    body: [
      ['Op grond van de Wet flexibel werken verzoek ik u mijn arbeidsplaats te wijzigen. Vanaf {start} wil ik graag thuiswerken op {days}. Op de andere dagen werk ik op kantoor.', 'Under the Flexible Working Act I ask you to change my place of work. From {start} I would like to work from home on {days}. On the other days I work at the office.'],
      ['Ik overleg graag met u over dit verzoek en ontvang uw antwoord graag schriftelijk.', 'I would be glad to discuss this request and would like to have your answer in writing.'],
    ],
  },
  'late-pay': {
    to: 'employer', send: 'E-mail it and keep a copy. You need the letter if you go to a judge.', keys: ['latePay'],
    fields: [when('month', 'Pay for which month', 'November 2026'), day('due', 'Day it should have been paid'), money('amount', 'Amount, if you know it')],
    subject: ['Salaris over {month} niet ontvangen', 'Salary for {month} not received'],
    body: [
      ['Ik heb mijn salaris over {month} nog niet ontvangen. Dit moest uiterlijk op {due} zijn betaald.', 'I have not received my salary for {month} yet. It should have been paid by {due}.'],
      ['amount', 'Het gaat om een bedrag van {amount}.', 'The amount is {amount}.'],
      ['Ik verzoek u het salaris direct over te maken. Betaalt u niet op tijd, dan maak ik aanspraak op de wettelijke loonsverhoging wegens vertraging.', 'I ask you to pay the salary at once. If you do not pay in time, I claim the legal increase for late payment.'],
      ['Ik blijf beschikbaar voor mijn werk.', 'I remain available for work.'],
    ],
  },
  'fixed-hours': {
    to: 'employer', send: 'Add your payslips or rosters of the last three months.', keys: ['fixedHours'],
    fields: [text('hours', 'Average hours a week', '24'), when('months', 'Over which months', 'September, October and November 2026')],
    subject: ['Verzoek om een vast aantal uren', 'Request for a fixed number of hours'],
    body: [
      ['Ik werk bij u als oproepkracht. In {months} heb ik gemiddeld {hours} uur per week gewerkt.', 'I work for you on call. In {months} I worked {hours} hours a week on average.'],
      [`Volgens de wet mag ik ervan uitgaan dat mijn arbeidsduur gelijk is aan het gemiddelde van de afgelopen 3 maanden. Ik verzoek u daarom deze uren vast te leggen in mijn arbeidsovereenkomst.`, `By law I may assume that my working hours are equal to the average of the last ${limit.fixedHours}. I therefore ask you to put these hours in my employment contract.`],
      ['Ik ontvang uw antwoord graag schriftelijk.', 'I would like to have your answer in writing.'],
    ],
  },
  'holiday-request': {
    to: 'employer', send: 'E-mail it, so that you can show when you asked.', keys: ['holidayDays'],
    fields: [day('from', 'First day off'), day('to', 'Last day off')],
    subject: ['Vakantie van {from} tot en met {to}', 'Holiday from {from} to {to}'],
    body: [
      ['Ik wil graag vakantie opnemen van {from} tot en met {to}.', 'I would like to take a holiday from {from} up to and including {to}.'],
      [`Is dit een probleem? Laat het mij dan binnen 2 weken schriftelijk weten, met de reden.`, `Is this a problem? Then let me know in writing within ${limit.holidayReply}, with the reason.`],
    ],
  },
  'care-leave': {
    to: 'employer', send: 'Tell your employer as soon as you can. You may also call first and send this later.', keys: ['careLength', 'carePay'],
    fields: [choice('who', 'Who is ill', ['child', 'My child', 'mijn kind'], ['partner', 'My partner', 'mijn partner'], ['parent', 'My parent', 'mijn ouder'], ['other', 'Someone else close to me', 'een naaste']), day('from', 'From which day'), text('hours', 'How many hours', '16')],
    subject: ['Kortdurend zorgverlof', 'Short-term care leave'],
    body: [
      ['Vanaf {from} wil ik kortdurend zorgverlof opnemen, omdat ik moet zorgen voor {who}. Ik verwacht dat het om {hours} uur gaat.', 'From {from} I want to take short-term care leave, because I have to care for {who}. I expect to need {hours} hours.'],
      ['Verandert er iets, dan laat ik dat direct weten. Wilt u het verlof bevestigen?', 'If anything changes I will let you know at once. Could you confirm the leave?'],
    ],
  },

  // Shopping and contracts
  'cancel-subscription': {
    to: 'company', send: 'You may cancel the way you signed up. Keep the confirmation.', keys: ['subscriptionCancel', 'sampleLetters'],
    fields: [pick('what', 'What you are cancelling', 'krantenabonnement', ['gym membership', 'sportschoolabonnement'], ['phone plan', 'telefoonabonnement'], ['internet contract', 'internetabonnement'], ['magazine subscription', 'tijdschriftabonnement'], ['streaming subscription', 'streamingabonnement']), text('number', 'Customer number', '123456'), day('end', 'Last day you want, if you know it')],
    subject: ['Opzegging {what}, klantnummer {number}', 'Cancelling {what}, customer number {number}'],
    body: [
      ['Hierbij zeg ik mijn {what} op. Mijn klantnummer is {number}.', 'With this letter I cancel my {what}. My customer number is {number}.'],
      ['end', 'Ik wil dat het abonnement eindigt op {end}. Kan dat niet, dan eindigt het op de eerst mogelijke datum.', 'I want the subscription to end on {end}. If that is not possible, it ends on the first possible date.'],
      ['end!', 'Het abonnement eindigt op de eerst mogelijke datum.', 'The subscription ends on the first possible date.'],
      ['Wilt u de opzegging en de einddatum schriftelijk bevestigen? Ik trek ook mijn machtiging voor automatische incasso in, vanaf de einddatum.', 'Please confirm the cancellation and the end date in writing. I also withdraw my permission for direct debits from the end date.'],
    ],
  },
  'cancel-changed': {
    to: 'provider', send: `Send it within ${limit.termsChange} of the message about the change.`, keys: ['termsChange'],
    fields: [text('number', 'Customer number', '123456'), day('told', 'When they told you'), pick('change', 'What changes', 'de snelheid gaat omlaag', ['the price goes up', 'de prijs gaat omhoog'], ['channels disappear', 'er verdwijnen zenders'], ['the conditions get worse', 'de voorwaarden worden slechter'])],
    subject: ['Opzegging wegens wijziging van het contract, klantnummer {number}', 'Cancelling because of a change, customer number {number}'],
    body: [
      ['Op {told} hebt u mij laten weten dat mijn contract verandert: {change}. Deze wijziging is in mijn nadeel.', 'On {told} you told me that my contract is changing: {change}. This change is to my disadvantage.'],
      ['Daarom zeg ik het contract kosteloos op, met alle diensten die bij het pakket horen. Ik wil dat het eindigt zodra mijn nieuwe aansluiting werkt, en uiterlijk op de dag dat de wijziging ingaat.', 'I therefore cancel the contract free of charge, with every service in the bundle. I want it to end once my new connection works, and no later than the day the change starts.'],
      ['Wilt u de opzegging en de einddatum bevestigen?', 'Please confirm the cancellation and the end date.'],
    ],
  },
  'change-mind': {
    to: 'shop', send: `Send it within ${limit.withdrawBuy} of receiving the product, then send the product back.`, keys: ['changeMind', 'sampleLetters'],
    fields: [word('product', 'What you bought', 'een jas'), text('order', 'Order number', '98765'), day('received', 'When it arrived'), text('iban', 'Your account number', 'NL00 BANK 0123 4567 89')],
    subject: ['Herroeping van bestelling {order}', 'Cancelling order {order}'],
    body: [
      ['Op {received} heb ik {product} ontvangen, bestelnummer {order}. Ik zie af van deze koop. Ik maak gebruik van de wettelijke bedenktijd.', 'On {received} I received {product}, order number {order}. I cancel this purchase. I am using the legal cooling-off period.'],
      ['Ik stuur het product terug. Wilt u het aankoopbedrag en de verzendkosten terugbetalen op rekening {iban}?', 'I am sending the product back. Please refund the price and the delivery costs to account {iban}.'],
      ['Wilt u de ontvangst van dit bericht bevestigen?', 'Please confirm that you have received this message.'],
    ],
  },
  'faulty-product': {
    to: 'shop', send: 'Write to the shop, not to the maker. Add a photo and your proof of payment.', keys: ['legalGuarantee', 'sampleLetters'],
    fields: [word('product', 'What you bought', 'een wasmachine'), day('bought', 'When you bought it'), pick('problem', 'What is wrong', 'de deur sluit niet', ['it does not switch on any more', 'het gaat niet meer aan'], ['it broke', 'het is kapotgegaan'], ['a part came off', 'er is een onderdeel afgebroken'], ['it does not do what was promised', 'het doet niet wat is beloofd']),
      choice('want', 'What you want', ['repair', 'A free repair', 'het product gratis te repareren'], ['replace', 'A new one', 'het product gratis te vervangen'])],
    subject: ['Gebrek aan {product}', 'A problem with {product}'],
    body: [
      ['Op {bought} heb ik bij u {product} gekocht. Het product is niet goed: {problem}. Ik heb het normaal gebruikt.', 'On {bought} I bought {product} from you. There is something wrong with it: {problem}. I have used it normally.'],
      ['Volgens de wet heb ik recht op een goed product. Ik verzoek u daarom {want}, binnen een redelijke termijn en zonder kosten voor mij.', 'By law I have a right to a product that works. I therefore ask you for this: {want}, within a reasonable time and at no cost to me.'],
      ['Ik hoor graag binnen 14 dagen hoe u dit oplost.', 'I would like to hear within 14 days how you will solve this.'],
    ],
  },
  'late-order': {
    to: 'shop', send: 'E-mail is fine. Keep the order confirmation.', keys: ['lateOrder', 'sampleLetters'],
    fields: [text('order', 'Order number', '98765'), word('product', 'What you ordered', 'een bank'), day('ordered', 'When you ordered'), day('last', 'Last chance to deliver'), text('iban', 'Your account number', 'NL00 BANK 0123 4567 89')],
    subject: ['Bestelling {order} niet geleverd', 'Order {order} not delivered'],
    body: [
      ['Op {ordered} heb ik bij u {product} besteld, bestelnummer {order}. Ik heb de bestelling nog niet ontvangen en de levertijd is voorbij.', 'On {ordered} I ordered {product} from you, order number {order}. I have not received the order and the delivery time has passed.'],
      ['Ik geef u een laatste kans om te leveren, uiterlijk op {last}.', 'I give you a last chance to deliver, by {last} at the latest.'],
      ['Lukt dat niet, dan ontbind ik de overeenkomst. Wilt u dan het hele bedrag terugbetalen op rekening {iban}?', 'If that does not work out, I cancel the agreement. In that case, please refund the full amount to account {iban}.'],
    ],
  },
  'wrong-debit': {
    to: 'company', send: 'Take the money back through your bank first. This letter tells the company why.', keys: ['debitBack', 'sampleLetters'],
    fields: [money('amount', 'Amount'), day('date', 'When it was taken'), text('description', 'What your bank statement says', 'INCASSO 1234')],
    subject: ['Onterechte automatische incasso van {amount}', 'Direct debit of {amount} without permission'],
    body: [
      ['Op {date} hebt u {amount} van mijn rekening afgeschreven, met de omschrijving “{description}”. Ik heb u hiervoor geen machtiging gegeven.', 'On {date} you took {amount} from my account, with the description “{description}”. I did not give you permission for this.'],
      ['Ik heb het bedrag laten terugboeken. Ik verzoek u niets meer van mijn rekening af te schrijven en mijn gegevens uit uw administratie te verwijderen.', 'I have had the amount returned. I ask you to take nothing more from my account and to remove my details from your records.'],
      ['Denkt u dat ik wel een machtiging heb gegeven? Stuur mij dan een kopie daarvan.', 'Do you think I did give permission? Then send me a copy of it.'],
    ],
  },
  'energy-advance': {
    to: 'energy supplier', send: 'Try the app or your online account first: you can often change the amount there.', keys: ['energyAdvance', 'sampleLetters'],
    fields: [text('number', 'Customer number', '123456'), money('now', 'What you pay each month now'), money('wanted', 'What you want to pay'), pick('reason', 'Why', 'ik heb een warmtepomp', ['I use less than last year', 'mijn verbruik is lager dan vorig jaar'], ['I use more than last year', 'mijn verbruik is hoger dan vorig jaar'], ['fewer people live here', 'er wonen hier minder mensen'], ['I have solar panels now', 'ik heb nu zonnepanelen'])],
    subject: ['Termijnbedrag aanpassen, klantnummer {number}', 'Change my monthly payment, customer number {number}'],
    body: [
      ['Ik betaal nu een termijnbedrag van {now} per maand. Dat bedrag past niet bij mijn verbruik: {reason}.', 'I now pay an advance of {now} a month. That amount does not fit what I use: {reason}.'],
      ['Ik verzoek u het termijnbedrag te wijzigen naar {wanted}. Kan dat niet, leg dan uit hoe u het bedrag hebt berekend.', 'I ask you to change the advance to {wanted}. If that is not possible, please explain how you worked out the amount.'],
    ],
  },
  'outage-claim': {
    to: 'provider', send: 'Write down when it started and stopped, and keep your chats with the provider.', keys: ['outage', 'sampleLetters'],
    fields: [text('number', 'Customer number', '123456'), pick('service', 'What did not work', 'vaste telefoon', ['internet', 'internet'], ['television', 'televisie'], ['phone', 'telefoon']), when('from', 'From when', '3 December 2026, 08.00'), when('to', 'Until when', '4 December 2026, 14.00')],
    subject: ['Vergoeding voor storing, klantnummer {number}', 'Compensation for an outage, customer number {number}'],
    body: [
      ['Van {from} tot {to} werkte mijn {service} niet. De storing lag niet aan mijn eigen apparatuur.', 'My {service} did not work from {from} until {to}. My own equipment was not the cause.'],
      [`Bij een storing van meer dan 12 uur heb ik recht op een vergoeding. Wilt u deze verrekenen met mijn volgende factuur en mij laten weten om welk bedrag het gaat?`, `For an outage of more than ${limit.outage} I have a right to compensation. Please take it off my next bill and let me know the amount.`],
    ],
  },
  'flight-claim': {
    to: 'airline', send: 'Most airlines have a form. Paste this text in it, with your booking.', keys: ['airRights', 'flight'],
    fields: [text('flight', 'Flight number', 'KL1234'), day('date', 'Day of the flight'), text('from', 'From', 'Amsterdam'), text('to', 'To', 'Lissabon'), text('late', 'How many hours late', '4'), text('booking', 'Booking code', 'ABC123'), text('iban', 'Your account number', 'NL00 BANK 0123 4567 89')],
    subject: ['Compensatie voor vlucht {flight} op {date}', 'Compensation for flight {flight} on {date}'],
    body: [
      ['Ik had een boeking ({booking}) voor vlucht {flight} van {from} naar {to} op {date}. Ik kwam {late} uur te laat aan.', 'I had a booking ({booking}) for flight {flight} from {from} to {to} on {date}. I arrived {late} hours late.'],
      ['Op grond van Verordening (EG) nr. 261/2004 heb ik recht op compensatie. Ik verzoek u het bedrag dat bij deze afstand hoort te betalen op rekening {iban}.', 'Under Regulation (EC) No 261/2004 I have a right to compensation. I ask you to pay the amount for this distance to account {iban}.'],
      ['Vindt u dat er buitengewone omstandigheden waren? Leg dan uit welke, en stuur het bewijs mee.', 'Do you believe there were extraordinary circumstances? Then explain which ones, and send the proof.'],
    ],
  },
  'dispute-bill': {
    to: 'company or collection agency', send: 'Answer at once, even if you think the bill is nonsense. Send proof if you have any.', keys: ['debtBill', 'collectionCosts'],
    fields: [text('number', 'Reference on the bill', '2026-5512'), money('amount', 'Amount'), choice('reason', 'What is wrong', ['unknown', 'I do not know this bill', 'Ik ken deze vordering niet. Stuur mij een kopie van de overeenkomst en de oorspronkelijke factuur.'], ['paid', 'I have already paid', 'Ik heb dit bedrag al betaald. Het bewijs van betaling stuur ik mee.'], ['amount', 'The amount is wrong', 'Het bedrag klopt niet. Stuur mij een specificatie van de hoofdsom, de incassokosten en de rente.'], ['notmine', 'It is for someone else', 'De vordering is niet voor mij bedoeld. Verwijder mijn gegevens uit dit dossier.'])],
    subject: ['Betwisting van vordering {number}', 'Dispute about claim {number}'],
    body: [
      ['Ik heb van u een brief gekregen over een vordering van {amount}, met kenmerk {number}. Ik ben het niet eens met deze vordering.', 'I have received a letter from you about a claim of {amount}, with reference {number}. I do not agree with this claim.'],
      ['{reason}', '{reason}.'],
      ['Ik verzoek u de incasso te stoppen tot u mij antwoord hebt gegeven.', 'I ask you to stop collecting until you have answered me.'],
    ],
  },
  'payment-plan': {
    to: 'company', send: 'Offer an amount you can really pay. Free help with debts is there before it gets worse.', keys: ['debtHelp', 'debtTalk'],
    fields: [text('number', 'Reference on the bill', '2026-5512'), money('amount', 'Amount you owe'), money('monthly', 'What you can pay each month'), day('start', 'First payment')],
    subject: ['Verzoek om een betalingsregeling, kenmerk {number}', 'Request to pay in instalments, reference {number}'],
    body: [
      ['Ik heb een rekening van {amount} van u ontvangen, met kenmerk {number}. Ik kan dit bedrag niet in één keer betalen.', 'I have received a bill from you for {amount}, with reference {number}. I cannot pay this amount at once.'],
      ['Ik stel voor om {monthly} per maand te betalen, vanaf {start}, tot het hele bedrag is betaald.', 'I propose to pay {monthly} a month, from {start}, until the whole amount is paid.'],
      ['Gaat u hiermee akkoord? Bevestig het dan schriftelijk. Wilt u in de tussentijd geen extra kosten rekenen?', 'Do you agree? Then please confirm it in writing. Could you add no extra costs in the meantime?'],
    ],
  },
  'data-request': {
    to: 'company or organisation', send: 'Ask for the person who handles privacy. Do not send a full copy of your passport.', keys: ['dataAccess', 'safeCopy'],
    fields: [word('account', 'How they know you', 'klantnummer 123456')],
    subject: ['Verzoek om inzage in mijn persoonsgegevens', 'Request to see my personal data'],
    body: [
      ['Op grond van artikel 15 van de Algemene verordening gegevensbescherming (AVG) vraag ik u welke persoonsgegevens u van mij hebt. U kent mij als: {account}.', 'Under article 15 of the General Data Protection Regulation (GDPR) I ask which personal data you hold about me. You know me as: {account}.'],
      [`Wilt u mij binnen 1 maand een kopie sturen, en daarbij vermelden waarvoor u de gegevens gebruikt, met wie u ze deelt en hoelang u ze bewaart?`, `Please send me a copy within ${limit.dataReply}, and say what you use the data for, who you share them with and how long you keep them.`],
    ],
  },

  // Government and fines
  'object-decision': {
    to: 'government body', send: `It has to arrive within ${limit.objection} of the date of the decision. Keep proof that you sent it.`, keys: ['objectHow', 'object'],
    fields: [text('reference', 'Reference on the decision', 'PV/2026/00481'), day('date', 'Date of the decision'), pick('about', 'What the decision is about', 'mijn parkeervergunning', ['the refusal of my application', 'de afwijzing van mijn aanvraag'], ['a tax bill', 'een belastingaanslag'], ['a parking ticket', 'een naheffingsaanslag parkeren'], ['my allowance', 'mijn toeslag'], ['my benefit', 'mijn uitkering']), pick('why', 'Why you disagree', 'het kenteken op mijn naam staat', ['the details in it are wrong', 'de gegevens erin niet kloppen'], ['you have not seen all my documents', 'u niet al mijn documenten hebt gezien'], ['my situation has changed', 'mijn situatie is veranderd'], ['I did pay', 'ik wel heb betaald'], ['the rule does not apply to me', 'de regel niet voor mij geldt'])],
    subject: ['Bezwaarschrift tegen besluit {reference}', 'Objection to decision {reference}'],
    body: [
      ['Ik maak bezwaar tegen uw besluit van {date}, met kenmerk {reference}. Het besluit gaat over {about}.', 'I object to your decision of {date}, with reference {reference}. The decision is about {about}.'],
      ['Ik ben het niet eens met het besluit, omdat {why}.', 'I do not agree with the decision, because {why}.'],
      ['Ik verzoek u het besluit opnieuw te bekijken en te herzien. Ik licht mijn bezwaar graag toe in een gesprek.', 'I ask you to look at the decision again and change it. I would be glad to explain my objection in a meeting.'],
      ['Ik stuur een kopie van het besluit mee. Wilt u de ontvangst van dit bezwaar bevestigen?', 'I enclose a copy of the decision. Please confirm that you have received this objection.'],
    ],
  },
  'decision-late': {
    to: 'government body', send: 'Only send it once the time they had to decide has passed.', keys: ['objectLate'],
    fields: [text('reference', 'Reference', 'PV/2026/00481'), choice('what', 'What you are waiting for', ['application', 'A decision on my application', 'mijn aanvraag'], ['objection', 'A decision on my objection', 'mijn bezwaarschrift']), day('date', 'When you sent it')],
    subject: ['Ingebrekestelling, kenmerk {reference}', 'Notice that a decision is late, reference {reference}'],
    body: [
      ['Op {date} heb ik u gevraagd om een beslissing op {what}, met kenmerk {reference}. De termijn om te beslissen is voorbij, maar ik heb nog geen beslissing ontvangen.', 'On {date} I asked you for a decision on {what}, with reference {reference}. The time to decide has passed, but I have not received a decision.'],
      ['Met deze brief stel ik u in gebreke. Beslist u niet alsnog op tijd, dan maak ik aanspraak op een dwangsom.', 'With this letter I give you formal notice. If you still do not decide in time, I claim a penalty payment.'],
    ],
  },
  'fine-appeal': {
    to: 'officier van justitie', address: ['Parket CVOM', 'Afdeling Mulder', 'Postbus 50.000', '3500 MJ Utrecht'],
    send: 'Only for a fine with the letter M at the top right. Appealing online is quicker. It has to arrive before the date on the fine.', keys: ['fineAppeal', 'fineObject'],
    fields: [text('number', 'Number on the fine', '1234 5678 9012 3456'), day('date', 'Date of the offence'), when('birth', 'Your date and place of birth', '1 January 1990, Lisbon'), pick('why', 'Why you disagree', 'de borden elkaar tegenspreken', ['I had already sold the car', 'ik de auto toen al had verkocht'], ['the number plate is not mine', 'het kenteken niet van mij is'], ['the sign could not be seen', 'het verkeersbord niet zichtbaar was'], ['there was an emergency', 'er een noodgeval was'])],
    subject: ['Beroep tegen verkeersboete {number}', 'Appeal against traffic fine {number}'],
    body: [
      ['Ik ga in beroep tegen de verkeersboete met CJIB-nummer {number}, voor een overtreding op {date}.', 'I appeal against the traffic fine with CJIB number {number}, for an offence on {date}.'],
      ['Ik ben het niet eens met de boete, omdat {why}.', 'I do not agree with the fine, because {why}.'],
      ['Ik verzoek u de boete in te trekken. Mijn geboortedatum en geboorteplaats zijn: {birth}.', 'I ask you to withdraw the fine. My date and place of birth are: {birth}.'],
      ['Ik stuur een kopie van de boete en mijn bewijs mee.', 'I enclose a copy of the fine and my evidence.'],
    ],
  },
  'waive-taxes': {
    to: 'municipality or water authority', send: 'Many municipalities have their own form. This letter asks for it.', keys: ['waiver', 'council'],
    fields: [text('number', 'Number on the tax bill', '5512.88.031'), day('date', 'Date of the tax bill')],
    subject: ['Verzoek om kwijtschelding, aanslagnummer {number}', 'Request to waive tax bill {number}'],
    body: [
      ['Ik heb een belastingaanslag ontvangen met aanslagnummer {number} en dagtekening {date}. Mijn inkomen is te laag om deze aanslag te betalen.', 'I have received a tax bill with number {number}, dated {date}. My income is too low to pay it.'],
      ['Ik vraag u daarom om kwijtschelding. Wilt u mij het aanvraagformulier sturen en laten weten welke gegevens u nodig hebt?', 'I therefore ask you to waive it. Please send me the form and let me know which information you need.'],
      ['Wilt u wachten met innen tot u hebt beslist?', 'Could you wait with collecting until you have decided?'],
    ],
  },

  // Health and family
  'medical-file': {
    to: 'doctor or hospital', send: 'Hand it in or e-mail it. They may ask you to show your ID.', keys: ['medicalFile'],
    fields: [day('birth', 'Your date of birth'), choice('form', 'How you want it', ['digital', 'As a file', 'digitaal'], ['paper', 'On paper', 'op papier'])],
    subject: ['Verzoek om een kopie van mijn medisch dossier', 'Request for a copy of my medical file'],
    body: [
      ['Ik ben patiënt bij u. Mijn geboortedatum is {birth}. Ik wil graag een kopie van mijn medisch dossier ontvangen, {form}.', 'I am a patient of yours. My date of birth is {birth}. I would like to receive a copy of my medical file, {form}.'],
      ['Ik heb recht op een gratis kopie. Wilt u mij laten weten wanneer ik die kan verwachten?', 'I have a right to a free copy. Please let me know when I can expect it.'],
    ],
  },
  'new-patient': {
    to: 'GP practice', send: 'E-mail a few practices near you. Call if you hear nothing within a week.', keys: ['findGP'],
    fields: [word('people', 'For how many people', 'twee volwassenen en een kind'), text('address', 'Your address', 'Voorbeeldstraat 1, Utrecht')],
    subject: ['Inschrijven als nieuwe patiënt', 'Registering as a new patient'],
    body: [
      ['Wij zoeken een huisarts in de buurt. Het gaat om {people}. Ons adres is {address}.', 'We are looking for a GP nearby. It is for {people}. Our address is {address}.'],
      ['Neemt u nieuwe patiënten aan? En hoe kunnen wij ons inschrijven? Kunnen wij bij u ook in het Engels terecht?', 'Are you taking new patients? And how can we register? Can we also speak English with you?'],
    ],
  },
  'child-ill': {
    to: 'school', send: 'Call or use the app of the school before lessons start. Schools often want to know by phone.', keys: [],
    fields: [text('child', 'Name of your child', 'Sofia'), text('class', 'Class', 'groep 4'), day('date', 'First day ill')],
    subject: ['Ziekmelding {child}, {class}', '{child}, {class}, is ill'],
    body: [
      ['{child} uit {class} is ziek en komt {date} niet naar school. Ik laat het weten als {child} weer beter is.', '{child} from {class} is ill and will not come to school on {date}. I will let you know when {child} is better.'],
      ['Is er werk dat thuis gedaan kan worden?', 'Is there any work that can be done at home?'],
    ],
  },
  'school-leave': {
    to: 'head of the school', send: `Ask in writing at least ${limit.schoolAsk} before the holiday, with a statement from your employer.`, keys: ['termTime'],
    fields: [text('child', 'Name of your child', 'Sofia'), text('class', 'Class', 'groep 4'), day('from', 'First day off'), day('to', 'Last day off'), pick('why', 'Why not in the school holidays', 'ik in de zomer geen vrij krijg', ['my work is seasonal', 'mijn werk seizoensgebonden is'], ['work is busiest in the school holidays', 'het in de schoolvakanties het drukst is op mijn werk'])],
    subject: ['Verlof buiten de schoolvakanties voor {child}', 'Leave outside the school holidays for {child}'],
    body: [
      ['Ik vraag verlof aan voor {child} uit {class}, van {from} tot en met {to}. Wij kunnen niet in de schoolvakanties op vakantie, omdat {why}.', 'I am asking for leave for {child} from {class}, from {from} up to and including {to}. We cannot go on holiday in the school holidays, because {why}.'],
      ['Ik stuur een verklaring van mijn werkgever mee. Ik ontvang uw besluit graag schriftelijk.', 'I enclose a statement from my employer. I would like to have your decision in writing.'],
    ],
  },
};
