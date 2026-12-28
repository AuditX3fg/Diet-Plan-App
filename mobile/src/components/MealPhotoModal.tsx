import { useEffect, useRef } from 'react'
import { AccessibilityInfo, Animated, Easing, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { mealImages } from '../mealImages'
import type { AppTheme } from '../theme'

/** Shows a meal photo with a slow zoom. It stays still when the phone is set to reduce motion. */
export function MealPhotoModal({ title, imageKey, closeLabel, theme, onClose }: { title: string; imageKey: string; closeLabel: string; theme: AppTheme; onClose: () => void }) {
  const zoom = useRef(new Animated.Value(1.05)).current
  const { width, height } = useWindowDimensions()
  const side = Math.max(120, Math.min(420, width - 60, height - 200))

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
          <View style={[styles.frame, { width: side, height: side }]}>
            <Animated.Image source={mealImages[imageKey]} accessibilityLabel={title} resizeMode="cover" style={{ width: side, height: side, transform: [{ scale: zoom }] }} />
          </View>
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
})
