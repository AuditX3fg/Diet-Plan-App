/** One icon family for the whole app (Phosphor). Pages use these names, so the family is chosen in one place. */
import type { ComponentType } from 'react'
import {
  ArrowClockwise, ArrowCounterClockwise, ArrowsLeftRight, At, Avocado, Barbell, Barcode as BarcodeGlyph, Bell as BellGlyph,
  BowlFood, Calculator as CalculatorGlyph, CalendarCheck, CalendarDots, Camera as CameraGlyph, CaretDown, CaretLeft, ChartLineUp, ChatText,
  Check as CheckGlyph, CheckCircle, CheckSquareOffset, ChefHat as ChefHatGlyph, Circle as CircleGlyph, CircleNotch, Clock, Cloud as CloudGlyph,
  Copy as CopyGlyph, DeviceMobile, DotsNine, DownloadSimple, Drop, Envelope, Eye as EyeGlyph, EyeSlash, FileArrowUp, FileText as FileTextGlyph,
  Fire, Fish, Flashlight as FlashlightGlyph, FloppyDisk, Grains, Heartbeat, House as HouseGlyph, Image as ImageGlyph, Info as InfoGlyph, Key,
  LockKey, MagnifyingGlass, MagnifyingGlassPlus, Minus as MinusGlyph, Moon as MoonGlyph, Monitor, OrangeSlice, Package, PaperPlaneTilt, Pause as PauseGlyph,
  PersonSimpleBike, PersonSimpleRun, PersonSimpleSwim, PersonSimpleTaiChi, PersonSimpleWalk, Cube as CubeGlyph, Play as PlayGlyph, PlayCircle as PlayCircleGlyph, Plus as PlusGlyph,
  Plant, Printer as PrinterGlyph, Pulse, Scales, ShareNetwork, ShieldCheck as ShieldCheckGlyph, ShoppingBagOpen, Shuffle, SignIn, SignOut,
  SlidersHorizontal as SlidersGlyph, SoccerBall, Sparkle, Sun as SunGlyph, Target as TargetGlyph, Timer as TimerGlyph, Translate, Trash,
  TrendDown, TrendUp, UploadSimple, User, UserCheck, UserCircle, UserPlus as UserPlusGlyph, Users, VideoCamera, VideoCameraSlash, X as XGlyph,
  type IconProps as PhosphorProps,
} from '@phosphor-icons/react'

export interface IconProps { size?: number; className?: string; solid?: boolean; strokeWidth?: number }

/** Google's own symbols, on Android only. */
let material: Record<string, [line: string, fill: string]> | null = null
export function drawWithMaterialSymbols(symbols: typeof material) { material = symbols }

/** Small icons get the heavier drawing so they hold up beside text; `solid` marks the current place. */
function icon(Glyph: ComponentType<PhosphorProps>, forward = false) {
  const name = (Glyph.displayName ?? '').replace(/Icon$/, '')
  return function Icon({ size = 20, className = '', solid }: IconProps) {
    const symbol = material?.[name]
    if (symbol) return <svg viewBox="0 -960 960 960" width={size} height={size} fill="currentColor" className={forward ? `icon-forward ${className}` : className} aria-hidden><path d={solid && symbol[1] ? symbol[1] : symbol[0]} /></svg>
    return <Glyph size={size} weight={solid ? 'fill' : size <= 17 ? 'bold' : 'regular'} className={forward ? `icon-forward ${className}` : className} aria-hidden />
  }
}

