import React, { useState, useEffect } from 'react';
import { Layout, StatusBadge, ConfirmModal, MessageModal } from '@/components';
import { useNotifications, useAuth } from '@/store';
import { notificationAPI } from '@/api';
import { Notification } from '../../shared/types';
import { Bell, CheckCheck, Filter, Download, X, FileText, TrendingUp, AlertTriangle, Settings, CreditCard } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

const typeIcons: Record<string, React.ElementType> = {
  system: Settings,
  trade: TrendingUp,
  verification: FileText,
  settlement: CreditCard,
  emission: FileText,
  finance: CreditCard,
  quota: TrendingUp,
  alert: AlertTriangle,
};

const typeLabels: Record<string, string> = {
  all: '全部',
  system: '系统通知',
  trade: '交易通知',
  verification: '核查通知',
  settlement: '结算通知',
  emission: '排放通知',
  finance: '财务通知',
  quota: '配额通知',
  alert: '告警通知',
};

export default function MessageCenter() {
  const { user } = useAuth();
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead, addNotification } = useNotifications();
  const [activeType, setActiveType] = useState<string>('all');
  const [selectedMessage, setSelectedMessage] = useState<Notification | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        await notificationAPI.getList();
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredMessages = activeType === 'all'
    ? notifications
    : notifications.filter(n => n.type === activeType);

  const handleMessageClick = async (message: Notification) => {
    setSelectedMessage(message);
    setShowDetailModal(true);
    if (!message.isRead) {
      await notificationAPI.markRead(message.id);
      markNotificationRead(message.id);
    }
  };

  const handleMarkAllRead = () => {
    setShowConfirm(true);
  };

  const confirmMarkAllRead = async () => {
    setShowConfirm(false);
    await notificationAPI.markAllRead();
    markAllNotificationsRead();
  };

  const handleDownload = async (message: Notification) => {
    if (message.hasVoucher && message.voucherUrl) {
      window.open(message.voucherUrl, '_blank');
    }
  };

  const getTypeIcon = (type: string) => {
    const Icon = typeIcons[type] || Bell;
    return Icon;
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'system': return 'text-blue-600 bg-blue-100';
      case 'trade': return 'text-emerald-600 bg-emerald-100';
      case 'verification': return 'text-purple-600 bg-purple-100';
      case 'settlement':
      case 'finance': return 'text-amber-600 bg-amber-100';
      case 'quota':
      case 'emission': return 'text-emerald-600 bg-emerald-100';
      case 'alert': return 'text-red-600 bg-red-100';
      default: return 'text-slate-600 bg-slate-100';
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">消息中心</h1>
            <p className="text-slate-500 mt-1">查看和管理所有系统通知和消息</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-sm text-slate-500">
              未读消息: <span className="font-semibold text-emerald-600">{unreadCount}</span> 条
            </div>
            <button
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0}
              className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <CheckCheck className="h-4 w-4" />
              一键已读
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="h-5 w-5 text-slate-500" />
                <span className="font-medium text-slate-700">消息类型</span>
              </div>
              <div className="space-y-1">
                {Object.entries(typeLabels).map(([key, label]) => {
                  const count = key === 'all'
                    ? notifications.length
                    : notifications.filter(n => n.type === key).length;
                  const unread = key === 'all'
                    ? unreadCount
                    : notifications.filter(n => n.type === key && !n.isRead).length;

                  return (
                    <button
                      key={key}
                      onClick={() => setActiveType(key)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors ${
                        activeType === key
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {(() => {
                          const Icon = getTypeIcon(key);
                          return <Icon className="h-4 w-4" />;
                        })()}
                        <span className="text-sm font-medium">{label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">{count}</span>
                        {unread > 0 && (
                          <span className="min-w-5 h-5 px-1.5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                            {unread}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="p-4 border-b border-slate-200">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-800">
                    {typeLabels[activeType]} ({filteredMessages.length})
                  </h3>
                </div>
              </div>
              <div className="divide-y divide-slate-100 max-h-[700px] overflow-y-auto">
                {filteredMessages.length === 0 ? (
                  <div className="p-12 text-center">
                    <Bell className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">暂无消息</p>
                  </div>
                ) : (
                  filteredMessages.map(message => {
                    const Icon = getTypeIcon(message.type);
                    return (
                      <div
                        key={message.id}
                        onClick={() => handleMessageClick(message)}
                        className={`p-4 hover:bg-slate-50 cursor-pointer transition-colors ${!message.isRead ? 'bg-blue-50/50' : ''}`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getTypeColor(message.type)}`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-center gap-2">
                                {!message.isRead && (
                                  <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                                )}
                                <h4 className="font-medium text-slate-800 truncate">{message.title}</h4>
                              </div>
                              <span className="text-xs text-slate-400 flex-shrink-0">
                                {message.createdAt.replace('T', ' ').slice(0, 16)}
                              </span>
                            </div>
                            <p className="text-sm text-slate-600 mt-1 line-clamp-2">{message.content}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {selectedMessage && (
        <>
          <div
            className={`fixed inset-0 bg-black/50 z-50 ${showDetailModal ? 'opacity-100' : 'opacity-0 pointer-events-none'} transition-opacity`}
            onClick={() => setShowDetailModal(false)}
          />
          <div className={`fixed inset-x-0 top-1/2 -translate-y-1/2 max-w-xl mx-auto z-50 ${showDetailModal ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'} transition-all`}>
            <div className="bg-white rounded-xl shadow-xl p-6 mx-4 max-h-[80vh] overflow-y-auto">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-start gap-3">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getTypeColor(selectedMessage.type)}`}>
                    {(() => {
                      const Icon = getTypeIcon(selectedMessage.type);
                      return <Icon className="h-6 w-6" />;
                    })()}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-slate-800">{selectedMessage.title}</h3>
                    <p className="text-sm text-slate-500 mt-1">
                      {typeLabels[selectedMessage.type as keyof typeof typeLabels] || '系统通知'} · {selectedMessage.createdAt.replace('T', ' ').slice(0, 16)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-slate-700 whitespace-pre-wrap">{selectedMessage.content}</p>
                </div>

                {selectedMessage.hasVoucher && (
                  <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-emerald-600" />
                      <div>
                        <p className="text-sm font-medium text-emerald-800">相关凭证</p>
                        <p className="text-xs text-emerald-600">点击下载查看详情</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDownload(selectedMessage)}
                      className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
                    >
                      <Download className="h-4 w-4" /> 下载
                    </button>
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    关闭
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <ConfirmModal
        isOpen={showConfirm}
        onCancel={() => setShowConfirm(false)}
        onConfirm={confirmMarkAllRead}
        title="确认全部已读"
        content={`确定要将所有 ${unreadCount} 条未读消息标记为已读吗？`}
        confirmText="确认已读"
      />
    </Layout>
  );
}
