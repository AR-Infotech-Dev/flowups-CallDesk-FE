import { useEffect, useMemo, useState } from 'react'
import { NavLink } from 'react-router-dom'
import DynamicIcon from './ui/DynamicIcon'
import {
  Accessibility,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  ContactRound,
  FileText,
  Folder,
  Gauge,
  LayoutGrid,
  Mail,
  Map,
  MenuSquare,
  NotepadText,
  Package,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Workflow,
  X
} from 'lucide-react'
import { useAuth } from '@auth/components/AuthProvider'
import { APP_NAME } from '@api/config'
import {
  getStoredMenuList,
  getStoredPermissions
} from '@auth/utils/authStorage'
import {
  buildAllowedMenuTree,
  getMenuId,
  getMenuLabel,
  getMenuLink,
  normalizePath
} from '@auth/utils/permissions'

const iconMap = {
  Accessibility,
  BriefcaseBusiness,
  Building2,
  ContactRound,
  FileText,
  Gauge,
  LayoutGrid,
  Mail,
  Map,
  MenuSquare,
  NotepadText,
  Package,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
  Workflow
}

const getIcon = iconName => iconMap[iconName] || Folder

const buildSidebar = (menus = [], permissions = {}, user = {}) => {
  const convert = rows =>
    rows
      .map(menu => ({
        id: getMenuId(menu),
        title: getMenuLabel(menu),
        iconName: menu.icon_name || menu.iconName,
        path: normalizePath(getMenuLink(menu)),
        icon: getIcon(menu.icon_name || menu.iconName),
        items: convert(menu.subMenu || [])
      }))
      .filter(menu => menu.path || menu.items.length)
  return convert(buildAllowedMenuTree(menus, permissions, user))
}

function NavigationMenu ({
  group,
  collapsedGroups,
  setCollapsedGroups,
  onSelectModule,
  depth = 0
}) {
  const Icon = group.icon
  console.log('group : ', group)
  const collapsed = Boolean(collapsedGroups[group.id])
  const indentation = { paddingLeft: 12 + Math.min(depth, 5) * 12 }
  if (group.items.length)
    return (
      <div className='sidebar-group'>
        <button
          type='button'
          className='sidebar-group-title sidebar-group-toggle'
          style={indentation}
          aria-expanded={!collapsed}
          onClick={() =>
            setCollapsedGroups(current => ({
              ...current,
              [group.id]: !current[group.id]
            }))
          }
        >
          <span className='flex min-w-0 items-center gap-2'>
            <DynamicIcon name={group.iconName} size={16} />
            <span className='truncate' title={group.title}>
              {group.title}
            </span>
          </span>
          <ChevronDown size={14} className={collapsed ? 'is-collapsed' : ''} />
        </button>
        {!collapsed && (
          <div className='sidebar-group-items'>
            {group.items.map(child => (
              <NavigationMenu
                key={child.id}
                group={child}
                collapsedGroups={collapsedGroups}
                setCollapsedGroups={setCollapsedGroups}
                onSelectModule={onSelectModule}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    )
  if (!group.path) return null
  return (
    <NavLink
      to={group.path}
      className='no-underline'
      onClick={() => onSelectModule?.(group.path)}
    >
      {({ isActive }) => (
        <span
          className={`sidebar-item w-full ${isActive ? 'active' : ''}`}
          style={indentation}
        >
          <span className='sidebar-icon'>
            <Icon size={16} />
          </span>
          <span className='truncate' title={group.title}>
            {group.title}
          </span>
        </span>
      )}
    </NavLink>
  )
}

function Sidebar ({ onSelectModule, isMobileOpen = false, onClose }) {
  const { authSession } = useAuth()
  const [menus, setMenus] = useState(() => getStoredMenuList())
  const [loading, setLoading] = useState(() => !getStoredMenuList().length)
  const [collapsedGroups, setCollapsedGroups] = useState({})
  const permissions = useMemo(() => getStoredPermissions(), [authSession])
  const sidebarGroups = useMemo(
    () => buildSidebar(menus, permissions, authSession?.user),
    [menus, permissions, authSession?.user]
  )

  useEffect(() => {
    const syncMenus = event => {
      const nextMenus = event?.detail || getStoredMenuList()
      setMenus(nextMenus)
      setLoading(false)
    }

    const storedMenus = getStoredMenuList()
    if (storedMenus.length) {
      setMenus(storedMenus)
      setLoading(false)
    }

    window.addEventListener('crm:menus-updated', syncMenus)
    return () => window.removeEventListener('crm:menus-updated', syncMenus)
  }, [])

  useEffect(() => {
    const nextCollapsed = {}
    sidebarGroups.forEach(group => {
      nextCollapsed[group.id] = false
    })
    setCollapsedGroups(nextCollapsed)
  }, [sidebarGroups.length])

  return (
    <>
      <button
        type='button'
        className={`sidebar-backdrop ${isMobileOpen ? 'is-visible' : ''}`}
        onClick={onClose}
        aria-label='Close navigation menu'
        tabIndex={isMobileOpen ? 0 : -1}
      />
      <aside className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
        <div className='sidebar-brand' title={APP_NAME}>
          <img src='/logo.png' alt={APP_NAME} className='sidebar-logo' />
          <span className='sidebar-brand-fallback'>{APP_NAME}</span>
          <button
            type='button'
            className='sidebar-mobile-close'
            onClick={onClose}
            aria-label='Close navigation menu'
          >
            <X size={18} />
          </button>
        </div>

        <div className='sidebar-sections'>
          <section className='sidebar-group'>
            <div className='sidebar-group-title px-2'>Main Menu</div>

            <div className='sidebar-group-items'>
              {loading && (
                <div className='p-3 text-xs text-slate-500'>
                  Loading menu...
                </div>
              )}
              {!loading && sidebarGroups.length === 0 && (
                <div className='p-3 text-xs text-slate-500'>No menu access</div>
              )}
              {!loading &&
                sidebarGroups.map(group => (
                  <NavigationMenu
                    key={group.id}
                    group={group}
                    collapsedGroups={collapsedGroups}
                    setCollapsedGroups={setCollapsedGroups}
                    onSelectModule={onSelectModule}
                  />
                ))}
            </div>
          </section>
        </div>

        {/* <div className="sync-card">
        <div className="sync-ring" />
        <div>
          <div className="sync-title">CRM Connected</div>
          <div className="sync-subtitle">Permission menu loaded</div>
        </div>
      </div> */}
      </aside>
    </>
  )
}

export default Sidebar
