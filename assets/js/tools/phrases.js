// Sentences to say, and the ones you will hear. A line that starts with > is what
// the other person says. Every sentence is polite enough for a stranger.
const source = [
  ['start', 'Starting and stopping', `
Goedemorgen. / Good morning.
Goedemiddag. / Good afternoon.
Goedenavond. / Good evening.
Spreekt u Engels? / Do you speak English?
Mijn Nederlands is nog niet zo goed. / My Dutch is not that good yet.
Ik wil het graag in het Nederlands proberen. / I would like to try it in Dutch.
Kunt u dat herhalen, alstublieft? / Could you repeat that, please?
Kunt u wat langzamer praten? / Could you speak a little more slowly?
Wat betekent dat? / What does that mean?
Kunt u dat opschrijven? / Could you write that down?
> Zal ik Engels praten? / Shall I speak English?
> Zeg maar je. / You can be informal with me.
Dank u wel. / Thank you.
Fijne dag nog! / Have a nice day!`],
  ['shop', 'In a shop', `
> Kan ik u helpen? / Can I help you?
Nee, dank u. Ik kijk even rond. / No, thank you. I am just looking.
Ik zoek een adapter. / I am looking for an adapter.
Waar vind ik de melk? / Where can I find the milk?
Wat kost dit? / How much is this?
Hebt u dit in een andere maat? / Do you have this in another size?
> Wilt u een tasje? / Would you like a bag?
> Hebt u een klantenkaart? / Do you have a loyalty card?
Mag ik pinnen? / Can I pay by card?
> U kunt hier alleen pinnen. / You can only pay by card here.
> Wilt u de bon? / Would you like the receipt?
Ja, graag. / Yes, please.
Ik wil dit graag ruilen. Hier is de bon. / I would like to exchange this. Here is the receipt.
Kan ik mijn geld terugkrijgen? / Can I get my money back?
Dit is kapot. Kunt u het repareren? / This is broken. Can you repair it?`],
  ['food', 'In a café or restaurant', `
Hebt u een tafel voor twee? / Do you have a table for two?
Ik heb gereserveerd op naam van Silva. / I have a booking under the name Silva.
Mag ik de kaart, alstublieft? / Could I have the menu, please?
> Wilt u al iets drinken? / Would you like something to drink already?
Ik wil graag een koffie met melk. / I would like a coffee with milk.
> Weet u het al? / Have you decided?
Hebt u iets zonder vlees? / Do you have something without meat?
Ik ben allergisch voor noten. / I am allergic to nuts.
Zitten hier noten in? / Are there nuts in this?
> Heeft het gesmaakt? / Did you enjoy it?
Het was heerlijk. / It was delicious.
Mag ik de rekening? / Could I have the bill?
Kunnen we apart betalen? / Can we pay separately?
Mag ik een glas kraanwater? / Could I have a glass of tap water?`],
  ['travel', 'On the train or bus', `
Is dit de trein naar Utrecht? / Is this the train to Utrecht?
Van welk spoor vertrekt de trein? / Which platform does the train leave from?
Stopt deze bus bij het ziekenhuis? / Does this bus stop at the hospital?
Waar moet ik overstappen? / Where do I have to change?
Is deze plaats vrij? / Is this seat free?
> Uw vervoersbewijs, alstublieft. / Your ticket, please.
Ik ben vergeten uit te checken. / I forgot to check out.
> De trein rijdt vandaag niet. / The train is not running today.
Hoe kom ik nu in Den Haag? / How do I get to The Hague now?
Rijdt er een bus in plaats van de trein? / Is there a bus instead of the train?
Mag mijn fiets mee in de trein? / Can I take my bike on the train?`],
  ['bike', 'At the bike repair shop', `
Ik heb een lekke band. / I have a flat tyre.
Mijn rem doet het niet goed. / My brake does not work properly.
Het achterlicht is kapot. / The rear light is broken.
De ketting loopt eraf. / The chain keeps coming off.
> Wilt u een nieuwe band of zal ik hem plakken? / Would you like a new tyre, or shall I patch it?
Wat gaat dat kosten? / What will that cost?
Wanneer is hij klaar? / When will it be ready?
> U kunt hem morgen ophalen. / You can pick it up tomorrow.
Bel me even als het duurder wordt. / Please call me if it gets more expensive.
Ik wil graag een goed slot. / I would like a good lock.`],
  ['gp', 'Calling the doctor', `
Ik wil graag een afspraak maken. / I would like to make an appointment.
> Wat is uw geboortedatum? / What is your date of birth?
> Waar gaat het om? / What is it about?
Ik heb al drie dagen koorts. / I have had a fever for three days.
Ik heb hier pijn. / It hurts here.
Het wordt erger. / It is getting worse.
Mijn kind is ziek. / My child is ill.
Het is dringend. / It is urgent.
> Kunt u morgen om tien uur komen? / Can you come tomorrow at ten?
Kan het vandaag nog? / Is it possible today?
Ik maak me zorgen. Kan een arts mij terugbellen? / I am worried. Can a doctor call me back?
Ik gebruik deze medicijnen. / I take this medicine.
Ik ben zwanger. / I am pregnant.
Ik wil graag een verwijzing. / I would like a referral.
Kunt u uitleggen waarom we afwachten? / Can you explain why we are waiting and seeing?`],
  ['pharmacy', 'At the pharmacy', `
Ik kom een recept ophalen. / I am here to pick up a prescription.
> Hebt u dit medicijn eerder gebruikt? / Have you used this medicine before?
Nee, dit is de eerste keer. / No, this is the first time.
Hoe vaak moet ik dit innemen? / How often do I have to take this?
> Twee keer per dag, na het eten. / Twice a day, after meals.
Mag ik hiermee autorijden? / Can I drive while taking this?
Zijn er bijwerkingen? / Are there any side effects?
Moet ik dit zelf betalen? / Do I have to pay for this myself?
Hebt u iets tegen hoofdpijn? / Do you have something for a headache?
> We moeten het bestellen. Morgen is het er. / We have to order it. It will be here tomorrow.`],
  ['emergency', 'In an emergency', `
Help! / Help!
Bel 112! / Call 112!
> Wilt u politie, brandweer of ambulance? / Do you want the police, the fire service or an ambulance?
Ik heb een ambulance nodig. / I need an ambulance.
Er is een ongeluk gebeurd. / There has been an accident.
Er is brand. / There is a fire.
> Waar bent u precies? / Where are you exactly?
Ik ben op de Voorbeeldstraat, nummer twaalf. / I am at number twelve, Voorbeeldstraat.
Hij ademt niet. / He is not breathing.
Zij is bewusteloos. / She is unconscious.
Er wordt ingebroken. / There is a break-in going on.
> Blijf aan de lijn. / Stay on the line.
Is hier een AED? / Is there a defibrillator here?`],
  ['town-hall', 'At the town hall', `
Ik heb een afspraak om half drie. / I have an appointment at half past two.
Ik wil me graag inschrijven. / I would like to register.
> Mag ik uw identiteitsbewijs zien? / May I see your ID?
> Hebt u het huurcontract bij u? / Do you have the rental contract with you?
Is een kopie genoeg? / Is a copy enough?
Wanneer krijg ik mijn burgerservicenummer? / When will I get my citizen service number?
Ik ga verhuizen. Hoe geef ik dat door? / I am moving. How do I report that?
Ik wil graag een uittreksel. / I would like an extract.
Wat kost dat? / What does that cost?
Welk document mist er nog? / Which document is still missing?
Kunt u dat per e-mail bevestigen? / Could you confirm that by e-mail?`],
  ['viewing', 'Viewing a home', `
Ik kom voor de bezichtiging. / I am here for the viewing.
Is de woning nog beschikbaar? / Is the home still available?
Wat is de huur, en wat zit erbij? / What is the rent, and what does it include?
Hoe hoog is de waarborgsom? / How much is the deposit?
Kan ik me op dit adres inschrijven? / Can I register at this address?
Vanaf wanneer kan ik erin? / From when can I move in?
Is dit een contract voor onbepaalde tijd? / Is this a contract without an end date?
Hoe wordt de woning verwarmd? / How is the home heated?
Is er weleens last van vocht of schimmel? / Is there ever a problem with damp or mould?
Mag ik foto’s maken? / May I take photos?
> Wat is uw inkomen per maand? / What is your monthly income?
> U hoort morgen van ons. / You will hear from us tomorrow.
Ik wil het contract eerst rustig lezen. / I would like to read the contract at my own pace first.`],
  ['repair', 'When something breaks at home', `
De verwarming doet het niet. / The heating does not work.
Ik heb geen warm water. / I have no hot water.
Er is een lekkage in de badkamer. / There is a leak in the bathroom.
De afvoer zit verstopt. / The drain is blocked.
Wanneer kan er iemand langskomen? / When can someone come by?
> Bent u morgen tussen acht en twaalf thuis? / Will you be at home tomorrow between eight and twelve?
Kunt u van tevoren bellen? / Could you call beforehand?
Wat zijn de voorrijkosten? / What is the call-out charge?
Kunt u eerst een prijs opgeven? / Could you give me a price first?
Is dit voor de verhuurder of voor mij? / Is this for the landlord to pay or for me?`],
  ['work', 'At work', `
Ik ben nieuw hier. / I am new here.
> Wil je koffie? / Would you like a coffee?
Lekker, met een beetje melk. / Nice, with a little milk.
Hoe laat begint de vergadering? / What time does the meeting start?
Kunnen we dit in het Engels doen? / Can we do this in English?
Ik ben ziek en kom vandaag niet. / I am ill and will not come in today.
> Beterschap! / Get well soon!
Ik wil graag vrij nemen op vrijdag. / I would like to take Friday off.
Mag ik morgen thuiswerken? / May I work from home tomorrow?
Ik begrijp mijn loonstrook niet. / I do not understand my payslip.
Ik wil er eerst over nadenken. / I would like to think about it first.
> Tot morgen! / See you tomorrow!`],
  ['school', 'At school and childcare', `
Ik kom mijn dochter ophalen. / I am here to pick up my daughter.
Vandaag haalt iemand anders hem op. / Someone else is picking him up today.
Mijn zoon is ziek en blijft thuis. / My son is ill and is staying at home.
Hoe gaat het met haar in de klas? / How is she doing in class?
> Hij heeft lekker gespeeld. / He had a good time playing.
> Morgen graag een zwemtas meenemen. / Please bring a swimming bag tomorrow.
Kan ik een gesprek met de juf plannen? / Can I plan a talk with the teacher?
Is er nog plek in groep drie? / Is there still a place in group three?
Hoe werkt de overblijf? / How does the lunch break work?
Komt ze een keer bij ons spelen? / Would she like to come and play at ours some time?`],
  ['neighbours', 'With the neighbours', `
Hallo, wij zijn de nieuwe buren. / Hello, we are the new neighbours.
Kom een keer koffiedrinken! / Come over for a coffee some time!
Wij geven zaterdag een feestje. / We are having a party on Saturday.
Hebt u last van ons? / Are we bothering you?
Kan de muziek wat zachter? / Could you turn the music down a little?
Hebt u een pakketje voor ons aangenomen? / Did you take in a parcel for us?
> Ja, het ligt bij mij. / Yes, I have it.
Wilt u onze planten water geven? / Would you water our plants?
Op welke dag wordt het afval opgehaald? / On which day is the rubbish collected?
Gefeliciteerd met uw verjaardag! / Happy birthday!`],
  ['phone', 'On the phone', `
Goedemorgen, u spreekt met Ana Silva. / Good morning, this is Ana Silva speaking.
Ik bel over een brief. / I am calling about a letter.
> Wat is uw klantnummer? / What is your customer number?
Een moment, ik pak het erbij. / One moment, I will get it.
Kunt u mij doorverbinden? / Could you put me through?
> Er zijn nog vijf wachtenden voor u. / There are five callers ahead of you.
Met wie spreek ik? / Who am I speaking to?
Ik wil mijn abonnement opzeggen. / I want to cancel my subscription.
Ik ben het er niet mee eens. / I do not agree.
Kunt u dat op papier bevestigen? / Could you confirm that in writing?
Ik geef geen gegevens door aan de telefoon. Ik bel zelf terug. / I do not give out details over the phone. I will call back myself.`],
];

export const situations = source.map(([id, title, lines]) => ({
  id, title,
  lines: lines.trim().split('\n').map(line => {
    const they = line.startsWith('> ');
    const [nl, en] = (they ? line.slice(2) : line).split(' / ');
    return {nl, en, they};
  }),
}));
export const situationById = new Map(situations.map(situation => [situation.id, situation]));
