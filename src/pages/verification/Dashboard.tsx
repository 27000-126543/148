import React, { useState, useEffect, useRef } from 'react';
import { Layout, StatCard, DataTable, StatusBadge, NumberScroll } from '@/components';
import * as echarts from 'echarts';
import { useAuth } from '@/store';
import { verificationAPI, emissionAPI } from '@/api';
import { VerificationReport, EmissionData } from '../../../shared/types';
import { FileText, CheckCircle, Clock, AlertTriangle, TrendingUp, Building2, Upload } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function VerificationDashboard() {
  const { user } = useAuth();
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const [reports, setReports] = useState<VerificationReport[]>([]);
  const [pendingEmissions, setPendingEmissions] = useState<EmissionData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const [reportsData, emissionsData] = await Promise.all([
        verificationAPI.getList(),
        emissionAPI.getList({ status: 'submitted' }),
      ]);
      const filteredReports = reportsData.filter(r => r.verificationAgency === user?.company);
      setReports(filteredReports);
      setPendingEmissions(emissionsData);
      setLoading(false);
    };
    loadData();
  }, [user?.company]);

  useEffect(() => {
    if (chartRef.current) {
      chartInstance.current = echarts.init(chartRef.current);
      const months = ['1月', '2月', '3月', '4月', '5月', '6月'];
      const verifiedData = [12, 18, 15, 22, 28, 25];
      
      chartInstance.current.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: { type: 'category', data: months },
        yAxis: { type: 'value', name: '份' },
        series: [{
          name: '核查完成',
          type: 'bar',
          barWidth: '50%',
          itemStyle: { color: '#10b981', borderRadius: [4, 4, 0, 0] },
          data: verifiedData,
        }],
      });
    }
    return () => chartInstance.current?.dispose();
  }, []);

  const pendingCount = reports.filter(r => r.status === 'pending' || r.status === 'review').length;
  const verifiedCount = reports.filter(r => r.status === 'approved').length;
  const abnormalCount = reports.filter(r => r.isAbnormal).length;

  const taskColumns = [
    { key: 'enterpriseName', title: '企业名称' },
    { key: 'year', title: '年度' },
    { key: 'industry', title: '行业' },
    { key: 'totalEmission', title: '排放量(吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'outputValue', title: '产值(万元)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'submittedAt', title: '提交时间' },
    { key: 'action', title: '操作', render: () => (
      <button className="text-emerald-600 hover:text-emerald-700 text-sm font-medium flex items-center gap-1">
        <Upload className="h-4 w-4" /> 上传报告
      </button>
    )},
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">核查机构工作台</h1>
            <p className="text-slate-500 mt-1">欢迎回来，{user?.name} · {user?.company}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="待核查"
            value={<NumberScroll value={pendingCount} format />}
            icon={Clock}
            color="amber"
            trend={5.2}
            trendLabel="较上月"
          />
          <StatCard
            title="已核查"
            value={<NumberScroll value={verifiedCount} format />}
            icon={CheckCircle}
            color="emerald"
            trend={12.5}
            trendLabel="较上月"
          />
          <StatCard
            title="异常报告"
            value={<NumberScroll value={abnormalCount} format />}
            icon={AlertTriangle}
            color="red"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">待核查任务</h3>
              <button className="text-sm text-emerald-600 hover:text-emerald-700">查看全部</button>
            </div>
            <DataTable<EmissionData> columns={taskColumns} data={pendingEmissions} loading={loading} pageSize={5} />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">核查进度趋势</h3>
            <div ref={chartRef} className="h-72" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800">核查报告列表</h3>
          </div>
          <DataTable<VerificationReport>
            columns={[
              { key: 'enterpriseName', title: '企业名称' },
              { key: 'year', title: '年度' },
              { key: 'verifiedEmission', title: '核查排放量(吨)', render: (v: unknown) => formatNumber(v as number) },
              { key: 'deviationPercent', title: '偏差率(%)', render: (v: unknown) => (
                <span className={(v as number) > 5 ? 'text-red-600' : (v as number) > 2 ? 'text-amber-600' : 'text-emerald-600'}>
                  {(v as number).toFixed(2)}%
                </span>
              )},
              { key: 'isAbnormal', title: '是否异常', render: (v: unknown) => (
                v ? <span className="text-red-600 font-medium">是</span> : <span className="text-emerald-600 font-medium">否</span>
              )},
              { key: 'status', title: '状态', render: (v: unknown) => <StatusBadge status={v as VerificationReport['status']} /> },
              { key: 'submittedAt', title: '提交时间' },
            ]}
            data={reports}
            loading={loading}
          />
        </div>
      </div>
    </Layout>
  );
}
