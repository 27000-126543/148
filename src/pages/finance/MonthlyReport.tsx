import React, { useState, useEffect } from 'react';
import { Layout, DataTable, ConfirmModal, MessageModal } from '@/components';
import { financeAPI } from '@/api';
import { MonthlyReport as MonthlyReportType } from '../../../shared/types';
import { FileText, Download, Plus, Eye, X, Calendar, CheckCircle } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function FinanceMonthlyReport() {
  const [reports, setReports] = useState<MonthlyReportType[]>([]);
  const [selectedReport, setSelectedReport] = useState<MonthlyReportType | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    initData();
  }, []);

  const initData = async () => {
    setLoading(true);
    try {
      await financeAPI.autoCheckMonthlyReport();
      await loadData();
    } finally {
      setLoading(false);
    }
  };

  const loadData = async () => {
    const data = await financeAPI.getMonthlyReports();
    setReports(data);
  };

  const handleViewDetail = (report: MonthlyReportType) => {
    setSelectedReport(report);
    setShowDetailModal(true);
  };

  const handleDownload = async (report: MonthlyReportType) => {
    setDownloadingId(report.id);
    setTimeout(() => {
      setDownloadingId(null);
    }, 1500);
  };

  const handleGenerate = () => {
    setShowConfirm(true);
  };

  const confirmGenerate = async () => {
    setShowConfirm(false);
    setGenerating(true);
    try {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      await financeAPI.generateMonthlyReport(year, month);
      setShowSuccess(true);
      loadData();
    } finally {
      setGenerating(false);
    }
  };

  const columns = [
    { key: 'year', title: '年份' },
    { key: 'month', title: '月份', render: (v: unknown) => `${v}月` },
    { key: 'totalTrades', title: '成交笔数', align: 'center' as const },
    { key: 'totalVolume', title: '成交量(吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'totalAmount', title: '成交额(元)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'totalFee', title: '手续费(元)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'activeEnterprises', title: '活跃企业数', align: 'center' as const },
    { key: 'avgPrice', title: '均价(元/吨)', render: (v: unknown) => (v as number).toFixed(2) },
    {
      key: 'action',
      title: '操作',
      render: (_: unknown, row: MonthlyReportType) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleViewDetail(row)}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
          >
            <Eye className="h-4 w-4" /> 详情
          </button>
          <button
            onClick={() => handleDownload(row)}
            disabled={downloadingId === row.id}
            className="text-emerald-600 hover:text-emerald-700 text-sm font-medium flex items-center gap-1 disabled:opacity-50"
          >
            <Download className={`h-4 w-4 ${downloadingId === row.id ? 'animate-spin' : ''}`} />
            {downloadingId === row.id ? '下载中' : '下载'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">月度报表</h1>
            <p className="text-slate-500 mt-1">查看和管理交易所月度运营报表</p>
          </div>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Plus className={`h-4 w-4 ${generating ? 'animate-spin' : ''}`} />
            {generating ? '生成中...' : '手动生成报表'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {reports.slice(0, 4).map(report => (
            <div key={report.id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-emerald-600" />
                </div>
                <span className="text-sm text-slate-500">{report.year}年{report.month}月</span>
              </div>
              <p className="text-2xl font-bold text-slate-800">¥ {formatNumber(report.totalFee)}</p>
              <p className="text-sm text-slate-500 mt-1">手续费收入</p>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => handleViewDetail(report)}
                  className="flex-1 px-3 py-1.5 text-sm border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-1"
                >
                  <Eye className="h-4 w-4" /> 详情
                </button>
                <button
                  onClick={() => handleDownload(report)}
                  className="flex-1 px-3 py-1.5 text-sm bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1"
                >
                  <Download className="h-4 w-4" /> 下载
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-5 w-5 text-emerald-600" />
            <h3 className="text-lg font-semibold text-slate-800">报表列表</h3>
          </div>
          <DataTable<MonthlyReportType>
            columns={columns}
            data={reports}
            loading={loading}
            pageSize={10}
          />
        </div>
      </div>

      {selectedReport && (
        <>
          <div
            className={`fixed inset-0 bg-black/50 z-50 ${showDetailModal ? 'opacity-100' : 'opacity-0 pointer-events-none'} transition-opacity`}
            onClick={() => setShowDetailModal(false)}
          />
          <div className={`fixed inset-x-0 top-1/2 -translate-y-1/2 max-w-2xl mx-auto z-50 ${showDetailModal ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'} transition-all`}>
            <div className="bg-white rounded-xl shadow-xl p-6 mx-4 max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-slate-800">
                  {selectedReport.year}年{selectedReport.month}月运营报表
                </h3>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 rounded-lg p-4">
                    <p className="text-sm text-slate-500">成交笔数</p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">{formatNumber(selectedReport.totalTrades)} 笔</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-4">
                    <p className="text-sm text-slate-500">成交量</p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">{formatNumber(selectedReport.totalVolume)} 吨</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-4">
                    <p className="text-sm text-slate-500">成交额</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">¥ {formatNumber(selectedReport.totalAmount)}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-4">
                    <p className="text-sm text-slate-500">手续费收入</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">¥ {formatNumber(selectedReport.totalFee)}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-4">
                    <p className="text-sm text-slate-500">活跃企业数</p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">{selectedReport.activeEnterprises} 家</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-4">
                    <p className="text-sm text-slate-500">月均价格</p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">¥ {selectedReport.avgPrice.toFixed(2)}/吨</p>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    关闭
                  </button>
                  <button
                    onClick={() => handleDownload(selectedReport)}
                    className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" /> 下载PDF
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
        onConfirm={confirmGenerate}
        title="确认生成月度报表"
        content="确定要生成上月的月度运营报表吗？生成后将推送通知给相关人员。"
        confirmText="确认生成"
      />

      <MessageModal
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        type="success"
        title="生成成功"
        content="月度运营报表已成功生成，相关通知已推送。"
      />
    </Layout>
  );
}
