// Which permit rules apply follows from someone's nationality. People know their
// country, not their category, so they choose a country and we look up the rest.
import { limits } from './official.js';

const codes = `AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ
DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI XK KW KG LA LV LB LS LR LY LI LT LU
MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG
SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW`.split(/\s+/);
const names = new Intl.DisplayNames('en', {type: 'region'});
const plainNames = {HK: 'Hong Kong', MO: 'Macao', PS: 'Palestine', MM: 'Myanmar', CG: 'Congo (Brazzaville)', CD: 'Congo (Kinshasa)'};

export const countries = codes.map(id => ({id, label: plainNames[id] ?? names.of(id)})).sort((a, b) => a.label.localeCompare(b.label, 'en'));

const freeMovement = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH'.split(' '));
const noEntryVisa = new Set(limits.noMvv[0].split(' '));

/** 'free' (EU, EEA, Swiss), 'permit' (a permit but no MVV) or 'mvv' (both). */
export const group = country => !country ? undefined : freeMovement.has(country) ? 'free' : noEntryVisa.has(country) ? 'permit' : 'mvv';