export const Activity = icon(Pulse)
export const Apple = icon(OrangeSlice)
export const ArrowLeft = icon(CaretLeft, true)
export const ChevronLeft = icon(CaretLeft, true)
export const ArrowRightLeft = icon(ArrowsLeftRight)
export const AtSign = icon(At)
export const Barcode = icon(BarcodeGlyph)
export const Bell = icon(BellGlyph)
export const Calculator = icon(CalculatorGlyph)
export const CalendarCheck2 = icon(CalendarCheck)
export const CalendarRange = icon(CalendarDots)
export const Camera = icon(CameraGlyph)
export const Check = icon(CheckGlyph)
export const CheckCircle2 = icon(CheckCircle)
export const ChefHat = icon(ChefHatGlyph)
export const ChevronDown = icon(CaretDown)
export const Circle = icon(CircleGlyph)
export const CircleUserRound = icon(UserCircle)
export const ClipboardList = icon(BowlFood)
export const Clock3 = icon(Clock)
export const Cloud = icon(CloudGlyph)
export const Copy = icon(CopyGlyph)
export const Dice5 = icon(Shuffle)
export const Download = icon(DownloadSimple)
export const Droplets = icon(Drop)
export const Dumbbell = icon(Barbell)
export const Eye = icon(EyeGlyph)
export const EyeOff = icon(EyeSlash)
export const FileText = icon(FileTextGlyph)
export const FileUp = icon(FileArrowUp)
export const Flame = icon(Fire)
export const Flashlight = icon(FlashlightGlyph)
export const HeartPulse = icon(Heartbeat)
export const House = icon(HouseGlyph)
export const Image = icon(ImageGlyph)
export const Info = icon(InfoGlyph)
export const KeyRound = icon(Key)
export const Languages = icon(Translate)
export const LayoutGrid = icon(DotsNine)
export const Leaf = icon(Plant)
export const ListChecks = icon(CheckSquareOffset)
export const LoaderCircle = icon(CircleNotch)
export const LockKeyhole = icon(LockKey)
export const LogIn = icon(SignIn)
export const LogOut = icon(SignOut)
export const Mail = icon(Envelope)
export const MessageSquareText = icon(ChatText)
export const Minus = icon(MinusGlyph)
export const MonitorCog = icon(Monitor)
export const Moon = icon(MoonGlyph)
export const PackageSearch = icon(Package)
export const Pause = icon(PauseGlyph)
export const Play = icon(PlayGlyph)
export const Cube = icon(CubeGlyph)
export const PlayCircle = icon(PlayCircleGlyph)
export const Plus = icon(PlusGlyph)
export const Printer = icon(PrinterGlyph)
export const ProgressIcon = icon(ChartLineUp)
export const RefreshCw = icon(ArrowClockwise)
export const RotateCcw = icon(ArrowCounterClockwise)
export const Save = icon(FloppyDisk)
export const Scale = icon(Scales)
export const ScanLine = icon(BarcodeGlyph)
export const Search = icon(MagnifyingGlass)
export const Send = icon(PaperPlaneTilt)
export const Settings2 = icon(SlidersGlyph)
export const Share2 = icon(ShareNetwork)
export const ShieldCheck = icon(ShieldCheckGlyph)
export const ShoppingBasket = icon(ShoppingBagOpen)
export const SlidersHorizontal = icon(SlidersGlyph)
export const Smartphone = icon(DeviceMobile)
export const Sparkles = icon(Sparkle)
export const Sun = icon(SunGlyph)
export const Target = icon(TargetGlyph)
export const Timer = icon(TimerGlyph)
export const Trash2 = icon(Trash)
export const TrendingDown = icon(TrendDown)
export const TrendingUp = icon(TrendUp)
export const Upload = icon(UploadSimple)
export const UserPlus = icon(UserPlusGlyph)
export const UserRound = icon(User)
export const UserRoundCheck = icon(UserCheck)
export const UsersRound = icon(Users)
export const Video = icon(VideoCamera)
export const VideoOff = icon(VideoCameraSlash)
export const X = icon(XGlyph)
export const ZoomIn = icon(MagnifyingGlassPlus)
export const ProteinIcon = icon(Fish)
export const CarbsIcon = icon(Grains)
export const FatIcon = icon(Avocado)

const sports: Record<string, ComponentType<IconProps>> = {
  gym: Dumbbell, home: House, run: icon(PersonSimpleRun), bike: icon(PersonSimpleBike), swim: icon(PersonSimpleSwim),
  walk: icon(PersonSimpleWalk), yoga: icon(PersonSimpleTaiChi), football: icon(SoccerBall), rest: icon(Plant),
}
export function SportIcon({ id, ...props }: IconProps & { id: string }) {
  const Glyph = sports[id] ?? Dumbbell
  return <Glyph {...props} />
}

/** Each fruit cut in half: its skin, its flesh, and a stone where it has one. */
export const fruitPhoto = (id: string) => `${import.meta.env.BASE_URL}fruits/${id}.webp`
