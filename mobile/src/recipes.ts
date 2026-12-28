export interface RecipeText {
  ar: string
  en: string
}

export interface Recipe {
  minutes: number
  yields: RecipeText
  ingredients: { amount: RecipeText; name: RecipeText }[]
  steps: RecipeText[]
}

/**
 * Ingredients and method for one full portion, keyed by meal id.
 * Amounts are estimates chosen to add up to the calories and macros shown on the meal card.
 */
const recipes: Record<string, Recipe> = {
  // About 350 kcal, 27 g protein, 33 g carbs, 12 g fat.
  'cottage-pancake': {
    minutes: 15,
    yields: { ar: '٤ حبات صغيرة', en: '4 small pancakes' },
    ingredients: [
      { amount: { ar: '١٥٠غ', en: '150 g' }, name: { ar: 'قريشة قليلة الدسم (٢٪)', en: 'low-fat cottage cheese (2%)' } },
      { amount: { ar: '١', en: '1' }, name: { ar: 'بيضة كبيرة', en: 'large egg' } },
      { amount: { ar: '٣٠غ', en: '30 g' }, name: { ar: 'شوفان (حوالي ٤ ملاعق كبيرة)', en: 'rolled oats (about 4 tablespoons)' } },
      { amount: { ar: 'نصف ملعقة صغيرة', en: '½ teaspoon' }, name: { ar: 'بيكنغ باودر', en: 'baking powder' } },
      { amount: { ar: 'رشة', en: 'A pinch' }, name: { ar: 'قرفة أو فانيلا (حسب الرغبة)', en: 'cinnamon or vanilla (optional)' } },
      { amount: { ar: 'نصف ملعقة صغيرة', en: '½ teaspoon' }, name: { ar: 'زيت لمسح المقلاة', en: 'oil to wipe the pan' } },
      { amount: { ar: '٥٠غ', en: '50 g' }, name: { ar: 'توت أو فريز للتقديم', en: 'berries, to serve' } },
    ],
    steps: [
      { ar: 'صفِّ القريشة من الماء الزائد إذا كانت سائلة.', en: 'Drain the cottage cheese if it is watery.' },
      { ar: 'اخلط القريشة والبيضة والشوفان والبيكنغ باودر والقرفة في الخلاط حتى ينعم الخليط.', en: 'Blend the cottage cheese, egg, oats, baking powder and cinnamon until smooth.' },
      { ar: 'اترك الخليط ٥ دقائق ليتماسك.', en: 'Rest the batter for 5 minutes so it thickens.' },
      { ar: 'سخّن مقلاة غير لاصقة على نار متوسطة إلى هادئة وامسحها بالزيت.', en: 'Heat a non-stick pan on medium-low and wipe it with the oil.' },
      { ar: 'اسكب ٤ حبات صغيرة واتركها ٢ إلى ٣ دقائق حتى تظهر الفقاعات وتتماسك الأطراف.', en: 'Pour 4 small pancakes and cook for 2 to 3 minutes, until bubbles show and the edges set.' },
      { ar: 'اقلبها برفق واطبخها دقيقتين حتى تنضج من الداخل، ثم قدّمها مع التوت.', en: 'Flip gently, cook for 2 more minutes until done in the middle, and serve with the berries.' },
    ],
  },
}

export function mealRecipe(option: { id: string; isImported?: boolean }): Recipe | undefined {
  return option.isImported ? undefined : recipes[option.id]
}
