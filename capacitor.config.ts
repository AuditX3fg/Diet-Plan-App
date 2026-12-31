/// <reference types="@capacitor/local-notifications" />
import type { CapacitorConfig } from '@capacitor/cli'

// The iPhone and Android apps. They hold a full copy of the website, so they open without the internet.
// Rebuild the site and copy it into both apps with: npm run app
const config: CapacitorConfig = {
  appId: 'com.auditx3fg.tawazon',
  appName: 'Tawazon',
  webDir: 'dist-app',
  backgroundColor: '#f3f4f6',
  // Only while testing: shows the pages from a server on this Mac. Never set for a store build.
  ...(process.env.APP_DEV_URL ? { server: { url: process.env.APP_DEV_URL, cleartext: true } } : {}),
  plugins: {
    LocalNotifications: { smallIcon: 'ic_stat_tawazon', iconColor: '#14171c', presentationOptions: ['banner', 'list', 'sound'] },
    SystemBars: { insetsHandling: 'native', initialViewportFitValueHint: 'cover' },
  },
}

export default config
