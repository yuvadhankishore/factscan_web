import {
  BarChart3,
  Bookmark,
  Bot,
  FileUp,
  History,
  LayoutDashboard,
  Link2,
  Palette,
  Radar,
  Settings,
  ShieldCheck,
  UserCircle,
  type LucideIcon,
} from 'lucide-react'
import type { UserRole } from '@/types'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  requiresAuth?: boolean
  allowedRoles: readonly UserRole[]
}

export interface NavGroup {
  title: string
  items: NavItem[]
}

const ALL_ROLES: readonly UserRole[] = ['guest', 'authenticated']
const AUTHENTICATED_ONLY: readonly UserRole[] = ['authenticated']

export function isNavItemAccessible(item: NavItem, role: UserRole): boolean {
  return item.allowedRoles.includes(role)
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Verify',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, allowedRoles: ALL_ROLES },
      { to: '/verify/url', label: 'URL Forensics', icon: Link2, allowedRoles: ALL_ROLES },
      { to: '/verify/upload', label: 'Upload & OCR', icon: FileUp, allowedRoles: ALL_ROLES },
      { to: '/copilot', label: 'AI CoPilot', icon: Bot, allowedRoles: ALL_ROLES },
    ],
  },
  {
    title: 'Intelligence',
    items: [
      { to: '/hoax-radar', label: 'Hoax Radar', icon: Radar, allowedRoles: ALL_ROLES },
      { to: '/sources', label: 'Trusted Sources', icon: ShieldCheck, allowedRoles: ALL_ROLES },
    ],
  },
  {
    title: 'Workspace',
    items: [
      {
        to: '/history',
        label: 'History',
        icon: History,
        requiresAuth: true,
        allowedRoles: AUTHENTICATED_ONLY,
      },
      {
        to: '/saved',
        label: 'Saved Articles',
        icon: Bookmark,
        requiresAuth: true,
        allowedRoles: AUTHENTICATED_ONLY,
      },
      {
        to: '/insights',
        label: 'Personal Insights',
        icon: BarChart3,
        requiresAuth: true,
        allowedRoles: AUTHENTICATED_ONLY,
      },
    ],
  },
  {
    title: 'Account & System',
    items: [
      {
        to: '/profile',
        label: 'Profile & Security',
        icon: UserCircle,
        requiresAuth: true,
        allowedRoles: AUTHENTICATED_ONLY,
      },
      {
        to: '/settings',
        label: 'Settings',
        icon: Settings,
        requiresAuth: true,
        allowedRoles: AUTHENTICATED_ONLY,
      },
      { to: '/design-system', label: 'Design System', icon: Palette, allowedRoles: ALL_ROLES },
    ],
  },
]

export const MOBILE_BOTTOM_TABS: NavItem[] = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard, allowedRoles: ALL_ROLES },
  {
    to: '/history',
    label: 'History',
    icon: History,
    requiresAuth: true,
    allowedRoles: AUTHENTICATED_ONLY,
  },
  { to: '/copilot', label: 'AI', icon: Bot, allowedRoles: ALL_ROLES },
  {
    to: '/saved',
    label: 'Saved',
    icon: Bookmark,
    requiresAuth: true,
    allowedRoles: AUTHENTICATED_ONLY,
  },
  {
    to: '/profile',
    label: 'Profile',
    icon: UserCircle,
    requiresAuth: true,
    allowedRoles: AUTHENTICATED_ONLY,
  },
]
