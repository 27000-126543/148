import { useEffect } from 'react'
import { cn } from '@/lib/utils'
import { AlertTriangle, CheckCircle, Info, X } from 'lucide-react'

interface ConfirmModalProps {
  isOpen: boolean
  title: string
  content: string
  confirmText?: string
  cancelText?: string
  type?: 'danger' | 'warning' | 'success' | 'info'
  onConfirm: () => void
  onCancel: () => void
}

const iconConfig = {
  danger: { icon: AlertTriangle, color: 'text-red-500 bg-red-100' },
  warning: { icon: AlertTriangle, color: 'text-amber-500 bg-amber-100' },
  success: { icon: CheckCircle, color: 'text-emerald-500 bg-emerald-100' },
  info: { icon: Info, color: 'text-blue-500 bg-blue-100' },
}

const buttonConfig = {
  danger: 'bg-red-600 hover:bg-red-700 border-red-600',
  warning: 'bg-amber-600 hover:bg-amber-700 border-amber-600',
  success: 'bg-emerald-600 hover:bg-emerald-700 border-emerald-600',
  info: 'bg-blue-600 hover:bg-blue-700 border-blue-600',
}

export default function ConfirmModal({
  isOpen,
  title,
  content,
  confirmText = '确认',
  cancelText = '取消',
  type = 'info',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [isOpen, onCancel])

  if (!isOpen) return null

  const { icon: Icon, color: iconColor } = iconConfig[type]
  const buttonColor = buttonConfig[type]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />
      <div className="relative z-10 w-full max-w-md rounded-xl bg-white shadow-2xl">
        <div className="absolute right-4 top-4">
          <button
            onClick={onCancel}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-8">
          <div className="flex items-start gap-4">
            <div className={cn('flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full', iconColor)}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
              <p className="mt-2 text-sm text-slate-600">{content}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            onClick={onCancel}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-white',
              buttonColor
            )}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
