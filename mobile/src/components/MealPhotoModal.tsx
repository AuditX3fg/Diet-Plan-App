import { useEffect, useRef } from 'react'
import { AccessibilityInfo, Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { mealImages } from '../mealImages'
import type { Recipe } from '../recipes'
import type { AppTheme } from '../theme'

/** Shows a meal photo with a slow zoom, and its recipe when there is one. It stays still when the phone is set to reduce motion. */
export function MealPhotoModal({ title, imageKey, recipe, arabic, closeLabel, theme, onClose }: { title: string; imageKey: string; recipe?: Recipe; arabic: boolean; closeLabel: string; theme: AppTheme; onClose: () => void }) {
  const zoom = useRef(new Animated.Value(1.05)).current
  const { width, height } = useWindowDimensions()
  const side = Math.max(120, Math.min(420, width - 60, height - 200))
  const text = (value: { ar: string; en: string }) => arabic ? value.ar : value.en
  const align = { textAlign: arabic ? 'right' : 'left', writingDirection: arabic ? 'rtl' : 'ltr' } as const
  const row = { flexDirection: arabic ? 'row-reverse' : 'row' } as const

  useEffect(() => {
    let active = true
    const step = (toValue: number) => Animated.timing(zoom, { toValue, duration: 9000, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
    const loop = Animated.loop(Animated.sequence([step(1.28), step(1.05)]))
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => { if (active && !reduced) loop.start() })
    return () => { active = false; loop.stop() }
  }, [zoom])

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.scrim}>
        <View style={[styles.body, { width: side + 28, backgroundColor: theme.surface }]}>
          <View style={styles.head}>
            <Text numberOfLines={2} style={[styles.title, { color: theme.text }]}>{title}</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={closeLabel} style={[styles.close, { backgroundColor: theme.surfaceAlt }]}><Text style={[styles.closeText, { color: theme.text }]}>×</Text></Pressable>
          </View>
          <ScrollView style={{ maxHeight: height - 150 }}>
            <View style={[styles.frame, { width: side, height: side }]}>
              <Animated.Image source={mealImages[imageKey]} accessibilityLabel={title} resizeMode="cover" style={{ width: side, height: side, transform: [{ scale: zoom }] }} />
            </View>
            {recipe ? <View style={styles.recipe}>
              <Text style={[styles.meta, align, { color: theme.muted }]}>{arabic ? `حصة كاملة · ${recipe.yields.ar} · ${recipe.minutes.toLocaleString('ar-EG')} دقيقة` : `Full portion · ${recipe.yields.en} · ${recipe.minutes} minutes`}</Text>
              <Text accessibilityRole="header" style={[styles.heading, align, { color: theme.text }]}>{arabic ? 'المكوّنات' : 'Ingredients'}</Text>
              {recipe.ingredients.map((item) => <Text key={item.name.en} style={[styles.line, align, { color: theme.text }]}><Text style={styles.strong}>{text(item.amount)}</Text> {text(item.name)}</Text>)}
              <Text accessibilityRole="header" style={[styles.heading, align, { color: theme.text }]}>{arabic ? 'طريقة التحضير' : 'Method'}</Text>
              {recipe.steps.map((step, index) => <View key={step.en} style={[styles.step, row]}><Text style={[styles.line, styles.strong, { color: theme.primary }]}>{arabic ? (index + 1).toLocaleString('ar-EG') : index + 1}</Text><Text style={[styles.line, styles.stepText, align, { color: theme.text }]}>{text(step)}</Text></View>)}
              <Text style={[styles.meta, align, { color: theme.muted }]}>{arabic ? 'الكميات تقديرية لتطابق سعرات الحصة.' : 'Amounts are estimates that match the calories of the portion.'}</Text>
            </View> : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  scrim: { flex: 1, padding: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(8,18,14,0.78)' },
  body: { padding: 14, borderRadius: 20 },
  head: { marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1, fontSize: 17, fontWeight: '800' },
  close: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 24, lineHeight: 28 },
  frame: { overflow: 'hidden', borderRadius: 12 },
  recipe: { paddingTop: 14, gap: 8 },
  meta: { fontSize: 13, lineHeight: 20 },
  heading: { marginTop: 6, fontSize: 16, fontWeight: '800' },
  line: { fontSize: 14, lineHeight: 22 },
  strong: { fontWeight: '800' },
  step: { gap: 10 },
  stepText: { flex: 1 },
})
