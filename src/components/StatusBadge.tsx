import { cn } from '@/lib/utils'

type StatusType =
  | 'draft'
  | 'submitted'
  | 'verified'
  | 'rejected'
  | 'pending'
  | 'matched'
  | 'locked'
  | 'settled'
  | 'review'
  | 'approved'
  | 'completed'
  | 'cancelled'
  | 'calculated'
  | 'adjusted'
  | 'final'
  | 'delivered'

interface StatusBadgeProps {
  status: StatusType
  className?: string
}

const statusConfig: Record<StatusType, { label: string; className: string }> = {
  draft: { label: '草稿', className: 'bg-slate-100 text-slate-700' },
  submitted: { label: '已提交', className: 'bg-blue-100 text-blue-700' },
  verified: { label: '已核查', className: 'bg-emerald-100 text-emerald-700' },
  rejected: { label: '已拒绝', className: 'bg-red-100 text-red-700' },
  pending: { label: '待处理', className: 'bg-amber-100 text-amber-700' },
  matched: { label: '已撮合', className: 'bg-emerald-100 text-emerald-700' },
  locked: { label: '已锁定', className: 'bg-purple-100 text-purple-700' },
  settled: { label: '已结算', className: 'bg-emerald-100 text-emerald-700' },
  review: { label: '审核中', className: 'bg-blue-100 text-blue-700' },
  approved: { label: '已通过', className: 'bg-emerald-100 text-emerald-700' },
  completed: { label: '已完成', className: 'bg-emerald-100 text-emerald-700' },
  cancelled: { label: '已取消', className: 'bg-slate-100 text-slate-700' },
  calculated: { label: '已计算', className: 'bg-blue-100 text-blue-700' },
  adjusted: { label: '已调整', className: 'bg-amber-100 text-amber-700' },
  final: { label: '已最终确认', className: 'bg-emerald-100 text-emerald-700' },
  delivered: { label: '已交付', className: 'bg-blue-100 text-blue-700' },
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || {
    label: status,
    className: 'bg-slate-100 text-slate-700',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  )
}
