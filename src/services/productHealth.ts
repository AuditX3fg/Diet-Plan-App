import type { NutrientLevel, ProductHealth } from '../types'

export interface OffHealthFields {
  nova_group?: number | string
  nutrient_levels?: Record<string, string>
  additives_tags?: string[]
  allergens_tags?: string[]
  traces_tags?: string[]
  ingredients_analysis_tags?: string[]
  ingredients_n?: number | string
  nutriments?: Record<string, number>
}

export const nutrientNames = {
  sugars: ['السكر', 'Sugar'], salt: ['الملح', 'Salt'], fat: ['الدهون', 'Fat'], 'saturated-fat': ['الدهون المشبعة', 'Saturated fat'],
} as const
type Nutrient = keyof typeof nutrientNames

const allergenNames: Record<string, [string, string]> = {
  milk: ['حليب', 'Milk'], eggs: ['بيض', 'Eggs'], gluten: ['غلوتين', 'Gluten'], nuts: ['مكسرات', 'Nuts'], peanuts: ['فستق عبيد', 'Peanuts'], soybeans: ['صويا', 'Soy'],
  fish: ['سمك', 'Fish'], crustaceans: ['قشريات', 'Crustaceans'], molluscs: ['رخويات', 'Molluscs'], 'sesame-seeds': ['سمسم', 'Sesame'], mustard: ['خردل', 'Mustard'],
  celery: ['كرفس', 'Celery'], lupin: ['ترمس', 'Lupin'], 'sulphur-dioxide-and-sulphites': ['كبريتيت', 'Sulphites'],
}

const additiveNames: Record<string, [string, string]> = {
  e100: ['كركمين', 'Curcumin'], e102: ['تارترازين', 'Tartrazine'], e110: ['أصفر الغروب', 'Sunset yellow'], e120: ['كارمين', 'Carmine'], e122: ['كارموزين', 'Carmoisine'], e124: ['أحمر بونسو', 'Ponceau 4R'],
  e129: ['أحمر ألورا', 'Allura red'], e133: ['أزرق لامع', 'Brilliant blue'], e141: ['كلوروفيل نحاسي', 'Copper chlorophyll'], e150a: ['كراميل', 'Caramel'], e150c: ['كراميل', 'Caramel'], e150d: ['كراميل', 'Caramel'],
  e160a: ['كاروتين', 'Carotene'], e160b: ['أناتو', 'Annatto'], e160c: ['خلاصة الفليفلة', 'Paprika extract'], e162: ['أحمر الشمندر', 'Beetroot red'], e163: ['أنثوسيانين', 'Anthocyanins'], e170: ['كربونات الكالسيوم', 'Calcium carbonate'], e171: ['ثاني أكسيد التيتانيوم', 'Titanium dioxide'],
  e200: ['حمض السوربيك', 'Sorbic acid'], e202: ['سوربات البوتاسيوم', 'Potassium sorbate'], e211: ['بنزوات الصوديوم', 'Sodium benzoate'], e220: ['ثاني أكسيد الكبريت', 'Sulphur dioxide'], e223: ['ميتابيسلفيت الصوديوم', 'Sodium metabisulphite'], e250: ['نتريت الصوديوم', 'Sodium nitrite'], e252: ['نترات البوتاسيوم', 'Potassium nitrate'],
  e260: ['حمض الخليك', 'Acetic acid'], e270: ['حمض اللاكتيك', 'Lactic acid'], e282: ['بروبيونات الكالسيوم', 'Calcium propionate'], e290: ['ثاني أكسيد الكربون', 'Carbon dioxide'], e296: ['حمض الماليك', 'Malic acid'],
  e300: ['فيتامين C', 'Vitamin C'], e301: ['أسكوربات الصوديوم', 'Sodium ascorbate'], e306: ['فيتامين E', 'Vitamin E'], e307: ['فيتامين E', 'Vitamin E'], e316: ['إريثوربات الصوديوم', 'Sodium erythorbate'], e320: ['BHA', 'BHA'], e321: ['BHT', 'BHT'],
  e322: ['ليسيثين', 'Lecithin'], e330: ['حمض الستريك', 'Citric acid'], e331: ['سيترات الصوديوم', 'Sodium citrate'], e338: ['حمض الفوسفوريك', 'Phosphoric acid'], e339: ['فوسفات الصوديوم', 'Sodium phosphate'], e340: ['فوسفات البوتاسيوم', 'Potassium phosphate'], e341: ['فوسفات الكالسيوم', 'Calcium phosphate'],
  e385: ['EDTA', 'EDTA'], e401: ['ألجينات الصوديوم', 'Sodium alginate'], e406: ['أغار', 'Agar'], e407: ['كاراجينان', 'Carrageenan'], e410: ['صمغ الخروب', 'Locust bean gum'], e412: ['صمغ الغوار', 'Guar gum'], e414: ['صمغ عربي', 'Gum arabic'], e415: ['صمغ الزانثان', 'Xanthan gum'],
  e420: ['سوربيتول', 'Sorbitol'], e422: ['غليسيرين', 'Glycerol'], e440: ['بكتين', 'Pectin'], e450: ['ثنائي الفوسفات', 'Diphosphates'], e451: ['ثلاثي الفوسفات', 'Triphosphates'], e452: ['متعدد الفوسفات', 'Polyphosphates'], e460: ['سليلوز', 'Cellulose'], e466: ['صمغ السليلوز', 'Cellulose gum'],
  e471: ['أحادي وثنائي الغليسيريد', 'Mono- and diglycerides'], e472e: ['داتيم', 'DATEM'], e476: ['PGPR', 'PGPR'], e481: ['ستيارويل لاكتيلات الصوديوم', 'Sodium stearoyl lactylate'], e500: ['بيكربونات الصوديوم', 'Baking soda'], e501: ['كربونات البوتاسيوم', 'Potassium carbonate'], e503: ['كربونات الأمونيوم', 'Ammonium carbonate'],
  e509: ['كلوريد الكالسيوم', 'Calcium chloride'], e551: ['ثاني أكسيد السيليكون', 'Silicon dioxide'], e621: ['غلوتامات (MSG)', 'MSG'], e627: ['غوانيلات', 'Guanylate'], e631: ['إينوزينات', 'Inosinate'], e901: ['شمع النحل', 'Beeswax'],
  e950: ['أسيسلفام K', 'Acesulfame K'], e951: ['أسبارتام', 'Aspartame'], e952: ['سيكلامات', 'Cyclamate'], e954: ['سكارين', 'Saccharin'], e955: ['سكرالوز', 'Sucralose'], e960: ['ستيفيا', 'Stevia'], e960a: ['ستيفيا', 'Stevia'], e965: ['مالتيتول', 'Maltitol'], e967: ['زيليتول', 'Xylitol'],
  e1400: ['دكسترين', 'Dextrin'], e1422: ['نشا معدّل', 'Modified starch'], e1442: ['نشا معدّل', 'Modified starch'], e14xx: ['نشا معدّل', 'Modified starch'],
}

