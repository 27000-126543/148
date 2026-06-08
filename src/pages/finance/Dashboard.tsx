import React, { useState, useEffect, useRef } from 'react';
import { Layout, StatCard, DataTable, StatusBadge, NumberScroll } from '@/components';
import * as echarts from 'echarts';
import { useAuth } from '@/store';
import { financeAPI } from '@/api';
import { SettlementRecord, MonthlyReport } from '../../../shared/types';
import { DollarSign, TrendingUp, BarChart3, Calendar, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function FinanceDashboard() {
  const { user } = useAuth();
  const lineChartRef = useRef<HTMLDivElement>(null);
  const pieChartRef = useRef<HTMLDivElement>(null);
  const lineChartInstance = useRef<echarts.ECharts | null>(null);
  const pieChartInstance = useRef<echarts.ECharts | null>(null);
  const [settlements, setSettlements] = useState<SettlementRecord[]>([]);
  const [reports, setReports] = useState<MonthlyReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const [settlementsData, reportsData] = await Promise.all([
        financeAPI.getSettlements(),
        financeAPI.getMonthlyReports(),
      ]);
      setSettlements(settlementsData);
      setReports(reportsData);
      setLoading(false);
    };
    loadData();
  }, []);

  useEffect(() => {
    if (lineChartRef.current && reports.length > 0) {
      lineChartInstance.current = echarts.init(lineChartRef.current);
      const months = reports.map(r => `${r.year}年${r.month}月`);
      const amounts = reports.map(r => r.totalAmount);
      
      lineChartInstance.current.setOption({
        tooltip: { trigger: 'axis', formatter: '{b}: ¥{c}' },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', boundaryGap: false, data: months },
        yAxis: { type: 'value', name: '元' },
        series: [{
          type: 'line',
          smooth: true,
          areaStyle: { color: 'rgba(16, 185, 129, 0.1)' },
          lineStyle: { color: '#10b981', width: 2 },
          itemStyle: { color: '#10b981' },
          data: amounts,
        }],
      });
    }
    return () => lineChartInstance.current?.dispose();
  }, [reports]);

  useEffect(() => {
    if (pieChartRef.current && reports.length > 0) {
      pieChartInstance.current = echarts.init(pieChartRef.current);
      const latestReport = reports[0];
      const data = [
        { value: latestReport.totalFee, name: '手续费收入', itemStyle: { color: '#10b981' } },
        { value: latestReport.totalAmount - latestReport.totalFee, name: '交易本金', itemStyle: { color: '#3b82f6' } },
      ];
      
      pieChartInstance.current.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
        legend: { bottom: 0 },
        series: [{
          type: 'pie',
          radius: ['45%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
          label: { show: true, formatter: '{b}\n{d}%' },
          data,
        }],
      });
    }
    return () => pieChartInstance.current?.dispose();
  }, [reports]);

  const currentMonth = reports[0];
  const thisMonthAmount = settlements
    .filter(s => s.date.startsWith('2025-06'))
    .reduce((sum, s) => sum + s.totalAmount, 0);
  const thisMonthFee = settlements
    .filter(s => s.date.startsWith('2025-06'))
    .reduce((sum, s) => sum + s.totalFee, 0);
  const todaySettlement = settlements.find(s => s.status === 'pending');

  const settlementColumns = [
    { key: 'date', title: '清算日期', sortable: true },
    { key: 'totalTrades', title: '成交笔数', align: 'center' as const },
    { key: 'totalVolume', title: '成交量(吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'totalAmount', title: '成交额(元)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'totalFee', title: '手续费(元)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'status', title: '状态', render: (v: unknown) => <StatusBadge status={v as SettlementRecord['status']} /> },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">财务工作台</h1>
            <p className="text-slate-500 mt-1">欢迎回来，{user?.name} · {user?.company}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="本月交易额(元)"
            value={<NumberScroll value={thisMonthAmount} format />}
            icon={DollarSign}
            color="blue"
            trend={8.5}
            trendLabel="较上月"
          />
          <StatCard
            title="本月手续费(元)"
            value={<NumberScroll value={thisMonthFee} format />}
            icon={TrendingUp}
            color="emerald"
            trend={5.2}
            trendLabel="较上月"
          />
          <StatCard
            title="今日清算额(元)"
            value={<NumberScroll value={todaySettlement?.totalAmount || 0} format />}
            icon={BarChart3}
            color="amber"
          />
          <StatCard
            title="累计收入(元)"
            value={<NumberScroll value={reports.reduce((sum, r) => sum + r.totalFee, 0)} format />}
            icon={Calendar}
            color="purple"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">月度交易额趋势</h3>
            <div ref={lineChartRef} className="h-72" />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">手续费收入分布</h3>
            <div ref={pieChartRef} className="h-72" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">最近清算记录</h3>
              <button className="text-sm text-emerald-600 hover:text-emerald-700">查看全部</button>
            </div>
            <DataTable<SettlementRecord>
              columns={settlementColumns}
              data={settlements.slice(0, 5)}
              loading={loading}
              pageSize={5}
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">月度运营报表</h3>
              <button className="text-sm text-emerald-600 hover:text-emerald-700">查看全部</button>
            </div>
            <div className="space-y-3">
              {reports.slice(0, 5).map(report => (
                <div key={report.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                  <div>
                    <p className="font-medium text-slate-800">{report.year}年{report.month}月运营报表</p>
                    <p className="text-sm text-slate-500 mt-1">
                      成交 {formatNumber(report.totalTrades)} 笔 · 成交量 {formatNumber(report.totalVolume)} 吨
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-emerald-600">¥ {formatNumber(report.totalFee)}</p>
                    <p className="text-xs text-slate-500 mt-1">手续费收入</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
