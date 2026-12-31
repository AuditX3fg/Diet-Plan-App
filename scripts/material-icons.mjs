// Writes src/materialIcons.ts: Google's Material Symbols (Rounded) for the Android app, by the Phosphor name used in src/icons.tsx.
import { readFileSync, writeFileSync } from 'node:fs'
const names = {
  ArrowClockwise: 'refresh', ArrowCounterClockwise: 'undo', ArrowsLeftRight: 'swap_horiz', At: 'alternate_email', Avocado: 'water_drop', Barbell: 'exercise', Barcode: 'barcode_scanner', Bell: 'notifications',
  BowlFood: 'restaurant', Calculator: 'calculate', CalendarCheck: 'event_available', CalendarDots: 'calendar_month', Camera: 'photo_camera', CaretDown: 'keyboard_arrow_down', CaretLeft: 'chevron_left', ChartLineUp: 'monitoring', ChatText: 'chat',
  Check: 'check', CheckCircle: 'check_circle', CheckSquareOffset: 'checklist', ChefHat: 'skillet', Circle: 'radio_button_unchecked', CircleNotch: 'progress_activity', Clock: 'schedule', Cloud: 'cloud',
  Copy: 'content_copy', DeviceMobile: 'mobile', DotsNine: 'apps', DownloadSimple: 'download', Drop: 'water_drop', Envelope: 'mail', Eye: 'visibility', EyeSlash: 'visibility_off', FileArrowUp: 'upload_file', FileText: 'description',
  Fire: 'local_fire_department', Fish: 'set_meal', Flashlight: 'flashlight_on', FloppyDisk: 'save', Grains: 'grain', Heartbeat: 'ecg_heart', House: 'home', Image: 'image', Info: 'info', Key: 'key',
  LockKey: 'lock', MagnifyingGlass: 'search', MagnifyingGlassPlus: 'zoom_in', Minus: 'remove', Moon: 'dark_mode', Monitor: 'settings_brightness', OrangeSlice: 'nutrition', Package: 'package_2', PaperPlaneTilt: 'send', Pause: 'pause',
  PersonSimpleBike: 'directions_bike', PersonSimpleRun: 'directions_run', PersonSimpleSwim: 'pool', PersonSimpleTaiChi: 'self_improvement', PersonSimpleWalk: 'directions_walk', Cube: 'deployed_code', Play: 'play_arrow', PlayCircle: 'play_circle', Plus: 'add',
  Plant: 'psychiatry', Printer: 'print', Pulse: 'vital_signs', Scales: 'monitor_weight', ShareNetwork: 'share', ShieldCheck: 'verified_user', ShoppingBagOpen: 'shopping_basket', Shuffle: 'shuffle', SignIn: 'login', SignOut: 'logout',
  SlidersHorizontal: 'settings', SoccerBall: 'sports_soccer', Sparkle: 'award_star', Sun: 'light_mode', Target: 'target', Timer: 'timer', Translate: 'translate', Trash: 'delete',
  TrendDown: 'trending_down', TrendUp: 'trending_up', UploadSimple: 'upload', User: 'person', UserCheck: 'person_check', UserCircle: 'account_circle', UserPlus: 'person_add', Users: 'group', VideoCamera: 'videocam', VideoCameraSlash: 'videocam_off', X: 'close',
}
const path = (file) => [...readFileSync(new URL(`../node_modules/@material-symbols/svg-400/rounded/${file}.svg`, import.meta.url), 'utf8').matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join('')
const rows = Object.entries(names).map(([glyph, name]) => { try { const line = path(name), fill = path(`${name}-fill`); return `  ${glyph}: [${JSON.stringify(line)}, ${JSON.stringify(fill === line ? '' : fill)}],` } catch { console.error('missing', name); return '' } })
writeFileSync(new URL('../src/materialIcons.ts', import.meta.url), `// Material Symbols by Google, Apache License 2.0. Written by scripts/material-icons.mjs.\nexport const materialIcons: Record<string, [line: string, fill: string]> = {\n${rows.filter(Boolean).join('\n')}\n}\n`)
