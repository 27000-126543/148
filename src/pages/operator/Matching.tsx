import React, { useState, useEffect } from 'react';
import { Layout, DataTable, StatusBadge, ConfirmModal, MessageModal } from '@/components';
import { useAuth } from '@/store';
import { orderAPI, contractAPI } from '@/api';
import { TradeOrder, TradeContract } from '../../../shared/types';
import { ArrowUpRight, ArrowDownRight, Zap, CheckCircle, Clock } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function OperatorMatching() {
  const { user } = useAuth();
  const [buyOrders, setBuyOrders] = useState<TradeOrder[]>([]);
  const [sellOrders, setSellOrders] = useState<TradeOrder[]>([]);
  const [contracts, setContracts] = useState<TradeContract[]>([]);
  const [autoMatchEnabled, setAutoMatchEnabled] = useState(true);
  const [matching, setMatching] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [buyOrdersData, sellOrdersData, contractsData] = await Promise.all([
      orderAPI.getList({ type: 'buy', status: 'pending' }),
      orderAPI.getList({ type: 'sell', status: 'pending' }),
      contractAPI.getList(),
    ]);
    setBuyOrders(buyOrdersData);
    setSellOrders(sellOrdersData);
    setContracts(contractsData);
    setLoading(false);
  };

  const handleManualMatch = async () => {
    setShowConfirm(true);
  };

  const confirmMatch = async () => {
    setShowConfirm(false);
    setMatching(true);
    try {
      await orderAPI.match();
      setShowSuccess(true);
      loadData();
    } finally {
      setMatching(false);
    }
  };

  const orderColumns = [
    { key: 'id', title: '委托单号' },
    { key: 'enterpriseName', title: '企业名称' },
    { key: 'price', title: '价格(元/吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'quantity', title: '数量(吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'deliveryDate', title: '交割日期' },
    { key: 'createdAt', title: '创建时间', render: (v: unknown) => String(v).replace('T', ' ').slice(0, 16) },
  ];

  const contractColumns = [
    { key: 'contractNo', title: '合同编号' },
    { key: 'buyerName', title: '买方' },
    { key: 'sellerName', title: '卖方' },
    { key: 'price', title: '价格(元/吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'quantity', title: '数量(吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'totalAmount', title: '金额(元)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'status', title: '状态', render: (v: unknown) => <StatusBadge status={v as TradeContract['status']} /> },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">撮合管理</h1>
            <p className="text-slate-500 mt-1">管理交易委托撮合流程</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-lg">
              <span className="text-sm text-slate-600">自动撮合</span>
              <button
                onClick={() => setAutoMatchEnabled(!autoMatchEnabled)}
                className={`relative w-12 h-6 rounded-full transition-colors ${autoMatchEnabled ? 'bg-emerald-600' : 'bg-slate-300'}`}
              >
                <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${autoMatchEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            <button
              onClick={handleManualMatch}
              disabled={matching || buyOrders.length === 0 || sellOrders.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Zap className="h-4 w-4" />
              {matching ? '撮合中...' : '手动撮合'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <ArrowUpRight className="h-5 w-5 text-red-500" />
            <h3 className="text-lg font-semibold text-slate-800">
              买单委托
            </h3>
            <span className="ml-2 px-2 px-2 py-0.5 bg-red-100 text-red-700 text-sm rounded-full">
              {buyOrders.length} 笔
            </span>
          </div>
          <DataTable<TradeOrder>
            columns={orderColumns}
            data={buyOrders.sort((a, b) => b.price - a.price)}
            loading={loading}
            pageSize={5}
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <ArrowDownRight className="h-5 w-5 text-emerald-500" />
            <h3 className="text-lg font-semibold text-slate-800">
              卖单委托
            </h3>
            <span className="ml-2 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-sm rounded-full">
              {sellOrders.length} 笔
            </span>
          </div>
          <DataTable<TradeOrder>
            columns={orderColumns}
            data={sellOrders.sort((a, b) => a.price - b.price)}
            loading={loading}
            pageSize={5}
          />
        </div>
      </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800">撮合成功记录</h3>
          </div>
          <DataTable<TradeContract>
            columns={contractColumns}
            data={contracts.filter(c => c.status === 'locked' || c.status === 'settled')}
            loading={loading}
            pageSize={5}
          />
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        onCancel={() => setShowConfirm(false)}
        onConfirm={confirmMatch}
        title="确认手动撮合"
        content="确定要执行手动撮合吗？系统将按照价格优先、时间优先的原则进行撮合。"
        confirmText="确认撮合"
      />

      <MessageModal
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        type="success"
        title="撮合完成"
        content="手动撮合已完成，请查看撮合成功记录。"
      />
    </Layout>
  );
}
