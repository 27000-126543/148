import React, { useState, useEffect, useRef } from 'react';
import { Layout, StatCard, DataTable, StatusBadge, NumberScroll } from '@/components';
import * as echarts from 'echarts';
import { useAuth } from '@/store';
import { quotaAPI } from '@/api';
import { Quota } from '../../../shared/types';
import { Building2, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function QuotaManage() {
  const { user } = useAuth();
  const pieChartRef = useRef<HTMLDivElement>(null);
  const barChartRef = useRef<HTMLDivElement>(null);
  const pieChartInstance = useRef<echarts.ECharts | null>(null);
  const barChartInstance = useRef<echarts.ECharts | null>(null);
  const [quotas, setQuotas] = useState<Quota[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (user?.id) {
        const data = await quotaAPI.getList({ enterpriseId: user.id });
        setQuotas(data);
        setLoading(false);
      }
    };
    loadData();
  }, [user?.id]);

  useEffect(() => {
    if (pieChartRef.current && quotas.length > 0) {
      pieChartInstance.current = echarts.init(pieChartRef.current);
      const currentQuota = quotas[0];
      const used = currentQuota.actualEmission;
      const surplus = Math.max(0, currentQuota.surplus);
      const gap = Math.abs(Math.min(0, currentQuota.surplus));
      
      pieChartInstance.current.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} 吨 ({d}%)' },
        legend: { bottom: 0 },
        series: [{
          type: 'pie',
          radius: ['45%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
          label: { show: true, formatter: '{b}\n{d}%' },
          data: [
            { value: used, name: '已使用', itemStyle: { color: '#10b981' } },
            { value: surplus, name: '盈余', itemStyle: { color: '#3b82f6' } },
            { value: gap, name: '缺口', itemStyle: { color: '#ef4444' } },
          ].filter(d => d.value > 0),
        }],
      });
    }
    return () => pieChartInstance.current?.dispose();
  }, [quotas]);

  useEffect(() => {
    if (barChartRef.current && quotas.length > 0) {
      barChartInstance.current = echarts.init(barChartRef.current);
      const industries = ['电力', '钢铁', '化工', '建材', '有色'];
      const avgQuotas = [10000000, 13000000, 10500000, 8000000, 6000000];
      const myQuota = quotas[0]?.finalQuota || 0;
      const myIndustryIndex = industries.indexOf(quotas[0]?.industry || '电力');
      
      barChartInstance.current.setOption({
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', data: industries },
        yAxis: { type: 'value', name: '吨' },
        series: [{
          type: 'bar',
          barWidth: '50%',
          itemStyle: {
            color: (params: any) => params.dataIndex === myIndustryIndex ? '#10b981' : '#cbd5e1',
          },
          data: avgQuotas,
        }],
      });
    }
    return () => barChartInstance.current?.dispose();
  }, [quotas]);

  const columns = [
    { key: 'year', title: '年度', sortable: true },
    { key: 'industry', title: '行业' },
    { key: 'baseQuota', title: '基础配额(吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'allocationFactor', title: '分配因子', render: (v: unknown) => (v as number).toFixed(2) },
    { key: 'finalQuota', title: '最终配额(吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'actualEmission', title: '实际排放(吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'surplus', title: '盈亏(吨)', render: (v: unknown) => (
      <span className={(v as number) >= 0 ? 'text-emerald-600' : 'text-red-600'}>
        {(v as number) >= 0 ? '+' : ''}{formatNumber(v as number)}
      </span>
    )},
    { key: 'status', title: '状态', render: (v: unknown) => <StatusBadge status={v as Quota['status']} /> },
  ];

  const currentQuota = quotas[0];
  const totalQuota = quotas.reduce((sum, q) => sum + q.finalQuota, 0);
  const totalUsed = quotas.reduce((sum, q) => sum + q.actualEmission, 0);
  const totalSurplus = totalQuota - totalUsed;

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">配额管理</h1>
          <p className="text-slate-500 mt-1">查看历年配额分配及使用情况</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            title="累计配额(吨)"
            value={<NumberScroll value={totalQuota} format />}
            icon={Building2}
            color="blue"
          />
          <StatCard
            title="累计使用(吨)"
            value={<NumberScroll value={totalUsed} format />}
            icon={BarChart3}
            color="amber"
          />
          <StatCard
            title={totalSurplus >= 0 ? '累计盈余(吨)' : '累计缺口(吨)'}
            value={<NumberScroll value={Math.abs(totalSurplus)} format />}
            icon={totalSurplus >= 0 ? TrendingUp : TrendingDown}
            color={totalSurplus >= 0 ? 'emerald' : 'red'}
          />
          <StatCard
            title="当前年度配额(吨)"
            value={<NumberScroll value={currentQuota?.finalQuota || 0} format />}
            icon={Building2}
            color="purple"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">配额盈亏分析</h3>
            <div ref={pieChartRef} className="h-72" />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">行业配额对比</h3>
            <div ref={barChartRef} className="h-72" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">历年配额数据</h3>
          <DataTable<Quota> columns={columns} data={quotas} loading={loading} />
        </div>
      </div>
    </Layout>
  );
}
