/** Country calling codes by ISO 3166-1 alpha-2. Country names come from Intl.DisplayNames in the page language. */
const RAW =
  "HK:852,CN:86,MO:853,TW:886,SG:65,MY:60,TH:66,VN:84,ID:62,PH:63,KH:855,LA:856,MM:95,BN:673,JP:81,KR:82,MN:976," +
  "IN:91,PK:92,BD:880,LK:94,NP:977,BT:975,MV:960,AF:93,US:1,CA:1,GB:44,IE:353,FR:33,DE:49,IT:39,ES:34,PT:351,NL:31," +
  "BE:32,LU:352,CH:41,AT:43,SE:46,NO:47,DK:45,FI:358,IS:354,PL:48,CZ:420,SK:421,HU:36,RO:40,BG:359,GR:30,CY:357," +
  "MT:356,HR:385,SI:386,RS:381,BA:387,ME:382,MK:389,AL:355,XK:383,EE:372,LV:371,LT:370,UA:380,BY:375,MD:373,RU:7," +
  "KZ:7,UZ:998,KG:996,TJ:992,TM:993,GE:995,AM:374,AZ:994,TR:90,IL:972,PS:970,JO:962,LB:961,SY:963,IQ:964,IR:98," +
  "SA:966,AE:971,QA:974,KW:965,BH:973,OM:968,YE:967,EG:20,MA:212,DZ:213,TN:216,LY:218,ZA:27,NG:234,GH:233,KE:254," +
  "ET:251,TZ:255,UG:256,RW:250,SN:221,CI:225,CM:237,AO:244,MZ:258,ZW:263,ZM:260,BW:267,NA:264,MU:230,MG:261," +
  "AU:61,NZ:64,FJ:679,PG:675,MX:52,GT:502,SV:503,HN:504,NI:505,CR:506,PA:507,CU:53,DO:1,JM:1,TT:1,BS:1,BB:1," +
  "PR:1,HT:509,CO:57,VE:58,EC:593,PE:51,BO:591,CL:56,AR:54,UY:598,PY:595,BR:55,GY:592,SR:597,MC:377,LI:423,AD:376," +
  "SM:378,VA:39,GI:350,JE:44,GG:44,IM:44,FO:298,GL:299,NC:687,PF:689,GU:1,KY:1,BM:1"

export type Dial = { iso: string; code: string }
export const DIALS: Dial[] = RAW.split(",").map((s) => { const [iso, code] = s.split(":"); return { iso, code } })

const BY_LONGEST = [...DIALS].sort((a, b) => b.code.length - a.code.length)

/** "+852 9123 4567" into its country and the rest; a number with no recognised prefix keeps Hong Kong. */
export function splitPhone(value: string): { iso: string; national: string } {
  const v = value.trim()
  if (v.startsWith("+")) {
    const digits = v.slice(1).replace(/\s/g, "")
    // The first listed country for a shared code (1, 7, 39, 44) is the main one.
    const hit = BY_LONGEST.find((d) => digits.startsWith(d.code))
    if (hit) return { iso: DIALS.find((d) => d.code === hit.code)!.iso, national: v.slice(1 + hit.code.length).trim() }
  }
  return { iso: "HK", national: v }
}

export function countryName(iso: string, locale: string) {
  const tag = locale === "zh-hk" ? "zh-HK" : locale === "zh-cn" ? "zh-CN" : locale
  try { return new Intl.DisplayNames([tag], { type: "region" }).of(iso) ?? iso } catch { return iso }
}
