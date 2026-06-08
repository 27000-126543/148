import React, { useState, useEffect } from 'react';
import { Layout, StatCard, NumberScroll, MessageModal } from '@/components';
import { useAuth } from '@/store';
import { quotaAPI } from '@/api';
import { AssetReport as AssetReportType } from '../../../shared/types';
import { FileText, Download, TrendingUp, TrendingDown, Building2, BarChart3, DollarSign, Lightbulb } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function AssetReport() {
  const { user } = useAuth();
  const [report, setReport] = useState<AssetReportType | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const loadReport = async () => {
      if (user?.id && user?.company) {
        const data = await quotaAPI.getAssetReport(user.id, user.company);
        setReport(data);
        setLoading(false);
      }
    };
    loadReport();
  }, [user?.id, user?.company]);

  const handleDownload = () => {
    setShowSuccess(true);
  };

  if (loading || !report) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent"></div>
        </div>
      </Layout>
    );
  }

  const intensityDiff = report.carbonIntensity - report.industryAvgIntensity;
  const intensityBetter = intensityDiff < 0;

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">碳资产管理报告</h1>
            <p className="text-slate-500 mt-1">{report.year}年度 · 生成于 {report.generatedAt.split('T')[0]}</p>
          </div>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
          >
            <Download className="h-4 w-4" /> 下载PDF
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-emerald-600" /> 企业基本信息
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-slate-500">企业名称</p>
              <p className="font-medium text-slate-800 mt-1">{report.enterpriseName}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">所属行业</p>
              <p className="font-medium text-slate-800 mt-1">{report.industry}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">报告年度</p>
              <p className="font-medium text-slate-800 mt-1">{report.year}年</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">报告编号</p>
              <p className="font-medium text-slate-800 mt-1">CAR-{report.year}-{report.enterpriseId}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="总配额(吨)"
            value={<NumberScroll value={report.totalQuota} format />}
            icon={Building2}
            color="blue"
          />
          <StatCard
            title="已使用(吨)"
            value={<NumberScroll value={report.usedQuota} format />}
            icon={BarChart3}
            color="amber"
          />
          <StatCard
            title={report.surplusQuota >= 0 ? '盈余(吨)' : '缺口(吨)'}
            value={<NumberScroll value={Math.abs(report.surplusQuota)} format />}
            icon={report.surplusQuota >= 0 ? TrendingUp : TrendingDown}
            color={report.surplusQuota >= 0 ? 'emerald' : 'red'}
          />
          <StatCard
            title="碳资产市值(元)"
            value={<NumberScroll value={report.marketValue} format />}
            icon={DollarSign}
            color="purple"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">交易情况</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-slate-100">
                <span className="text-slate-600">累计交易量</span>
                <span className="font-semibold text-slate-800">{formatNumber(report.tradedVolume)} 吨</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-slate-100">
                <span className="text-slate-600">累计交易金额</span>
                <span className="font-semibold text-slate-800">¥ {formatNumber(report.tradedAmount)}</span>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-slate-100">
                <span className="text-slate-600">当前持仓</span>
                <span className={`font-semibold ${report.surplusQuota >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {report.surplusQuota >= 0 ? '+' : ''}{formatNumber(report.surplusQuota)} 吨
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-slate-600">持仓市值</span>
                <span className="font-semibold text-slate-800">¥ {formatNumber(report.marketValue)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">碳强度分析</h3>
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-600">企业碳强度</span>
                  <span className="font-semibold text-slate-800">{report.carbonIntensity.toFixed(4)} 吨CO₂/万元</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${intensityBetter ? 'bg-emerald-500' : 'bg-red-500'}`}
                    style={{ width: `${Math.min(100, (report.carbonIntensity / report.industryAvgIntensity) * 100)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-600">行业平均强度</span>
                  <span className="font-semibold text-slate-500">{report.industryAvgIntensity.toFixed(4)} 吨CO₂/万元</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-slate-300" style={{ width: '100%' }} />
                </div>
              </div>
              <div className={`p-4 rounded-lg ${intensityBetter ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'}`}>
                <div className="flex items-center gap-2">
                  {intensityBetter ? <TrendingDown className="h-5 w-5 text-emerald-600" /> : <TrendingUp className="h-5 w-5 text-red-600" />}
                  <span className={`font-medium ${intensityBetter ? 'text-emerald-700' : 'text-red-700'}`}>
                    比行业平均{intensityBetter ? '低' : '高'} {Math.abs(intensityDiff).toFixed(4)} 吨CO₂/万元 ({Math.abs(intensityDiff / report.industryAvgIntensity * 100).toFixed(2)}%)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-amber-500" /> 智能建议
          </h3>
          <div className="space-y-3">
            {report.recommendations.map((rec, i) => (
              <div key={i} className="flex items-start gap-3 p-4 rounded-lg bg-slate-50">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-semibold">
                  {i + 1}
                </div>
                <p className="text-slate-700 pt-1">{rec}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <MessageModal
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        type="success"
        title="下载成功"
        content="碳资产管理报告已开始下载，您可以在下载文件夹中查看。"
      />
    </Layout>
  );
}
