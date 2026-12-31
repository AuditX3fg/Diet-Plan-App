import { tr } from '../i18n'

/** What `calculateHealthMetrics` does, and the publication behind each step. Change both together. */
const sources = [
  { url: 'https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight', name: 'World Health Organization',
    title: ['مؤشر كتلة الجسم', 'Body mass index (BMI)'],
    text: ['الوزن بالكيلو مقسوم على مربّع الطول بالمتر. من ٢٥ وطلوع وزن زايد، ومن ٣٠ وطلوع سمنة.', 'Weight in kilos divided by height in metres squared. 25 and above is overweight, 30 and above is obesity.'] },
  { url: 'https://www.nhlbi.nih.gov/health/heart-healthy-living/healthy-weight', name: 'US National Heart, Lung, and Blood Institute',
    title: ['الوزن الصحي', 'Healthy weight range'],
    text: ['الوزن اللي بيعطي مؤشر بين ١٨٫٥ و٢٤٫٩ للبالغين.', 'The weights that give an adult a BMI between 18.5 and 24.9.'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/2305711/', name: 'Mifflin, St Jeor et al., 1990',
    title: ['السعرات وقت الراحة (BMR)', 'Calories at rest (BMR)'],
    text: ['١٠ × الوزن + ٦٫٢٥ × الطول − ٥ × العمر، وبعدها ‎+٥ للرجال أو ‎−١٦١ للنساء.', '10 × weight + 6.25 × height − 5 × age, then +5 for men or −161 for women.'] },
  { url: 'https://www.fao.org/4/y5686e/y5686e07.htm', name: 'FAO, WHO and UNU',
    title: ['سعرات الثبات (TDEE)', 'Maintenance calories (TDEE)'],
    text: ['منضرب سعرات الراحة بمستوى حركتك. الطريقة من هالتقرير، بس أرقامنا (من ١٫٢ لـ١٫٩) أوطى شوي من أرقامو.', 'Calories at rest multiplied by your activity. The method is from this report. Our levels, 1.2 to 1.9, are a little lower than its own.'] },
  { url: 'https://doi.org/10.1016/S0140-6736(11)60812-X', name: 'Hall et al., The Lancet, 2011',
    title: ['قدّيش بيتغيّر وزنك', 'How fast weight changes'],
    text: ['منحسب ٧٧٠٠ سعرة لكل كيلو، وهي قاعدة قديمة ومبسّطة. هالدراسة بتبيّن إنو الوزن بالحقيقة بيتغيّر أبطأ.', 'We count 7,700 kcal for each kilo, an old and simple rule. This study shows that real weight change is slower.'] },
  { url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5819889/', name: 'AHA, ACC and TOS guideline, 2013',
    title: ['قدّيش منخفّف', 'How much we cut'],
    text: ['ما منخفّف أكتر من ٧٥٠ سعرة باليوم، وما مننزل تحت ١٢٠٠. الدليل بيقترح ١٢٠٠ لـ١٥٠٠ للنساء و١٥٠٠ لـ١٨٠٠ للرجال لخسارة الوزن.', 'Never more than 750 kcal a day, and never below 1,200. For weight loss, the guideline suggests 1,200 to 1,500 for women and 1,500 to 1,800 for men.'] },
  { url: 'https://pubmed.ncbi.nlm.nih.gov/28642676/', name: 'International Society of Sports Nutrition, 2017',
    title: ['البروتين', 'Protein'],
    text: ['١٫٦ لـ١٫٨ غرام لكل كيلو. الجمعية بتقترح ١٫٤ لـ٢ لمعظم اللي بيتمرّنوا.', '1.6 to 1.8 g per kilo. The society suggests 1.4 to 2 for most people who exercise.'] },
  { url: 'https://www.who.int/news/item/17-07-2023-who-updates-guidelines-on-fats-and-carbohydrates', name: 'World Health Organization, 2023',
    title: ['الدهون والكارب', 'Fat and carbs'],
    text: ['منبلّش بـ٠٫٨ غرام دهون لكل كيلو، وهيدا اختيارنا، والباقي كارب. المنظمة بتنصح إنو الدهون ما تزيد عن ٣٠٪ من السعرات.', 'We start from 0.8 g of fat per kilo, which is our own choice, and the rest is carbs. WHO advises keeping fat to 30% of calories or less.'] },
] as const

export function NumberSources() {
  return (
    <details className="number-sources">
      <summary>{tr('من وين جايين هالأرقام؟', 'Where these numbers come from')}</summary>
      <ul>{sources.map((source) => (
        <li key={source.url}>
          <b>{tr(source.title[0], source.title[1])}</b>
          <p>{tr(source.text[0], source.text[1])}</p>
          <a href={source.url} target="_blank" rel="noreferrer"><bdi>{source.name}</bdi></a>
        </li>
      ))}</ul>
    </details>
  )
}
