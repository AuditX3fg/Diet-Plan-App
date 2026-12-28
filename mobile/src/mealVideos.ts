/** Videos play inside the app, so only direct video files are accepted, never links to another site's page. */
export function playableVideoUrl(value: unknown) {
  const candidate = String(value ?? '').trim()
  try {
    const parsed = new URL(candidate)
    return parsed.protocol === 'https:' && /\.(mp4|m4v|mov|webm)$/i.test(parsed.pathname) ? parsed.toString() : undefined
  } catch {
    return undefined
  }
}
