import { useEffect } from 'react'
import { cn } from '@/lib/utils'
import { useNotifications } from '@/store'
import { Notification, NotificationType } from '../../shared/types'
import { X, Download, Check, FileText, CheckCircle, AlertTriangle, Info, XCircle } from 'lucide-react'

interface MessageModalProps {
  message?: Notification | null
  isOpen: boolean
  onClose: () => void
  type?: 'success' | 'error' | 'warning' | 'info'
  title?: string
  content?: string
  hasVoucher?: boolean
  voucherUrl?: string
}

const typeNames: Record<string, string> = {
  emission: '碳排放',
  trade: '交易',
  verification: '核查',
  quota: '配额',
  finance: '财务',
  system: '系统',
}

const typeIcons = {
  success: { icon: CheckCircle, color: 'text-emerald-600 bg-emerald-100' },
  error: { icon: XCircle, color: 'text-red-600 bg-red-100' },
  warning: { icon: AlertTriangle, color: 'text-amber-600 bg-amber-100' },
  info: { icon: Info, color: 'text-blue-600 bg-blue-100' },
}

export default function MessageModal({ 
  message, 
  isOpen, 
  onClose,
  type = 'info',
  title,
  content,
  hasVoucher,
  voucherUrl,
}: MessageModalProps) {
  const { markNotificationRead } = useNotifications()

  useEffect(() => {
    if (isOpen && message && !message.isRead) {
      markNotificationRead(message.id)
    }
  }, [isOpen, message, markNotificationRead])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const displayTitle = message?.title || title || ''
  const displayContent = message?.content || content || ''
  const displayType = message?.type as NotificationType || 'system'
  const displayHasVoucher = message?.hasVoucher || hasVoucher || false
  const displayVoucherUrl = message?.voucherUrl || voucherUrl || ''
  const displayCreatedAt = message?.createdAt || new Date().toISOString()

  const { icon: Icon, color: iconColor } = typeIcons[type] || typeIcons['info']

  const handleDownload = () => {
    if (displayVoucherUrl) {
      window.open(displayVoucherUrl, '_blank')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', iconColor)}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-800">{displayTitle}</h3>
              <p className="text-xs text-slate-500">
                {message ? typeNames[displayType] || '系统通知' : typeNames[type] || '系统通知'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-5">
          <div className="prose prose-sm max-w-none">
            <p className="whitespace-pre-wrap text-slate-700">{displayContent}</p>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Check className="h-4 w-4 text-emerald-500" />
              <span>接收时间：{new Date(displayCreatedAt).toLocaleString('zh-CN')}</span>
            </div>
            {displayHasVoucher && (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <FileText className="h-4 w-4 text-blue-500" />
                <span>包含凭证附件</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          {displayHasVoucher && displayVoucherUrl && (
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-4 w-4" />
              下载凭证
            </button>
          )}
          {message && !message.isRead && (
            <button
              onClick={() => markNotificationRead(message.id)}
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-600 bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              <Check className="h-4 w-4" />
              标记已读
            </button>
          )}
          <button
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  )
}
