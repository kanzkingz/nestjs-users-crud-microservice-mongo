import { Injectable } from '@nestjs/common'
import { MENUS, MenuItem } from './menu.constants'

@Injectable()
export class MenuService {
  getMenusByRoles(roles: string[] = [], menus: MenuItem[] = MENUS): MenuItem[] {
    return menus.reduce<MenuItem[]>((result, item) => {
      const allowed = !item.roles?.length || item.roles.some((r) => roles.includes(r))
      if (!allowed) return result
      const { roles: _roles, children, ...menu } = item
      if (children?.length) {
        const visibleChildren = this.getMenusByRoles(roles, children)
        // drop a group whose children are all hidden
        if (!visibleChildren.length) return result
        result.push({ ...menu, children: visibleChildren })
      } else {
        result.push(menu)
      }
      return result
    }, [])
  }
}