const bare = (tag: string) => tag.replace(/^[a-z]{2}:/, '')
const readable = (tag: string) => bare(tag).replace(/-/g, ' ')

/** `en:e322i` and `en:e322` are the same additive; `e150d` keeps its letter. */
function additiveCode(tag: string) {
  return bare(tag).toLowerCase().replace(/^(e\d+[a-h]?)[ivx]+$/, '$1')
}

export function additiveLabel(code: string, arabic: boolean) {
  const name = additiveNames[code]
  return { code: /^e\d/.test(code) ? code.toUpperCase().replace(/[A-Z]+$/, (end) => end.toLowerCase()) : '', name: name?.[arabic ? 0 : 1] ?? (/^e\d/.test(code) ? '' : readable(code)) }
}

export function allergenLabel(tag: string, arabic: boolean) {
  return allergenNames[tag]?.[arabic ? 0 : 1] ?? readable(tag)
}

export function mapProductHealth(product: OffHealthFields): ProductHealth {
  const analysis = (product.ingredients_analysis_tags ?? []).map(bare)
  const answer = (yes: string, no: string) => analysis.includes(yes) ? true : analysis.includes(no) ? false : undefined
  const allergens = [...new Set((product.allergens_tags ?? []).map(bare))].filter((tag) => tag !== 'none')
  const nova = Number(product.nova_group)
  return {
    levels: (Object.keys(nutrientNames) as Nutrient[]).flatMap((nutrient) => {
      const level = product.nutrient_levels?.[nutrient]
      if (level !== 'low' && level !== 'moderate' && level !== 'high') return []
      const amount = product.nutriments?.[`${nutrient}_100g`]
      return [{ nutrient, level: level as NutrientLevel, amount: typeof amount === 'number' ? Math.round(amount * 10) / 10 : undefined }]
    }),
    nova: nova >= 1 && nova <= 4 ? nova : undefined,
    additives: [...new Set((product.additives_tags ?? []).map(additiveCode))],
    allergens,
    traces: [...new Set((product.traces_tags ?? []).map(bare))].filter((tag) => tag !== 'none' && !allergens.includes(tag)),
    ingredientsKnown: Number(product.ingredients_n) > 0,
    palmOil: answer('palm-oil', 'palm-oil-free'),
    vegan: answer('vegan', 'non-vegan'),
    vegetarian: answer('vegetarian', 'non-vegetarian'),
  }
}
