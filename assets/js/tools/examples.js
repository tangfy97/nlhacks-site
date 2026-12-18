// Letters to try the reader with. The senders do not exist, and the dates move
// along with today, so that there is always something left to do.
import { addDays } from '../dates.js';

const long = value => { const [year, month, day] = value.split('-').map(Number); return new Intl.DateTimeFormat('nl-NL', {day: 'numeric', month: 'long', year: 'numeric'}).format(new Date(year, month - 1, day)); };

export const examples = [
  {id: 'reminder', title: 'An unpaid energy bill', text: today => `Energiebedrijf Voorbeeld
Postbus 100, 1000 AA Voorbeeldstad

Datum: ${long(addDays(today, -3))}
Klantnummer: 4021 7788
Betreft: aanmaning

Geachte heer/mevrouw,

Op ${long(addDays(today, -40))} stuurden wij u een factuur voor stroom en gas. Wij hebben uw betaling nog niet ontvangen. Het openstaande bedrag is € 212,40.

Betaal dit bedrag vóór ${long(addDays(today, 12))}. Maak het over op NL13 TEST 0123 4567 89 en vermeld het betalingskenmerk 7000 1234 5678 9012.

Betaalt u niet op tijd? Dan geven wij de vordering aan een incassobureau. U betaalt dan ook incassokosten. Kunt u niet alles in één keer betalen? Neem dan contact op voor een betalingsregeling.

Met vriendelijke groet,
Energiebedrijf Voorbeeld`},
  {id: 'decision', title: 'A refused parking permit', text: today => `Gemeente Voorbeeldstad
Afdeling Burgerzaken

Voorbeeldstad, ${long(addDays(today, -6))}
Ons kenmerk: PV/2026/00481
Onderwerp: besluit op uw aanvraag parkeervergunning

Geachte bewoner,

U hebt een parkeervergunning aangevraagd. Wij hebben uw aanvraag afgewezen, omdat het kenteken niet op uw naam staat.

Bent u het niet eens met dit besluit? Dan kunt u binnen zes weken na de dagtekening van deze brief bezwaar maken. Stuur uw bezwaarschrift naar de gemeente. Vermeld daarin uw naam, adres, de datum, ons kenmerk en de reden van uw bezwaar. Wij reageren binnen 12 weken.

Hoogachtend,
namens het college van burgemeester en wethouders`},
  {id: 'parking', title: 'A ticket for parking', text: today => `Gemeente Voorbeeldstad
Parkeerbelasting

Dagtekening: ${long(addDays(today, -2))}
Aanslagnummer: 5512.88.031
Betreft: naheffingsaanslag parkeren

Geachte heer/mevrouw,

Uw auto stond geparkeerd zonder dat er parkeerbelasting was betaald. Daarom krijgt u een naheffingsaanslag.

Parkeerbelasting: € 3,20
Kosten: € 70,00
Totaal te betalen: € 73,20

Betaal uiterlijk op ${long(addDays(today, 26))}. Hebt u wel betaald? Dan kunt u binnen 6 weken na dagtekening bezwaar maken. Stuur dan een kopie van uw betaalbewijs mee.`},
  {id: 'appointment', title: 'An appointment for a vaccination', text: today => `Voorbeeldstad, ${long(addDays(today, -1))}

Beste ouder/verzorger,

Hierbij nodigen wij u uit voor de vaccinatie van uw kind. De afspraak is op ${long(addDays(today, 18))} om 10.40 uur in Gezondheidscentrum Voorbeeld.

Neem het vaccinatieboekje en een identiteitsbewijs mee. De inenting is gratis.

Kunt u niet komen? Bel ons dan uiterlijk ${long(addDays(today, 15))} om de afspraak te verzetten.

Met vriendelijke groet,
Gezondheidscentrum Voorbeeld`},
  {id: 'nothing', title: 'A letter with good news', text: today => `Waterschap Voorbeeld

Datum: ${long(addDays(today, -4))}
Aanslagnummer: 8830.14.220

Geachte heer/mevrouw,

U hebt te veel waterschapsbelasting betaald. U krijgt € 48,15 terug. Wij maken dit bedrag binnen 10 werkdagen over op uw rekeningnummer.

U hoeft verder niets te doen.`},
];
