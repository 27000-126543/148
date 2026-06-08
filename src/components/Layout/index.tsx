import { ReactNode, useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useAuth, useAppStore } from '@/store'
import { UserRole } from '../../../shared/types'
import Sidebar from '../Sidebar'
import Navbar from '../Navbar'

interface LayoutProps {
  children: ReactNode
  requiredRoles?: UserRole[]
}

const pageTitleMap: Record<string, string> = {
  '/enterprise/dashboard': '企业工作台',
  '/enterprise/emission': '碳排放填报',
  '/enterprise/quota': '配额管理',
  '/enterprise/report': '碳资产管理报告',
  '/enterprise/trade': '交易委托',
  '/verification/dashboard': '核查机构工作台',
  '/verification/upload': '核查报告上传',
  '/operator/dashboard': '运营员工作台',
  '/operator/settings': '交易参数设置',
  '/operator/matching': '撮合管理',
  '/supervisor/dashboard': '监管员工作台',
  '/supervisor/heatmap': '碳排放强度热力图',
  '/supervisor/ranking': '配额履约率排行榜',
  '/supervisor/quota-adjust': '配额分配因子调整',
  '/finance/dashboard': '财务工作台',
  '/finance/settlement': '清算记录',
  '/finance/report': '月度运营报表',
  '/market': '交易大厅',
  '/messages': '消息中心',
}

export default function Layout({ children, requiredRoles }: LayoutProps) {
  const location = useLocation()
  const { user, isAuthenticated } = useAuth()
  const { sidebarCollapsed } = useAppStore()

  useEffect(() => {
    document.title = '碳交易平台'
  }, [])

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requiredRoles && !requiredRoles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  const pageTitle = pageTitleMap[location.pathname] || '首页'

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div
        className={cn(
          'flex flex-1 flex-col transition-all duration-300',
          sidebarCollapsed ? 'ml-16' : 'ml-64'
        )}
      >
        <Navbar title={pageTitle} />
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
