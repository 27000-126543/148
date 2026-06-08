import React, { useState, useEffect } from 'react';
import { Layout, DataTable, StatusBadge, ConfirmModal, MessageModal } from '@/components';
import { financeAPI } from '@/api';
import { SettlementRecord, TradeContract } from '../../../shared/types';
import { Calendar, Filter, RefreshCw, FileText, Eye, X, Download } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

interface SettlementDetail {
  settlement: SettlementRecord;
  contracts: TradeContract[];
}

export default function FinanceSettlement() {
  const [settlements, setSettlements] = useState<SettlementRecord[]>([]);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<SettlementDetail | null>(null);
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const params = dateRange.start || dateRange.end
      ? { startDate: dateRange.start, endDate: dateRange.end }
      : undefined;
    const data = await financeAPI.getSettlements(params);
    setSettlements(data);
    setLoading(false);
  };

  const handleViewDetail = async (date: string) => {
    setLoadingDetail(true);
    try {
      const detail = await financeAPI.getSettlementDetail(date);
      setSelectedDetail(detail);
      setShowDetail(true);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleGenerate = () => {
    setShowConfirm(true);
  };

  const confirmGenerate = async () => {
    setShowConfirm(false);
    setGenerating(true);
    try {
      await financeAPI.generateSettlement(new Date().toISOString().split('T')[0]);
      setShowSuccess(true);
      loadData();
    } finally {
      setGenerating(false);
    }
  };

  const columns = [
    { key: 'date', title: '清算日期', sortable: true },
    { key: 'totalTrades', title: '成交笔数', align: 'center' as const, sortable: true },
    { key: 'totalVolume', title: '成交量(吨)', align: 'right' as const, render: (v: unknown) => formatNumber(v as number) },
    { key: 'totalAmount', title: '成交额(元)', align: 'right' as const, render: (v: unknown) => formatNumber(v as number) },
    { key: 'totalFee', title: '手续费合计(元)', align: 'right' as const, render: (v: unknown) => formatNumber(v as number) },
    { key: 'status', title: '状态', render: (v: unknown) => <StatusBadge status={v as SettlementRecord['status']} /> },
    { key: 'createdAt', title: '生成时间', render: (v: unknown) => String(v).replace('T', ' ').slice(0, 16) },
    {
      key: 'action',
      title: '操作',
      render: (_: unknown, row: SettlementRecord) => (
        <button
          onClick={() => handleViewDetail(row.date)}
          disabled={loadingDetail}
          className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1 disabled:opacity-50"
        >
          <Eye className="h-4 w-4" /> 明细
        </button>
      ),
    },
  ];

  const contractColumns = [
    { key: 'contractNo', title: '合同编号' },
    { key: 'buyerName', title: '买方' },
    { key: 'sellerName', title: '卖方' },
    { key: 'quantity', title: '数量(吨)', align: 'right' as const, render: (v: unknown) => formatNumber(v as number) },
    { key: 'price', title: '单价(元/吨)', align: 'right' as const, render: (v: unknown) => (v as number).toFixed(2) },
    { key: 'totalAmount', title: '成交额(元)', align: 'right' as const, render: (v: unknown) => formatNumber(v as number) },
    { 
      key: 'singleFee', 
      title: '单边手续费(元)', 
      align: 'right' as const, 
      render: (_: unknown, row: TradeContract) => formatNumber(row.fee) 
    },
    { 
      key: 'totalFee', 
      title: '双方手续费合计(元)', 
      align: 'right' as const, 
      render: (_: unknown, row: TradeContract) => formatNumber(row.fee * 2) 
    },
    { key: 'status', title: '状态', render: (v: unknown) => <StatusBadge status={v as TradeContract['status']} /> },
  ];

  const pendingSettlement = settlements.find(s => s.status === 'pending');
  const totalAmount = settlements.reduce((sum, s) => sum + s.totalAmount, 0);
  const totalFee = settlements.reduce((sum, s) => sum + s.totalFee, 0);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">清算记录</h1>
            <p className="text-slate-500 mt-1">查看和管理交易日清算记录及合同明细</p>
          </div>
          <button
            onClick={handleGenerate}
            disabled={generating || !!pendingSettlement}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${generating ? 'animate-spin' : ''}`} />
            {generating ? '生成中...' : pendingSettlement ? '今日待清算' : '手动生成清算'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">清算记录数</p>
            <p className="text-3xl font-bold text-slate-800 mt-2">{settlements.length} 笔</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">累计成交额</p>
            <p className="text-3xl font-bold text-emerald-600 mt-2">¥ {formatNumber(totalAmount)}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">累计手续费</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">¥ {formatNumber(totalFee)}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-slate-500" />
            <span className="text-sm text-slate-600">日期范围:</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
            <span className="text-slate-400">至</span>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
          </div>
          <button
            onClick={loadData}
            className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" /> 查询
          </button>
          <button
            onClick={() => {
              setDateRange({ start: '', end: '' });
              loadData();
            }}
            className="px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
          >
            重置
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-5 w-5 text-emerald-600" />
            <h3 className="text-lg font-semibold text-slate-800">清算记录列表</h3>
          </div>
          <DataTable<SettlementRecord>
            columns={columns}
            data={settlements}
            loading={loading}
            pageSize={10}
          />
        </div>

        {pendingSettlement && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                <Calendar className="h-5 w-5 text-amber-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-amber-800">今日待清算</h4>
                <p className="text-sm text-amber-700 mt-1">
                  {pendingSettlement.date} 共有 {pendingSettlement.totalTrades} 笔交易待清算，
                  成交量 {formatNumber(pendingSettlement.totalVolume)} 吨，
                  成交额 ¥ {formatNumber(pendingSettlement.totalAmount)}，
                  手续费 ¥ {formatNumber(pendingSettlement.totalFee)}。
                </p>
              </div>
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 transition-colors flex items-center gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${generating ? 'animate-spin' : ''}`} />
                {generating ? '清算中...' : '立即清算'}
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedDetail && (
        <>
          <div
            className={`fixed inset-0 bg-black/50 z-50 ${showDetail ? 'opacity-100' : 'opacity-0 pointer-events-none'} transition-opacity`}
            onClick={() => setShowDetail(false)}
          />
          <div className={`fixed inset-x-0 top-1/2 -translate-y-1/2 max-w-6xl mx-auto z-50 ${showDetail ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'} transition-all`}>
            <div className="bg-white rounded-xl shadow-xl p-6 mx-4 max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-semibold text-slate-800">
                    {selectedDetail.settlement.date} 清算明细
                  </h3>
                  <p className="text-slate-500 text-sm mt-1">
                    共 {selectedDetail.contracts.length} 笔成交合同
                  </p>
                </div>
                <button
                  onClick={() => setShowDetail(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-sm text-slate-500">成交笔数</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">{selectedDetail.settlement.totalTrades} 笔</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-sm text-slate-500">成交量</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">{formatNumber(selectedDetail.settlement.totalVolume)} 吨</p>
                </div>
                <div className="bg-emerald-50 rounded-lg p-4">
                  <p className="text-sm text-slate-500">成交额</p>
                  <p className="text-2xl font-bold text-emerald-600 mt-1">¥ {formatNumber(selectedDetail.settlement.totalAmount)}</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-slate-500">手续费合计</p>
                  <p className="text-2xl font-bold text-blue-600 mt-1">¥ {formatNumber(selectedDetail.settlement.totalFee)}</p>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 overflow-hidden">
                <DataTable<TradeContract>
                  columns={contractColumns}
                  data={selectedDetail.contracts}
                  pageSize={10}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 mt-4">
                <button
                  onClick={() => setShowDetail(false)}
                  className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  关闭
                </button>
                <button
                  className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
                >
                  <Download className="h-4 w-4" /> 下载清算凭证
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <ConfirmModal
        isOpen={showConfirm}
        onCancel={() => setShowConfirm(false)}
        onConfirm={confirmGenerate}
        title="确认生成清算记录"
        content="确定要生成今日的清算记录吗？清算完成后将锁定当日交易数据并推送通知。"
        confirmText="确认清算"
      />

      <MessageModal
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        type="success"
        title="清算完成"
        content="今日清算记录已成功生成，相关通知已推送至各交易企业。"
      />
    </Layout>
  );
}
