// Every country a shop might ship to, and the currency we show there.
const EUR = 'AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK';
const OWN = 'AE:AED AF:AFN AL:ALL AM:AMD AR:ARS AU:AUD AZ:AZN BA:BAM BD:BDT BG:EUR BH:BHD BN:BND BO:BOB BR:BRL BS:BSD BT:BTN BW:BWP BZ:BZD CA:CAD CH:CHF CL:CLP CN:CNY CO:COP CR:CRC CZ:CZK DK:DKK DO:DOP DZ:DZD EC:USD EG:EGP ET:ETB FJ:FJD GB:GBP GE:GEL GH:GHS GT:GTQ HK:HKD HN:HNL HU:HUF ID:IDR IL:ILS IN:INR IQ:IQD IS:ISK JM:JMD JO:JOD JP:JPY KE:KES KH:KHR KR:KRW KW:KWD KZ:KZT LA:LAK LB:USD LK:LKR MA:MAD MD:MDL ME:EUR MG:MGA MK:MKD MM:MMK MN:MNT MO:MOP MU:MUR MV:MVR MW:MWK MX:MXN MY:MYR MZ:MZN NA:NAD NG:NGN NI:NIO NO:NOK NP:NPR NZ:NZD OM:OMR PA:USD PE:PEN PG:PGK PH:PHP PK:PKR PL:PLN PR:USD PY:PYG QA:QAR RO:RON RS:RSD RW:RWF SA:SAR SE:SEK SG:SGD SN:XOF SV:USD TH:THB TN:TND TR:TRY TT:TTD TW:TWD TZ:TZS UA:UAH UG:UGX US:USD UY:UYU UZ:UZS VN:VND XK:EUR ZA:ZAR ZM:ZMW ZW:USD';
export const CURRENCY = Object.fromEntries([...EUR.split(' ').map(c => [c, 'EUR']), ...OWN.split(' ').map(x => x.split(':'))]);
const names = new Intl.DisplayNames(['en'], { type: 'region' });
export const COUNTRIES = Object.keys(CURRENCY).map(c => [c, names.of(c)]).sort((a, b) => a[1].localeCompare(b[1]));
// The clock on her device says where she is better than its language does: many phones in India are set to US English.
export function guessCountry() {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (/Kolkata|Calcutta/.test(zone)) return 'IN';
  for (const c of Object.keys(CURRENCY)) { try { const l = new Intl.Locale('und-' + c); if ((l.getTimeZones?.() || l.timeZones || []).includes(zone)) return c; } catch {} }
  for (const l of navigator.languages || []) { try { const r = new Intl.Locale(l).region; if (CURRENCY[r]) return r; } catch {} }
  return 'US';
}

// The most she wants to pay for one piece, in her own money. "No limit" comes after these.
export const caps = country => ({ INR: [500, 1000, 2000, 5000], PKR: [1500, 3000, 6000, 15000], BDT: [700, 1500, 3000, 7000], LKR: [2000, 4000, 8000, 20000], NPR: [800, 1600, 3200, 8000], JPY: [3000, 6000, 12000, 25000], KRW: [25000, 50000, 100000, 200000] }[CURRENCY[country]] || [20, 40, 80, 150]);
