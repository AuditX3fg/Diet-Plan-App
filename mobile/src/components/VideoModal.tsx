import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { useVideoPlayer, VideoView } from 'expo-video'
import type { AppTheme } from '../theme'

export function VideoModal({ title, uri, closeLabel, theme, onClose }: { title: string; uri: string; closeLabel: string; theme: AppTheme; onClose: () => void }) {
  const player = useVideoPlayer(uri, (instance) => {
    instance.loop = true
    instance.muted = true
    instance.play()
  })
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.scrim}>
        <View style={[styles.body, { backgroundColor: theme.surface }]}>
          <View style={styles.head}>
            <Text numberOfLines={2} style={[styles.title, { color: theme.text }]}>{title}</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={closeLabel} style={[styles.close, { backgroundColor: theme.surfaceAlt }]}><Text style={[styles.closeText, { color: theme.text }]}>×</Text></Pressable>
          </View>
          <VideoView player={player} style={styles.video} nativeControls contentFit="contain" fullscreenOptions={{ enable: true }} />
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  scrim: { flex: 1, padding: 16, justifyContent: 'center', backgroundColor: 'rgba(8,18,14,0.78)' },
  body: { width: '100%', maxWidth: 720, alignSelf: 'center', padding: 14, borderRadius: 20 },
  head: { marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1, fontSize: 17, fontWeight: '800' },
  close: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 24, lineHeight: 28 },
  video: { width: '100%', aspectRatio: 16 / 9, borderRadius: 12, backgroundColor: '#0d1512' },
})
