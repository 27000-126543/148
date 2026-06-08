import React, { useState, useEffect } from 'react';
import { Layout, MessageModal } from '@/components';
import { useAuth, useAppStore } from '@/store';
import { emissionAPI, notificationAPI } from '@/api';
import { industryBenchmarks } from '../../../shared/mockData';
import { EmissionData } from '../../../shared/types';
import { FileText, AlertTriangle, CheckCircle, Building2, Calculator } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function EmissionForm() {
  const { user } = useAuth();
  const { fetchNotifications } = useAppStore();
  const [formData, setFormData] = useState({
    year: new Date().getFullYear() - 1,
    industry: '',
    outputValue: '',
    scope1: '',
    scope2: '',
    scope3: '',
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [existingData, setExistingData] = useState<EmissionData | null>(null);

  useEffect(() => {
    const loadExisting = async () => {
      if (user?.id) {
        const list = await emissionAPI.getList({ enterpriseId: user.id, year: formData.year });
        if (list.length > 0) {
          setExistingData(list[0]);
          setFormData({
            year: list[0].year,
            industry: list[0].industry,
            outputValue: String(list[0].outputValue),
            scope1: String(list[0].scope1),
            scope2: String(list[0].scope2),
            scope3: String(list[0].scope3),
          });
        }
      }
    };
    loadExisting();
  }, [user?.id, formData.year]);

  const scope1 = parseFloat(formData.scope1) || 0;
  const scope2 = parseFloat(formData.scope2) || 0;
  const scope3 = parseFloat(formData.scope3) || 0;
  const outputValue = parseFloat(formData.outputValue) || 1;
  const totalEmission = scope1 + scope2 + scope3;
  const carbonIntensity = outputValue > 0 ? totalEmission / outputValue / 10000 : 0;
  const benchmark = industryBenchmarks.find(b => b.industry === formData.industry);
  const benchmarkDiff = benchmark ? ((carbonIntensity - benchmark.benchmarkValue) / benchmark.benchmarkValue * 100) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const result = await emissionAPI.create({
        enterpriseId: user?.id || '',
        enterpriseName: user?.company || '',
        year: formData.year,
        industry: formData.industry,
        scope1,
        scope2,
        scope3,
        outputValue,
      });
      setExistingData(result);
      await fetchNotifications();
      setShowSuccess(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">碳排放填报</h1>
          <p className="text-slate-500 mt-1">请准确填写年度碳排放数据</p>
        </div>

        {existingData && existingData.status !== 'draft' && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
            <div>
              <p className="font-medium text-amber-800">数据已提交</p>
              <p className="text-sm text-amber-700">该年度数据已{existingData.status === 'verified' ? '核查完成' : '提交等待核查'}，如需修改请联系管理员</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-emerald-600" /> 基本信息
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">年度</label>
                <select
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  {[2024, 2023, 2022, 2021, 2020].map(year => (
                    <option key={year} value={year}>{year}年</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">行业</label>
                <select
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">请选择行业</option>
                  {industryBenchmarks.map(b => (
                    <option key={b.industry} value={b.industry}>{b.industry}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">产值(万元)</label>
                <input
                  type="number"
                  name="outputValue"
                  value={formData.outputValue}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="请输入年度产值"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <FileText className="h-5 w-5 text-emerald-600" /> 排放数据(吨CO₂)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  范围1排放
                  <span className="text-slate-400 font-normal ml-1">(直接排放)</span>
                </label>
                <input
                  type="number"
                  name="scope1"
                  value={formData.scope1}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="请输入"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  范围2排放
                  <span className="text-slate-400 font-normal ml-1">(间接排放-电力)</span>
                </label>
                <input
                  type="number"
                  name="scope2"
                  value={formData.scope2}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="请输入"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  范围3排放
                  <span className="text-slate-400 font-normal ml-1">(其他间接)</span>
                </label>
                <input
                  type="number"
                  name="scope3"
                  value={formData.scope3}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="请输入"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 space-y-4">
            <h3 className="text-lg font-semibold text-emerald-800 flex items-center gap-2">
              <Calculator className="h-5 w-5" /> 实时计算结果
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-slate-500">总排放量(吨)</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{formatNumber(totalEmission)}</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-slate-500">碳排放强度(吨CO₂/万元产值)</p>
                <p className="text-2xl font-bold text-slate-800 mt-1">{carbonIntensity.toFixed(4)}</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-slate-500">行业基准值对比</p>
                {benchmark ? (
                  <div>
                    <p className={`text-2xl font-bold mt-1 ${benchmarkDiff <= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {benchmarkDiff <= 0 ? '↓' : '↑'} {Math.abs(benchmarkDiff).toFixed(2)}%
                    </p>
                    <p className="text-xs text-slate-500">基准值: {benchmark.benchmarkValue} 吨CO₂/万元</p>
                  </div>
                ) : (
                  <p className="text-slate-400">请选择行业</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
            >
              保存草稿
            </button>
            <button
              type="submit"
              disabled={submitting || !formData.industry || !formData.outputValue || totalEmission === 0}
              className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              <CheckCircle className="h-4 w-4" />
              {submitting ? '提交中...' : '提交审核'}
            </button>
          </div>
        </form>
      </div>

      <MessageModal
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        type="success"
        title="提交成功"
        content="碳排放数据已成功提交，等待核查机构审核。审核完成后将通过消息通知您。"
      />
    </Layout>
  );
}
