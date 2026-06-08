import React, { useState, useEffect } from 'react';
import { Layout, DataTable } from '@/components';
import { supervisorAPI } from '@/api';
import { RankingData } from '../../../shared/types';
import { Trophy, Filter, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function SupervisorRanking() {
  const [activeTab, setActiveTab] = useState<'enterprise' | 'industry'>('enterprise');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('all');
  const [rankingData, setRankingData] = useState<RankingData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedIndustry]);

  const loadData = async () => {
    setLoading(true);
    const params = selectedIndustry !== 'all' ? { industry: selectedIndustry } : undefined;
    const data = await supervisorAPI.getRankingData(params);
    setRankingData(data);
    setLoading(false);
  };

  const enterpriseColumns = [
    {
      key: 'rank',
      title: '排名',
      align: 'center' as const,
      render: (v: unknown) => {
        const rank = v as number;
        if (rank <= 3) {
          const colors = ['bg-yellow-100 text-yellow-700', 'bg-slate-100 text-slate-700', 'bg-amber-100 text-amber-700'];
          return (
            <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${colors[rank - 1]} font-bold`}>
              {rank}
            </span>
          );
        }
        return <span className="text-slate-600">{rank}</span>;
      },
    },
    { key: 'name', title: '企业名称' },
    { key: 'industry', title: '行业' },
    {
      key: 'complianceRate',
      title: '履约率(%)',
      sortable: true,
      render: (v: unknown) => (
        <span className={`font-medium ${(v as number) >= 100 ? 'text-emerald-600' : (v as number) >= 95 ? 'text-amber-600' : 'text-red-600'}`}>
          {(v as number).toFixed(2)}%
        </span>
      ),
    },
    {
      key: 'quota',
      title: '配额(吨)',
      align: 'right' as const,
      render: (v: unknown) => formatNumber(v as number),
    },
    {
      key: 'emission',
      title: '实际排放(吨)',
      align: 'right' as const,
      render: (v: unknown) => formatNumber(v as number),
    },
    {
      key: 'trend',
      title: '趋势',
      align: 'center' as const,
      render: (v: unknown) => {
        const trend = v as RankingData['trend'];
        if (trend === 'up') return <ArrowUpRight className="h-5 w-5 text-emerald-600 mx-auto" />;
        if (trend === 'down') return <ArrowDownRight className="h-5 w-5 text-red-600 mx-auto" />;
        return <Minus className="h-5 w-5 text-slate-400 mx-auto" />;
      },
    },
  ];

  const industryData = () => {
    const industryMap = new Map<string, { total: number; compliant: number; quota: number; emission: number }>();
    rankingData.forEach(r => {
      const current = industryMap.get(r.industry) || { total: 0, compliant: 0, quota: 0, emission: 0 };
      current.total++;
      if (r.complianceRate >= 100) current.compliant++;
      current.quota += r.quota;
      current.emission += r.emission;
      industryMap.set(r.industry, current);
    });
    return Array.from(industryMap.entries()).map(([industry, data], index) => ({
      rank: index + 1,
      name: industry,
      industry,
      complianceRate: data.total > 0 ? (data.compliant / data.total * 100) : 0,
      quota: data.quota,
      emission: data.emission,
      trend: 'stable' as const,
      enterpriseCount: data.total,
      compliantCount: data.compliant,
    })).sort((a, b) => b.complianceRate - a.complianceRate)
      .map((item, index) => ({ ...item, rank: index + 1 }));
  };

  const industryColumns = [
    {
      key: 'rank',
      title: '排名',
      align: 'center' as const,
      render: (v: unknown) => {
        const rank = v as number;
        if (rank <= 3) {
          const colors = ['bg-yellow-100 text-yellow-700', 'bg-slate-100 text-slate-700', 'bg-amber-100 text-amber-700'];
          return (
            <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${colors[rank - 1]} font-bold`}>
              {rank}
            </span>
          );
        }
        return <span className="text-slate-600">{rank}</span>;
      },
    },
    { key: 'name', title: '行业' },
    {
      key: 'complianceRate',
      title: '履约率(%)',
      sortable: true,
      render: (v: unknown) => (
        <span className={`font-medium ${(v as number) >= 90 ? 'text-emerald-600' : (v as number) >= 75 ? 'text-amber-600' : 'text-red-600'}`}>
          {(v as number).toFixed(2)}%
        </span>
      ),
    },
    {
      key: 'enterpriseCount',
      title: '企业总数',
      align: 'center' as const,
    },
    {
      key: 'compliantCount',
      title: '履约企业数',
      align: 'center' as const,
    },
    {
      key: 'quota',
      title: '总配额(吨)',
      align: 'right' as const,
      render: (v: unknown) => formatNumber(v as number),
    },
    {
      key: 'emission',
      title: '总排放(吨)',
      align: 'right' as const,
      render: (v: unknown) => formatNumber(v as number),
    },
  ];

  const industries = Array.from(new Set(rankingData.map(d => d.industry)));
  const displayData = activeTab === 'enterprise' ? rankingData : industryData();
  const columns = activeTab === 'enterprise' ? enterpriseColumns : industryColumns;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">履约率排行榜</h1>
            <p className="text-slate-500 mt-1">查看各企业和行业履约情况排名</p>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex rounded-lg bg-slate-100 p-1">
            <button
              onClick={() => setActiveTab('enterprise')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'enterprise' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              企业排行
            </button>
            <button
              onClick={() => setActiveTab('industry')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'industry' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              行业排行
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-slate-500" />
            <select
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="all">全部行业</option>
              {industries.map(industry => (
                <option key={industry} value={industry}>{industry}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="h-5 w-5 text-amber-500" />
            <h3 className="text-lg font-semibold text-slate-800">
              {activeTab === 'enterprise' ? '企业履约率排行榜' : '行业履约率排行榜'}
            </h3>
          </div>
          <DataTable
            columns={columns}
            data={displayData}
            loading={loading}
            pageSize={10}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <Trophy className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-emerald-700">履约率冠军</p>
                <p className="font-bold text-emerald-900">{rankingData[0]?.name || '-'}</p>
              </div>
            </div>
            <p className="text-2xl font-bold text-emerald-600">{rankingData[0]?.complianceRate?.toFixed(2) || 0}%</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                <Trophy className="h-5 w-5 text-slate-600" />
              </div>
              <div>
                <p className="text-sm text-slate-700">平均履约率</p>
                <p className="font-bold text-slate-900">全行业平均</p>
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-600">
              {rankingData.length > 0
                ? (rankingData.reduce((sum, r) => sum + r.complianceRate, 0) / rankingData.length).toFixed(2)
                : 0}%
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
                <Trophy className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-amber-700">需关注</p>
                <p className="font-bold text-amber-900">履约率低于95%</p>
              </div>
            </div>
            <p className="text-2xl font-bold text-amber-600">
              {rankingData.filter(r => r.complianceRate < 95).length} 家
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
