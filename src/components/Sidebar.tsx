import { cn } from '@/lib/utils'
import { useAppStore, useAuth } from '@/store'
import { UserRole } from '../../shared/types'
import { Link, useLocation } from 'react-router-dom'
import {
  Home,
  FileText,
  BarChart3,
  Settings,
  Bell,
  Menu,
  ChevronRight,
  TrendingUp,
  Users,
  Map,
  Award,
  RefreshCw,
  Receipt,
  Calendar,
  MessageSquare,
  Building2,
  ClipboardCheck,
  ArrowRightLeft,
  Store,
} from 'lucide-react'
import { LucideIcon } from 'lucide-react'

interface MenuItem {
  path: string
  label: string
  icon: LucideIcon
}

const menuConfig: Record<UserRole, MenuItem[]> = {
  enterprise: [
    { path: '/enterprise/dashboard', label: '首页', icon: Home },
    { path: '/enterprise/emission', label: '碳排放填报', icon: FileText },
    { path: '/enterprise/quota', label: '配额管理', icon: Award },
    { path: '/enterprise/report', label: '资产报告', icon: BarChart3 },
    { path: '/enterprise/trade', label: '交易委托', icon: ArrowRightLeft },
    { path: '/market', label: '交易大厅', icon: Store },
    { path: '/messages', label: '消息中心', icon: Bell },
  ],
  verification: [
    { path: '/verification/dashboard', label: '首页', icon: Home },
    { path: '/verification/upload', label: '核查报告上传', icon: ClipboardCheck },
    { path: '/messages', label: '消息中心', icon: Bell },
  ],
  operator: [
    { path: '/operator/dashboard', label: '首页', icon: Home },
    { path: '/operator/settings', label: '交易参数设置', icon: Settings },
    { path: '/operator/matching', label: '撮合管理', icon: RefreshCw },
    { path: '/market', label: '交易大厅', icon: Store },
    { path: '/messages', label: '消息中心', icon: Bell },
  ],
  supervisor: [
    { path: '/supervisor/dashboard', label: '首页', icon: Home },
    { path: '/supervisor/heatmap', label: '碳排放热力图', icon: Map },
    { path: '/supervisor/ranking', label: '履约率排行', icon: TrendingUp },
    { path: '/supervisor/quota-adjust', label: '配额调整', icon: Users },
    { path: '/messages', label: '消息中心', icon: Bell },
  ],
  finance: [
    { path: '/finance/dashboard', label: '首页', icon: Home },
    { path: '/finance/settlement', label: '清算记录', icon: Receipt },
    { path: '/finance/report', label: '月度报表', icon: Calendar },
    { path: '/messages', label: '消息中心', icon: Bell },
  ],
}

export default function Sidebar() {
  const location = useLocation()
  const { user } = useAuth()
  const { sidebarCollapsed, toggleSidebar } = useAppStore()

  const menuItems = user?.role ? menuConfig[user.role] : []

  return (
    <aside
      className={cn(
        'flex h-screen flex-col border-r border-slate-200 bg-white transition-all duration-300',
        sidebarCollapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex items-center justify-between border-b border-slate-200 p-4">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2">
            <Building2 className="h-8 w-8 text-emerald-600" />
            <span className="text-lg font-bold text-slate-800">碳交易平台</span>
          </div>
        )}
        {sidebarCollapsed && (
          <Building2 className="mx-auto h-8 w-8 text-emerald-600" />
        )}
        <button
          onClick={toggleSidebar}
          className="rounded-lg p-2 hover:bg-slate-100"
        >
          <Menu className="h-5 w-5 text-slate-600" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all',
                isActive
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                sidebarCollapsed && 'justify-center px-2'
              )}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              {!sidebarCollapsed && (
                <>
                  <span className="flex-1 text-sm font-medium">{item.label}</span>
                  {isActive && <ChevronRight className="h-4 w-4" />}
                </>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-slate-200 p-4">
        {!sidebarCollapsed && user && (
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
              <span className="text-sm font-semibold text-emerald-700">
                {user.name?.charAt(0)}
              </span>
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
              <p className="truncate text-xs text-slate-500">
                {user.company || user.role}
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
