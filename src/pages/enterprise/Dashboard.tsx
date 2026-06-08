import React, { useState, useEffect, useRef } from 'react';
import { Layout, StatCard, DataTable, StatusBadge, NumberScroll } from '@/components';
import * as echarts from 'echarts';
import { useAuth } from '@/store';
import { quotaAPI, contractAPI, marketAPI } from '@/api';
import { industryBenchmarks } from '../../../shared/mockData';
import { TradeContract, Quota, MarketTicker } from '../../../shared/types';
import { Building2, FileText, BarChart3, TrendingUp, TrendingDown, DollarSign, Plus, ChevronRight, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function EnterpriseDashboard() {
  const { user } = useAuth();
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const [quota, setQuota] = useState<Quota | null>(null);
  const [contracts, setContracts] = useState<TradeContract[]>([]);
  const [ticker, setTicker] = useState<MarketTicker | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [quotas, contractsData, tickerData] = await Promise.all([
          quotaAPI.getList({ enterpriseId: user?.id }),
          contractAPI.getList({ buyerId: user?.id, sellerId: user?.id }),
          marketAPI.getTicker(),
        ]);
        setQuota(quotas[0] || null);
        setContracts(contractsData.slice(0, 5));
        setTicker(tickerData);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user?.id]);

  useEffect(() => {
    if (chartRef.current) {
      chartInstance.current = echarts.init(chartRef.current);
      const months = ['1月', '2月', '3月', '4月', '5月', '6月'];
      const emissionData = [950000, 980000, 1020000, 990000, 1050000, 1010000];
      
      chartInstance.current.setOption({
        tooltip: { trigger: 'axis', formatter: '{b}: {c} 吨' },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', boundaryGap: false, data: months },
        yAxis: { type: 'value', name: '吨CO₂' },
        series: [{
          name: '碳排放量',
          type: 'line',
          smooth: true,
          areaStyle: { color: 'rgba(16, 185, 129, 0.1)' },
          lineStyle: { color: '#10b981', width: 2 },
          itemStyle: { color: '#10b981' },
          data: emissionData,
        }],
      });
    }
    return () => chartInstance.current?.dispose();
  }, []);

  const columns = [
    { key: 'contractNo', title: '合同编号' },
    { key: 'type', title: '类型', render: (_: unknown, row: TradeContract) => (
      row.buyerId === user?.id ? '买入' : '卖出'
    ) },
    { key: 'price', title: '价格(元/吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'quantity', title: '数量(吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'totalAmount', title: '金额(元)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'status', title: '状态', render: (v: unknown) => <StatusBadge status={v as TradeContract['status']} /> },
  ];

  const surplus = quota?.surplus || 0;
  const marketValue = Math.abs(surplus) * (ticker?.currentPrice || 70);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">企业工作台</h1>
            <p className="text-slate-500 mt-1">欢迎回来，{user?.name} · {user?.company}</p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">
              <Plus className="h-4 w-4" /> 新建委托
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="配额总量(吨)"
            value={<NumberScroll value={quota?.finalQuota || 0} format />}
            icon={Building2}
            color="blue"
          />
          <StatCard
            title="已使用(吨)"
            value={<NumberScroll value={quota?.actualEmission || 0} format />}
            icon={BarChart3}
            color="amber"
          />
          <StatCard
            title={surplus >= 0 ? '盈余(吨)' : '缺口(吨)'}
            value={<NumberScroll value={Math.abs(surplus)} format />}
            icon={surplus >= 0 ? TrendingUp : TrendingDown}
            color={surplus >= 0 ? 'emerald' : 'red'}
            trend={surplus >= 0 ? 2.5 : -3.2}
            trendLabel="较去年"
          />
          <StatCard
            title="碳资产市值(元)"
            value={<NumberScroll value={marketValue} format />}
            icon={DollarSign}
            color="purple"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">碳排放趋势</h3>
            <div ref={chartRef} className="h-80" />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">快捷操作</h3>
            <div className="space-y-3">
              {[
                { icon: FileText, label: '碳排放填报', desc: '提交年度排放数据', color: 'bg-blue-50 text-blue-600' },
                { icon: BarChart3, label: '配额管理', desc: '查看历年配额情况', color: 'bg-emerald-50 text-emerald-600' },
                { icon: ArrowUpRight, label: '交易委托', desc: '买卖碳配额', color: 'bg-amber-50 text-amber-600' },
                { icon: FileText, label: '资产报告', desc: '生成碳资产报告', color: 'bg-purple-50 text-purple-600' },
              ].map((item, i) => (
                <button key={i} className="w-full flex items-center gap-4 p-4 rounded-lg hover:bg-slate-50 transition-colors text-left">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${item.color}`}>
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">{item.label}</p>
                    <p className="text-sm text-slate-500">{item.desc}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-400" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800">最近交易记录</h3>
            <button className="text-sm text-emerald-600 hover:text-emerald-700">查看全部</button>
          </div>
          <DataTable<TradeContract> columns={columns} data={contracts} loading={loading} pageSize={5} />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">行业基准值对比</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {industryBenchmarks.map((bench) => (
              <div key={bench.industry} className="p-4 rounded-lg bg-slate-50">
                <p className="text-sm text-slate-500">{bench.industry}</p>
                <p className="text-xl font-bold text-slate-800 mt-1">{bench.benchmarkValue}</p>
                <p className="text-xs text-slate-400">{bench.unit}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
