import React, { useState, useEffect, useRef } from 'react';
import { Layout, StatCard, DataTable, StatusBadge, NumberScroll } from '@/components';
import * as echarts from 'echarts';
import { useAuth } from '@/store';
import { supervisorAPI, verificationAPI } from '@/api';
import { Quota, VerificationReport } from '../../../shared/types';
import { Building2, Users, TrendingUp, AlertTriangle, BarChart3, CheckCircle } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function SupervisorDashboard() {
  const { user } = useAuth();
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const [quotas, setQuotas] = useState<Quota[]>([]);
  const [reports, setReports] = useState<VerificationReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const [quotasData, reportsData] = await Promise.all([
        supervisorAPI.getAllQuotas(),
        verificationAPI.getList(),
      ]);
      setQuotas(quotasData);
      setReports(reportsData);
      setLoading(false);
    };
    loadData();
  }, []);

  useEffect(() => {
    if (chartRef.current && quotas.length > 0) {
      chartInstance.current = echarts.init(chartRef.current);
      const industryMap = new Map<string, number>();
      quotas.forEach(q => {
        industryMap.set(q.industry, (industryMap.get(q.industry) || 0) + q.actualEmission);
      });
      const industries = Array.from(industryMap.keys());
      const emissions = Array.from(industryMap.values());
      const colors = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444'];
      
      chartInstance.current.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} 吨 ({d}%)' },
        legend: { orient: 'vertical', right: 10, top: 'center' },
        series: [{
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
          label: { show: false },
          emphasis: {
            label: { show: true, fontSize: 16, fontWeight: 'bold' },
          },
          data: industries.map((name, i) => ({
            value: emissions[i],
            name,
            itemStyle: { color: colors[i % colors.length] },
          })),
        }],
      });
    }
    return () => chartInstance.current?.dispose();
  }, [quotas]);

  const totalEmission = quotas.reduce((sum, q) => sum + q.actualEmission, 0);
  const complianceCount = quotas.filter(q => (q.complianceRate || 0) >= 100).length;
  const avgComplianceRate = quotas.length > 0
    ? quotas.reduce((sum, q) => sum + (q.complianceRate || 0), 0) / quotas.length
    : 0;
  const abnormalCount = reports.filter(r => r.isAbnormal).length;

  const abnormalColumns = [
    { key: 'enterpriseName', title: '企业名称' },
    { key: 'year', title: '年度' },
    { key: 'verifiedEmission', title: '核查排放量(吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'deviationPercent', title: '偏差率(%)', render: (v: unknown) => (
      <span className="text-red-600 font-medium">{(v as number).toFixed(2)}%</span>
    )},
    { key: 'abnormalReason', title: '异常原因' },
    { key: 'status', title: '状态', render: (v: unknown) => <StatusBadge status={v as VerificationReport['status']} /> },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">监管控制台</h1>
            <p className="text-slate-500 mt-1">欢迎回来，{user?.name} · {user?.company}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="总排放量(吨)"
            value={<NumberScroll value={totalEmission} format />}
            icon={BarChart3}
            color="blue"
            trend={-2.3}
            trendLabel="较上年"
          />
          <StatCard
            title="履约企业数"
            value={<NumberScroll value={complianceCount} format />}
            icon={Users}
            color="emerald"
            trend={5}
            trendLabel="较上年"
          />
          <StatCard
            title="平均履约率(%)"
            value={<NumberScroll value={avgComplianceRate} format decimals={2} />}
            icon={CheckCircle}
            color="amber"
            trend={1.2}
            trendLabel="较上年"
          />
          <StatCard
            title="异常报告数"
            value={<NumberScroll value={abnormalCount} format />}
            icon={AlertTriangle}
            color="red"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">各行业排放占比</h3>
            <div ref={chartRef} className="h-80" />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">行业履约情况</h3>
            <div className="space-y-4">
              {Array.from(new Set(quotas.map(q => q.industry))).map(industry => {
                const industryQuotas = quotas.filter(q => q.industry === industry);
                const compliance = industryQuotas.filter(q => (q.complianceRate || 0) >= 100).length;
                const rate = industryQuotas.length > 0 ? (compliance / industryQuotas.length * 100) : 0;
                return (
                  <div key={industry}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-slate-600">{industry}</span>
                      <span className="text-sm font-medium text-slate-800">{compliance}/{industryQuotas.length} 家</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${rate >= 80 ? 'bg-emerald-500' : rate >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">履约率 {rate.toFixed(1)}%</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" /> 待处理异常报告
            </h3>
            <button className="text-sm text-emerald-600 hover:text-emerald-700">查看全部</button>
          </div>
          <DataTable<VerificationReport>
            columns={abnormalColumns}
            data={reports.filter(r => r.isAbnormal && r.status === 'review')}
            loading={loading}
            pageSize={5}
          />
        </div>
      </div>
    </Layout>
  );
}
