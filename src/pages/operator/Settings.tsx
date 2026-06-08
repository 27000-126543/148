import React, { useState, useEffect } from 'react';
import { Layout, MessageModal, ConfirmModal, DataTable } from '@/components';
import { useAuth } from '@/store';
import { settingsAPI } from '@/api';
import { TradeSettings } from '../../../shared/types';
import { Settings, Save, Clock, CheckCircle } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function OperatorSettings() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    dailyPriceLimit: 10,
    feeRate: 0.1,
    minPrice: 30,
    maxPrice: 150,
  });
  const [history, setHistory] = useState<Array<TradeSettings & { id: string; updatedAt: string; updatedBy: string }>>([]);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const settings = await settingsAPI.getTradeSettings();
      setFormData({
        dailyPriceLimit: settings.dailyPriceLimit,
        feeRate: settings.feeRate,
        minPrice: settings.minPrice,
        maxPrice: settings.maxPrice,
      });
      setHistory([
        { ...settings, id: '1', updatedAt: settings.updatedAt, updatedBy: settings.updatedBy },
      ]);
      setLoading(false);
    };
    loadData();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowConfirm(true);
  };

  const confirmSave = async () => {
    setShowConfirm(false);
    setSaving(true);
    try {
      await settingsAPI.updateTradeSettings(formData);
      setShowSuccess(true);
      setHistory(prev => [{
        id: String(Date.now()), ...formData, updatedAt: new Date().toISOString().split('T')[0], updatedBy: user?.name || '' }, ...prev]);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: parseFloat(e.target.value) }));
  };

  const historyColumns = [
    { key: 'updatedAt', title: '修改时间' },
    { key: 'updatedBy', title: '操作人' },
    { key: 'dailyPriceLimit', title: '涨跌幅限制(%)', render: (v: unknown) => `${v}%` },
    { key: 'feeRate', title: '手续费率(%)', render: (v: unknown) => `${v}%` },
    { key: 'minPrice', title: '最低价格(元)', render: (v: unknown) => `¥ ${v}` },
    { key: 'maxPrice', title: '最高价格(元)', render: (v: unknown) => `¥ ${v}` },
  ];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">交易参数设置</h1>
          <p className="text-slate-500 mt-1">配置碳交易市场运行参数</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <Settings className="h-5 w-5 text-emerald-600" /> 交易参数
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">每日涨跌幅限制(%)</label>
                <input
                  type="number"
                  name="dailyPriceLimit"
                  value={formData.dailyPriceLimit}
                  onChange={handleChange}
                  step="0.1"
                  min="0"
                  max="100"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <p className="text-xs text-slate-500 mt-1">设置每日价格最大波动范围，0表示无限制</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">手续费率(%)</label>
                <input
                  type="number"
                  name="feeRate"
                  value={formData.feeRate}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  max="10"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <p className="text-xs text-slate-500 mt-1">按交易金额的百分比收取手续费</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">最低价格(元/吨)</label>
                <input
                  type="number"
                  name="minPrice"
                  value={formData.minPrice}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <p className="text-xs text-slate-500 mt-1">交易价格下限</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">最高价格(元/吨)</label>
                <input
                  type="number"
                  name="maxPrice"
                  value={formData.maxPrice}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <p className="text-xs text-slate-500 mt-1">交易价格上限</p>
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t border-slate-100">
              <button
                type="button"
                className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
                disabled={saving}
              >
                重置
              </button>
              <button
                type="submit"
                disabled={saving || formData.minPrice >= formData.maxPrice}
                className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                <Save className="h-4 w-4" />
                {saving ? '保存中...' : '保存设置'}
              </button>
            </div>
          </div>
        </form>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-emerald-600" /> 历史修改记录
          </h3>
          <DataTable
            columns={historyColumns}
            data={history}
            loading={loading}
            pageSize={5}
          />
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        onCancel={() => setShowConfirm(false)}
        onConfirm={confirmSave}
        title="确认保存设置"
        content="确定要保存新的交易参数设置吗？保存后将推送消息通知所有市场参与者。"
        confirmText="确认保存"
      />

      <MessageModal
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        type="success"
        title="保存成功"
        content="交易参数已成功保存，并已推送消息通知所有市场参与者。"
      />
    </Layout>
  );
}
