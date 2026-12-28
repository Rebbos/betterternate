import {
  BadgeCheck,
  Briefcase,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Landmark,
  Recycle,
  ScrollText,
  ShieldAlert,
  Wheat,
  type LucideIcon,
} from 'lucide-react'
import type { SERVICE_CATEGORIES } from './categories'

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number]

export const CATEGORY_ICONS: Record<ServiceCategory, LucideIcon> = {
  business: Briefcase,
  'civil-registry': ScrollText,
  health: HeartPulse,
  'social-welfare': HandHeart,
  'taxes-payments': Landmark,
  permits: BadgeCheck,
  'agriculture-fisheries': Wheat,
  education: GraduationCap,
  'waste-management': Recycle,
  'disaster-preparedness': ShieldAlert,
}
