import { getActiveLanguage, tr } from '../i18n'
import { additiveLabel, allergenLabel, nutrientNames } from '../services/productHealth'
import type { FoodProduct } from '../types'
import { toArabicNumber } from '../utils'

const levelNames = { low: ['قليل', 'Low'], moderate: ['متوسط', 'Medium'], high: ['عالي', 'High'] } as const
const novaNames = [['طبيعي أو شبه طبيعي', 'Natural or nearly natural'], ['مكوّن للطبخ', 'Cooking ingredient'], ['مصنّع', 'Processed'], ['مصنّع جداً', 'Ultra-processed']] as const

/** What the package data says about the product, and plainly what it doesn't say. */
export function ProductHealthDetails({ product }: { product: FoodProduct }) {
  const health = product.health
  if (!health) return null
  const arabic = getActiveLanguage() === 'ar'
  const diet = [
    health.palmOil === undefined ? '' : health.palmOil ? tr('فيه زيت نخيل', 'Contains palm oil') : tr('بلا زيت نخيل', 'No palm oil'),
    health.vegan ? tr('نباتي صرف', 'Vegan') : health.vegetarian ? tr('نباتي', 'Vegetarian') : health.vegetarian === false ? tr('غير نباتي', 'Not vegetarian') : '',
  ].filter(Boolean)
  return (
    <div className="product-health">
      <section>
        <h4>{tr('بكل ١٠٠غ', 'Per 100 g')}</h4>
        {health.levels.length ? <ul className="health-levels">{health.levels.map(({ nutrient, level, amount }) => <li key={nutrient}>
          <span>{tr(nutrientNames[nutrient][0], nutrientNames[nutrient][1])}</span>{amount === undefined ? null : <small>{toArabicNumber(amount)}{tr('غ', ' g')}</small>}<b className={`level-${level}`}>{tr(levelNames[level][0], levelNames[level][1])}</b>
        </li>)}</ul> : <p>{tr('ما في معلومات عن السكر والملح والدهون.', 'No sugar, salt or fat information.')}</p>}
      </section>
      <section>
        <h4>{tr('درجة التصنيع', 'Processing')}</h4>
        {health.nova ? <><p className="health-strong">{tr(novaNames[health.nova - 1][0], novaNames[health.nova - 1][1])} · {tr(`${toArabicNumber(health.nova)} من ٤`, `${health.nova} of 4`)}</p><div className="health-steps" aria-hidden="true">{novaNames.map((_, index) => <i key={index} className={index < health.nova! ? `on step-${health.nova}` : ''} />)}</div></> : <p>{tr('غير معروفة لهالمنتج.', 'Not known for this product.')}</p>}
      </section>
      <section>
        <h4>{tr('مسببات الحساسية', 'Allergens')}</h4>
        {health.allergens.length ? <div className="health-chips allergens">{health.allergens.map((tag) => <span key={tag}>{allergenLabel(tag, arabic)}</span>)}</div> : null}
        {health.traces.length ? <p>{tr('ممكن يكون فيه أثر من: ', 'May contain traces of: ')}{health.traces.map((tag) => allergenLabel(tag, arabic)).join(tr('، ', ', '))}</p> : null}
        <p>{health.allergens.length || health.traces.length ? tr('اللائحة ممكن تكون ناقصة. إذا عندك حساسية، اقرا العبوة.', 'This list may be incomplete. If you have an allergy, read the package.') : tr('ما في شي مسجّل، وهيدا ما بيعني إنه خالي منها. إذا عندك حساسية، اقرا العبوة.', 'None recorded, which doesn’t mean there are none. If you have an allergy, read the package.')}</p>
      </section>
      <section>
        <h4>{tr('المواد المضافة', 'Additives')}{health.additives.length ? ` (${toArabicNumber(health.additives.length)})` : ''}</h4>
        {health.additives.length ? <div className="health-chips">{health.additives.map((code) => { const label = additiveLabel(code, arabic); return <span key={code}>{label.name}{label.code ? <bdi>{label.code}</bdi> : null}</span> })}</div> : <p>{health.ingredientsKnown ? tr('ما في مواد مضافة بلائحة المكونات.', 'None in the ingredients list.') : tr('لائحة المكونات مش متوفرة.', 'The ingredients list isn’t available.')}</p>}
      </section>
      {diet.length ? <section><h4>{tr('معلومات تانية', 'Also')}</h4><div className="health-chips">{diet.map((text) => <span key={text}>{text}</span>)}</div></section> : null}
      <p className="health-source">{tr('المعلومات من مستخدمي ', 'Information from the contributors of ')}<a href={`https://world.openfoodfacts.org/product/${encodeURIComponent(product.barcode ?? '')}`} target="_blank" rel="noreferrer">Open Food Facts</a>{tr('، وممكن يكون فيها أخطاء.', ', and may contain mistakes.')}</p>
    </div>
  )
}
