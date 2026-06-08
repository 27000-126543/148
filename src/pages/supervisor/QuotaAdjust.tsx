import React, { useState, useEffect } from 'react';
import { Layout, DataTable, ConfirmModal, MessageModal } from '@/components';
import { supervisorAPI, quotaAPI } from '@/api';
import { Quota } from '../../../shared/types';
import { Settings, Edit2, CheckCircle, X, AlertCircle } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function SupervisorQuotaAdjust() {
  const [quotas, setQuotas] = useState<Quota[]>([]);
  const [selectedQuota, setSelectedQuota] = useState<Quota | null>(null);
  const [newFactor, setNewFactor] = useState(1.0);
  const [showModal, setShowModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await supervisorAPI.getAllQuotas();
    setQuotas(data);
    setLoading(false);
  };

  const handleAdjust = (quota: Quota) => {
    setSelectedQuota(quota);
    setNewFactor(quota.allocationFactor);
    setShowModal(true);
  };

  const handleSave = () => {
    setShowConfirm(true);
  };

  const confirmSave = async () => {
    setShowConfirm(false);
    setSaving(true);
    try {
      if (selectedQuota) {
        await quotaAPI.updateFactor(selectedQuota.id, newFactor);
        setShowSuccess(true);
        setShowModal(false);
        loadData();
      }
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'enterpriseName', title: '企业名称' },
    { key: 'year', title: '年度' },
    { key: 'industry', title: '行业' },
    { key: 'baseQuota', title: '基础配额(吨)', render: (v: unknown) => formatNumber(v as number) },
    {
      key: 'allocationFactor',
      title: '分配因子',
      render: (v: unknown) => (
        <span className={`font-medium ${(v as number) > 1 ? 'text-red-600' : (v as number) < 1 ? 'text-emerald-600' : 'text-slate-600'}`}>
          {(v as number).toFixed(2)}
        </span>
      ),
    },
    { key: 'finalQuota', title: '最终配额(吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'actualEmission', title: '实际排放(吨)', render: (v: unknown) => formatNumber(v as number) },
    {
      key: 'surplus',
      title: '盈亏(吨)',
      render: (v: unknown) => (
        <span className={`font-medium ${(v as number) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
          {(v as number) >= 0 ? '+' : ''}{formatNumber(v as number)}
        </span>
      ),
    },
    {
      key: 'complianceRate',
      title: '履约率(%)',
      render: (v: unknown) => (
        <span className={`font-medium ${(v as number) >= 100 ? 'text-emerald-600' : (v as number) >= 95 ? 'text-amber-600' : 'text-red-600'}`}>
          {(v as number)?.toFixed(2) || '-'}%
        </span>
      ),
    },
    {
      key: 'action',
      title: '操作',
      render: (_: unknown, row: Quota) => (
        <button
          onClick={() => handleAdjust(row)}
          className="text-emerald-600 hover:text-emerald-700 text-sm font-medium flex items-center gap-1"
        >
          <Edit2 className="h-4 w-4" /> 调整
        </button>
      ),
    },
  ];

  const adjustedQuota = selectedQuota
    ? Math.round(selectedQuota.baseQuota * newFactor)
    : 0;
  const quotaDiff = selectedQuota
    ? adjustedQuota - selectedQuota.finalQuota
    : 0;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">配额调整</h1>
            <p className="text-slate-500 mt-1">调整企业配额分配因子，实现配额动态管理</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Settings className="h-5 w-5 text-emerald-600" />
            <h3 className="text-lg font-semibold text-slate-800">企业配额列表</h3>
          </div>
          <DataTable<Quota> columns={columns} data={quotas} loading={loading} />
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-amber-800">调整说明</h4>
              <p className="text-sm text-amber-700 mt-1">
                分配因子用于调整企业最终配额，最终配额 = 基础配额 × 分配因子。
                因子大于1表示增加配额，小于1表示减少配额。调整后需通知相关企业。
              </p>
            </div>
          </div>
        </div>
      </div>

      {selectedQuota && (
        <>
          <div
            className={`fixed inset-0 bg-black/50 z-50 ${showModal ? 'opacity-100' : 'opacity-0 pointer-events-none'} transition-opacity`}
            onClick={() => setShowModal(false)}
          />
          <div className={`fixed inset-x-0 top-1/2 -translate-y-1/2 max-w-lg mx-auto z-50 ${showModal ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'} transition-all`}>
            <div className="bg-white rounded-xl shadow-xl p-6 mx-4">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-slate-800">调整分配因子</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-sm text-slate-500">企业名称</p>
                  <p className="font-medium text-slate-800 mt-1">{selectedQuota.enterpriseName}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 rounded-lg p-4">
                    <p className="text-sm text-slate-500">基础配额(吨)</p>
                    <p className="font-medium text-slate-800 mt-1">{formatNumber(selectedQuota.baseQuota)}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-4">
                    <p className="text-sm text-slate-500">当前因子</p>
                    <p className="font-medium text-slate-800 mt-1">{selectedQuota.allocationFactor.toFixed(2)}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    新分配因子
                  </label>
                  <input
                    type="number"
                    value={newFactor}
                    onChange={(e) => setNewFactor(parseFloat(e.target.value) || 0)}
                    step="0.01"
                    min="0.5"
                    max="2"
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                  <p className="text-xs text-slate-500 mt-1">范围: 0.50 - 2.00</p>
                </div>

                <div className={`rounded-lg p-4 ${quotaDiff >= 0 ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'}`}>
                  <h4 className="font-semibold text-slate-800 mb-3">调整前后对比</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600">调整前最终配额</span>
                      <span className="font-medium">{formatNumber(selectedQuota.finalQuota)} 吨</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600">调整后最终配额</span>
                      <span className="font-medium">{formatNumber(adjustedQuota)} 吨</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                      <span className="text-slate-600">配额变化</span>
                      <span className={`font-bold ${quotaDiff >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {quotaDiff >= 0 ? '+' : ''}{formatNumber(quotaDiff)} 吨
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving || newFactor === selectedQuota.allocationFactor || newFactor < 0.5 || newFactor > 2}
                    className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                  >
                    <CheckCircle className="h-4 w-4" />
                    {saving ? '保存中...' : '保存调整'}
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
        onConfirm={confirmSave}
        title="确认调整配额"
        content={`确定要调整 ${selectedQuota?.enterpriseName} 的分配因子从 ${selectedQuota?.allocationFactor.toFixed(2)} 调整为 ${newFactor.toFixed(2)} 吗？配额将${quotaDiff >= 0 ? '增加' : '减少'} ${formatNumber(Math.abs(quotaDiff))} 吨。`}
        confirmText="确认调整"
      />

      <MessageModal
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        type="success"
        title="调整成功"
        content={`${selectedQuota?.enterpriseName} 的配额分配因子已成功调整，并已通知该企业。`}
      />
    </Layout>
  );
}
