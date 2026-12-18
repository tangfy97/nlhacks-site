// Dutch words that appear inside English copy. Add new ones here: the site sets
// them in italics and marks the language, so readers and screen readers can tell.
export const dutchWords = [
  // Names
  'Belastingdienst', 'Betaalvereniging Nederland', 'De Nederlandsche Bank', 'Dienst Toeslagen', 'Fraudehelpdesk', 'Huurcommissie', 'Juridisch Loket', 'Kadaster', 'Mijn toeslagen', 'Regionale Belasting Groep', 'Zorginstituut', 'Notaris.nl', 'Omgevingsloket', 'Overheid.nl', 'Rijksoverheid', 'Staatscourant', 'Wijzer in geldzaken', 'Bodemloket', 'Bureau Wbtv', 'Energielabel', 'Overstroom ik?', 'Volkshuisvesting Nederland', 'Autoriteit Persoonsgegevens', 'Huurwoningen', 'Zorgwijzer', 'Poliswijzer', 'Overstappen.nl', 'Gaslicht.com', 'Mobiel.nl', 'Bellen.com', 'WOZ-waardeloket',
  'Mijn DUO', 'Mijn UWV', 'Regels op de kaart', 'Persoonlijke gegevens', 'Inkomensbepaling Loondienst', 'Nationale Hypotheek Garantie', 'Opiumwet',
  // Abbreviations
  'AFM', 'BKR', 'KCAF', 'WOZ', 'BSN', 'DigiD', 'DUO', 'NHG', 'SVn', 'UWV', 'VvE',
  'BPM', 'BRP', 'CAK', 'GGD', 'GVVA', 'IND', 'KvK', 'LRK', 'MVV', 'NVWA', 'RDW', 'RIVM', 'RNI', 'RVO', 'RvIG', 'SVB', 'TWV', 'UBN',
  // Words for living here
  'afvalstoffenheffing', 'basisbetaalrekening', 'briefadres', 'eigen risico', 'huisarts', 'huisartsenpost', 'huurtoeslag', 'kinderbijslag',
  'kinderopvangtoeslag', 'kindgebonden budget', 'kraamzorg', 'kwijtschelding', 'M-aangifte', 'OV-chipkaart', 'OV-pas', 'pinnen', 'rioolheffing',
  'tandarts', 'verloskundige', 'wachtlijstbemiddeling', 'waterschap', 'zorgtoeslag', 'Postfilter', 'Openbaar Ministerie', 'KBvG', 'Wet flexibel werken', 'officier van justitie', 'incassobureau',
  // Words for life after the move
  'ACM ConsuWijzer', 'Afvalwijzer', 'Denk vooruit', 'Discriminatie.nl', 'Geldfit', 'Het Begint met Taal', 'Oefenen.nl', 'Staatsexamens Nt2', 'Taalhuis', 'VluchtelingenWerk', 'Kiesraad', 'Mijnpensioenoverzicht', 'Scholen op de kaart', 'Slachtofferhulp', 'Veilig Thuis', 'Verloren of Gevonden',
  'AOW', 'APK', 'BSO', 'CBR', 'CJIB', 'GGZ', 'IDW', 'KVK', 'aangifte', 'bedrijfsarts', 'cao', 'deurwaarder', 'gastouder', 'grofvuil', 'kinderdagverblijf', 'melding', 'milieustraat',
  'daluren', 'middenhuur', 'OV-fiets', 'Kids Vrij', 'Dal Voordeel', 'NS Flex', 'NS Flex Basis', 'Mijn NS', 'OVpay', 'Overstapservice', 'pinpas', 'vrijwillige ouderbijdrage', 'Museumkaart', 'CJP', 'voorlopige aanslag', 'Bibliotheek.nl', 'MBO', 'vrije sector', 'proeftijd', 'statiegeld', 'vakantiegeld', 'verzekeringsbericht', 'vaststellingsovereenkomst', 'zzp’er',
  // Words for buying a home
  '30%-regeling', 'aankoopmakelaar', 'annuïteitenhypotheek', 'bankgarantie', 'bedenktijd', 'bijleenregeling', 'bouwkundige keuring', 'bouwrente',
  'canon', 'energielabel', 'erfpacht', 'financieringsvoorbehoud', 'gemeente', 'hypotheek', 'hypotheekadviseur', 'hypotheekakte', 'inboedelverzekering',
  'k.k.', 'koop-/aannemingsovereenkomst', 'koopovereenkomst', 'kosten koper', 'leveringsakte', 'lijst van zaken', 'lineaire hypotheek',
  'meerjarenonderhoudsplan', 'nota van afrekening', 'notaris', 'omgevingsplan', 'ontbindende voorwaarden', 'opkoopbescherming', 'opstalverzekering',
  'overbruggingshypotheek', 'overdrachtsbelasting', 'splitsingsakte', 'starterslening', 'startersvrijstelling', 'taxatie', 'te voldoen',
  'vereniging van eigenaars', 'vergelijkingskaart', 'verhuizing doorgeven', 'vragenlijst', 'voorlopig koopcontract', 'vrij op naam', 'waarborgsom', 'werkgeversverklaring',
];
const escape = word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const forms = dutchWords.flatMap(word => /^[a-z]/.test(word) ? [word, word[0].toUpperCase() + word.slice(1)] : [word]);
forms.push('Vereniging van Eigenaars');
const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])(${forms.sort((a, b) => b.length - a.length).map(escape).join('|')})(?![\\p{L}\\p{N}])`, 'gu');

/** Sets our name the way the logo writes it, in text that is already safe to use as HTML. */
export const markBrand = html => html.replace(/(^|[^\p{L}\p{N}>-])nlhacks(?![\p{L}\p{N}.-])/gu, '$1<span class="brand" translate="no">nlhacks</span>');

/** Marks Dutch words in text that is already safe to use as HTML. */
export const markDutch = html => html.replace(pattern, '$1<i lang="nl" translate="no">$2</i>');
