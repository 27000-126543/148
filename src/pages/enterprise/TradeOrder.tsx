import React, { useState, useEffect } from 'react';
import { Layout, DataTable, StatusBadge, ConfirmModal, MessageModal, NumberScroll } from '@/components';
import { useAuth } from '@/store';
import { orderAPI, marketAPI } from '@/api';
import { TradeOrder as TradeOrderType, MarketTicker } from '../../../shared/types';
import { ArrowUpRight, ArrowDownRight, Calculator, CheckCircle, Clock } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function TradeOrder() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy');
  const [formData, setFormData] = useState({
    price: '',
    quantity: '',
    deliveryDate: '',
  });
  const [orders, setOrders] = useState<TradeOrderType[]>([]);
  const [ticker, setTicker] = useState<MarketTicker | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (user?.id) {
        const [ordersData, tickerData] = await Promise.all([
          orderAPI.getList({ enterpriseId: user.id }),
          marketAPI.getTicker(),
        ]);
        setOrders(ordersData);
        setTicker(tickerData);
        setLoading(false);
      }
    };
    loadData();
  }, [user?.id]);

  const price = parseFloat(formData.price) || 0;
  const quantity = parseFloat(formData.quantity) || 0;
  const estimatedAmount = price * quantity;
  const feeRate = 0.001;
  const fee = estimatedAmount * feeRate;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowConfirm(true);
  };

  const confirmSubmit = async () => {
    setShowConfirm(false);
    setSubmitting(true);
    try {
      await orderAPI.create({
        enterpriseId: user?.id || '',
        enterpriseName: user?.company || '',
        type: activeTab,
        price,
        quantity,
        deliveryDate: formData.deliveryDate,
      });
      setShowSuccess(true);
      setFormData({ price: '', quantity: '', deliveryDate: '' });
      if (user?.id) {
        const ordersData = await orderAPI.getList({ enterpriseId: user.id });
        setOrders(ordersData);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const columns = [
    { key: 'id', title: '委托单号' },
    { key: 'type', title: '类型', render: (v: unknown) => (
      <span className={`inline-flex items-center gap-1 ${v === 'buy' ? 'text-red-600' : 'text-emerald-600'}`}>
        {v === 'buy' ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
        {v === 'buy' ? '买入' : '卖出'}
      </span>
    )},
    { key: 'price', title: '价格(元/吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'quantity', title: '数量(吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'deliveryDate', title: '交割日期' },
    { key: 'status', title: '状态', render: (v: unknown) => <StatusBadge status={v as TradeOrderType['status']} /> },
    { key: 'createdAt', title: '创建时间', render: (v: unknown) => String(v).replace('T', ' ').slice(0, 16) },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">交易委托</h1>
          <p className="text-slate-500 mt-1">提交买卖碳配额委托订单</p>
        </div>

        {ticker && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-slate-500">当前价格</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">
                ¥ <NumberScroll value={ticker.currentPrice} format decimals={2} />
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-slate-500">涨跌幅</p>
              <p className={`text-2xl font-bold mt-1 ${ticker.changePercent >= 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                {ticker.changePercent >= 0 ? '+' : ''}{ticker.changePercent.toFixed(2)}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-slate-500">今日最高</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">¥ {formatNumber(ticker.highPrice)}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-slate-500">今日最低</p>
              <p className="text-2xl font-bold text-slate-800 mt-1">¥ {formatNumber(ticker.lowPrice)}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex rounded-lg bg-slate-100 p-1 mb-6">
                <button
                  onClick={() => setActiveTab('buy')}
                  className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'buy' ? 'bg-red-500 text-white' : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <ArrowUpRight className="h-4 w-4 inline mr-1" /> 买入
                </button>
                <button
                  onClick={() => setActiveTab('sell')}
                  className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'sell' ? 'bg-emerald-500 text-white' : 'text-slate-600 hover:text-slate-800'
                  }`}
                >
                  <ArrowDownRight className="h-4 w-4 inline mr-1" /> 卖出
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">委托价格(元/吨)</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    step="0.01"
                    min="30"
                    max="150"
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="请输入价格"
                  />
                  <p className="text-xs text-slate-500 mt-1">价格范围: 30.00 - 150.00 元/吨</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">委托数量(吨)</label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    min="1"
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="请输入数量"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">交割日期</label>
                  <input
                    type="date"
                    name="deliveryDate"
                    value={formData.deliveryDate}
                    onChange={handleChange}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>

                <div className="rounded-lg bg-slate-50 p-4 space-y-3">
                  <h4 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    <Calculator className="h-4 w-4" /> 费用计算
                  </h4>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">预估金额</span>
                    <span className="font-medium text-slate-800">¥ {formatNumber(estimatedAmount)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">手续费(0.1%)</span>
                    <span className="font-medium text-slate-800">¥ {formatNumber(fee)}</span>
                  </div>
                  <div className="border-t border-slate-200 pt-3 flex justify-between">
                    <span className="font-medium text-slate-700">合计</span>
                    <span className={`text-lg font-bold ${activeTab === 'buy' ? 'text-red-600' : 'text-emerald-600'}`}>
                      ¥ {formatNumber(estimatedAmount + (activeTab === 'buy' ? fee : -fee))}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !price || !quantity || !formData.deliveryDate}
                  className={`w-full py-3 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 ${
                    activeTab === 'buy' ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {submitting ? (
                    <><Clock className="h-4 w-4 animate-spin" /> 提交中...</>
                  ) : (
                    <><CheckCircle className="h-4 w-4" /> 提交{activeTab === 'buy' ? '买入' : '卖出'}委托</>
                  )}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-800">委托历史</h3>
                <div className="flex gap-2">
                  {['all', 'pending', 'matched', 'completed', 'cancelled'].map(status => (
                    <button key={status} className="px-3 py-1 text-sm rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200">
                      {status === 'all' ? '全部' : status === 'pending' ? '待撮合' : status === 'matched' ? '已撮合' : status === 'completed' ? '已完成' : '已取消'}
                    </button>
                  ))}
                </div>
              </div>
              <DataTable<TradeOrderType> columns={columns} data={orders} loading={loading} pageSize={5} />
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        onCancel={() => setShowConfirm(false)}
        onConfirm={confirmSubmit}
        title={`确认${activeTab === 'buy' ? '买入' : '卖出'}委托`}
        content={`您确定要${activeTab === 'buy' ? '买入' : '卖出'} ${formatNumber(quantity)} 吨碳配额，价格 ${price.toFixed(2)} 元/吨吗？`}
        confirmText="确认提交"
        type={activeTab === 'buy' ? 'danger' : 'success'}
      />

      <MessageModal
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        type="success"
        title="委托提交成功"
        content={`您的${activeTab === 'buy' ? '买入' : '卖出'}委托已成功提交，等待撮合。撮合成功后将通过消息通知您。`}
      />
    </Layout>
  );
}
