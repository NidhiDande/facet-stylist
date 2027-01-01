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
// Most she wants to spend on a full outfit, in her own money.
export const budgets = country => ({ INR: [3000, 5000, 10000, 25000], PKR: [10000, 20000, 40000, 80000], BDT: [5000, 8000, 15000, 35000], LKR: [12000, 20000, 40000, 90000], NPR: [5000, 8000, 16000, 40000], JPY: [10000, 20000, 40000, 80000], KRW: [100000, 200000, 400000, 800000] }[CURRENCY[country]] || [75, 150, 300, 600]);
