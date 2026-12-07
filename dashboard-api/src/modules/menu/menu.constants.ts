import { ROLE_ADMIN, ROLE_SUPER_ADMIN } from '../../constants'

export interface MenuItem {
  key: string
  label: string
  path?: string
  icon?: string
  /** Who can see this item. Empty or missing = every dashboard user. */
  roles?: string[]
  children?: MenuItem[]
}

/**
 * The full dashboard menu. GET /menus returns only the items
 * the signed-in user's roles allow, keeping this order.
 */
export const MENUS: MenuItem[] = [
  { key: 'dashboard', label: 'Dashboard', path: '/', icon: 'home' },
  {
    key: 'member',
    label: 'Member',
    icon: 'users',
    roles: [ROLE_ADMIN, ROLE_SUPER_ADMIN],
    children: [
      { key: 'member.users', label: 'Users', path: '/users', icon: 'user' },
      {
        key: 'member.admins',
        label: 'Admins',
        path: '/admins',
        icon: 'shield',
        roles: [ROLE_SUPER_ADMIN],
      },
    ],
  },
  { key: 'profile', label: 'My profile', path: '/profile', icon: 'settings' },
]
