import {
  ArrowRight,
  BadgeCheck,
  BadgeInfo,
  BarChart3,
  Bell,
  Baby,
  BookOpenText,
  CalendarDays,
  Camera,
  ChevronLeft,
  ChevronRight,
  CircleCheckBig,
  CirclePlus,
  ClipboardList,
  CreditCard,
  Dumbbell,
  Filter,
  Heart,
  Home,
  Info,
  LayoutGrid,
  LocateFixed,
  Mail,
  MapPin,
  MapPinned,
  Minus,
  Music2,
  NotebookText,
  Palette,
  Plus,
  QrCode,
  Rocket,
  Search,
  Share2,
  Shield,
  Sparkles,
  Ticket,
  TriangleAlert,
  UtensilsCrossed,
  UsersRound,
  UserRound,
  Wallet,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-static'
import type { LucideIconName } from '@/types/icon'

const iconSvgMap = {
  ArrowRight,
  BadgeCheck,
  BadgeInfo,
  BarChart3,
  Bell,
  Baby,
  BookOpenText,
  CalendarDays,
  Camera,
  ChevronLeft,
  ChevronRight,
  CircleCheckBig,
  CirclePlus,
  ClipboardList,
  CreditCard,
  Dumbbell,
  Filter,
  Heart,
  Home,
  Info,
  LayoutGrid,
  LocateFixed,
  Mail,
  MapPin,
  MapPinned,
  Minus,
  Music2,
  NotebookText,
  Palette,
  Plus,
  QrCode,
  Rocket,
  Search,
  Share2,
  Shield,
  Sparkles,
  Ticket,
  TriangleAlert,
  UtensilsCrossed,
  UsersRound,
  UserRound,
  Wallet,
  X,
  ZoomIn,
  ZoomOut,
} satisfies Record<LucideIconName, string>

const svgDataUriCache = new Map<string, string>()

function compactSvg(svg: string) {
  return svg
    .replace(/\r?\n/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\sclass="[^"]*"/, '')
    .trim()
}

export function getLucideSvg(iconName: LucideIconName, color: string, strokeWidth = 2) {
  const cacheKey = `${iconName}|${color}|${strokeWidth}`
  const cached = svgDataUriCache.get(cacheKey)

  if (cached) {
    return cached
  }

  const svg = compactSvg(iconSvgMap[iconName])
    .replace(/currentColor/g, color)
    .replace(/stroke-width="[^"]*"/g, `stroke-width="${strokeWidth}"`)

  const dataUri = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
  svgDataUriCache.set(cacheKey, dataUri)
  return dataUri
}

export function isLucideIconName(value: string): value is LucideIconName {
  return value in iconSvgMap
}
