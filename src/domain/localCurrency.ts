import { DEFAULT_STAKES } from './defaults'

/** Countries by currency, only those currencies that can be chosen (`stakes.ts`) */
const COUNTRIES: Record<string, string> = {
  aed: 'AE',
  aud: 'AU',
  brl: 'BR',
  cad: 'CA',
  chf: 'CH LI',
  clp: 'CL',
  cny: 'CN',
  czk: 'CZ',
  dkk: 'DK',
  eur: 'AD AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MC ME MT NL PT SI SK SM VA XK',
  gbp: 'GB',
  hkd: 'HK',
  huf: 'HU',
  idr: 'ID',
  ils: 'IL',
  inr: 'IN',
  jpy: 'JP',
  krw: 'KR',
  mxn: 'MX',
  nok: 'NO',
  nzd: 'NZ',
  pln: 'PL',
  sar: 'SA',
  sek: 'SE',
  sgd: 'SG',
  thb: 'TH',
  try: 'TR',
  twd: 'TW',
  usd: 'US',
  zar: 'ZA',
}

/** The same by time zone. A place counts more than the language: many browsers say en-US everywhere. Large countries have only their main zones. */
const ZONES: Record<string, string> = {
  aed: 'Asia/Dubai',
  aud: 'Australia/Hobart Australia/Melbourne Australia/Sydney Australia/Brisbane Australia/Adelaide Australia/Darwin Australia/Perth',
  brl: 'America/Belem America/Fortaleza America/Recife America/Bahia America/Sao_Paulo America/Manaus',
  cad: 'America/St_Johns America/Halifax America/Toronto America/Winnipeg America/Regina America/Edmonton America/Vancouver',
  chf: 'Europe/Zurich Europe/Vaduz',
  clp: 'America/Santiago',
  cny: 'Asia/Shanghai Asia/Urumqi',
  czk: 'Europe/Prague',
  dkk: 'Europe/Copenhagen',
  eur: 'Europe/Andorra Europe/Vienna Europe/Brussels Asia/Nicosia Asia/Famagusta Europe/Berlin Europe/Busingen Europe/Tallinn Europe/Madrid Africa/Ceuta Atlantic/Canary Europe/Helsinki Europe/Paris Europe/Athens Europe/Zagreb Europe/Dublin Europe/Rome Europe/Vilnius Europe/Luxembourg Europe/Riga Europe/Monaco Europe/Podgorica Europe/Malta Europe/Amsterdam Europe/Lisbon Atlantic/Madeira Atlantic/Azores Europe/Ljubljana Europe/Bratislava Europe/San_Marino Europe/Vatican',
  gbp: 'Europe/London',
  hkd: 'Asia/Hong_Kong',
  huf: 'Europe/Budapest',
  idr: 'Asia/Jakarta Asia/Pontianak Asia/Makassar Asia/Jayapura',
  ils: 'Asia/Jerusalem',
  inr: 'Asia/Kolkata Asia/Calcutta',
  jpy: 'Asia/Tokyo',
  krw: 'Asia/Seoul',
  mxn: 'America/Mexico_City America/Cancun America/Merida America/Monterrey America/Chihuahua America/Hermosillo America/Tijuana',
  nok: 'Europe/Oslo',
  nzd: 'Pacific/Auckland Pacific/Chatham',
  pln: 'Europe/Warsaw',
  sar: 'Asia/Riyadh',
  sek: 'Europe/Stockholm',
  sgd: 'Asia/Singapore',
  thb: 'Asia/Bangkok',
  try: 'Europe/Istanbul',
  twd: 'Asia/Taipei',
  usd: 'America/New_York America/Detroit America/Chicago America/Denver America/Phoenix America/Los_Angeles America/Anchorage Pacific/Honolulu',
  zar: 'Africa/Johannesburg',
}

export function localCurrency(): string {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const region = navigator.languages
    .map(tag => new Intl.Locale(tag).region)
    .find(region => region !== undefined)
  return find(ZONES, zone) ?? find(COUNTRIES, region) ?? DEFAULT_STAKES
}

const find = (table: Record<string, string>, wanted: string | undefined) =>
  wanted && Object.keys(table).find(id => table[id].split(' ').includes(wanted))
