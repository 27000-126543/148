import React, { useState, useEffect } from 'react';
import { Layout, MessageModal, ConfirmModal } from '@/components';
import { useAuth } from '@/store';
import { verificationAPI, emissionAPI } from '@/api';
import { enterprises, industryBenchmarks } from '../../../shared/mockData';
import { EmissionData } from '../../../shared/types';
import { Upload, FileText, AlertTriangle, CheckCircle, Building2, Calculator, AlertCircle } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function VerificationUpload() {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    enterpriseId: '',
    year: new Date().getFullYear() - 1,
    verifiedEmission: '',
    reportUrl: '',
    abnormalReason: '',
  });
  const [selectedEmission, setSelectedEmission] = useState<EmissionData | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isAbnormal, setIsAbnormal] = useState(false);

  useEffect(() => {
    const loadEmission = async () => {
      if (formData.enterpriseId) {
        const list = await emissionAPI.getList({
          enterpriseId: formData.enterpriseId,
          year: formData.year,
        });
        setSelectedEmission(list[0] || null);
      } else {
        setSelectedEmission(null);
      }
    };
    loadEmission();
  }, [formData.enterpriseId, formData.year]);

  const verifiedEmission = parseFloat(formData.verifiedEmission) || 0;
  const reportedEmission = selectedEmission?.totalEmission || 0;
  const deviation = verifiedEmission - reportedEmission;
  const deviationPercent = reportedEmission > 0 ? (deviation / reportedEmission) * 100 : 0;

  useEffect(() => {
    setIsAbnormal(Math.abs(deviationPercent) > 5 || verifiedEmission <= 0);
  }, [deviationPercent, verifiedEmission]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowConfirm(true);
  };

  const confirmSubmit = async () => {
    setShowConfirm(false);
    setSubmitting(true);
    try {
      await verificationAPI.upload({
        emissionDataId: selectedEmission?.id || '',
        enterpriseId: formData.enterpriseId,
        enterpriseName: enterprises.find(e => e.id === formData.enterpriseId)?.name || '',
        verificationAgency: user?.company || '',
        year: formData.year,
        verifiedEmission,
        reportUrl: formData.reportUrl || `/reports/${Date.now()}.pdf`,
        abnormalReason: isAbnormal ? formData.abnormalReason : undefined,
      });
      setShowSuccess(true);
      setFormData({
        enterpriseId: '',
        year: new Date().getFullYear() - 1,
        verifiedEmission: '',
        reportUrl: '',
        abnormalReason: '',
      });
      setSelectedEmission(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const benchmark = industryBenchmarks.find(b => b.industry === selectedEmission?.industry);
  const carbonIntensity = selectedEmission && selectedEmission.outputValue > 0
    ? verifiedEmission / selectedEmission.outputValue / 10000
    : 0;
  const benchmarkDiff = benchmark ? ((carbonIntensity - benchmark.benchmarkValue) / benchmark.benchmarkValue * 100) : 0;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">核查报告上传</h1>
          <p className="text-slate-500 mt-1">上传企业碳排放核查报告</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-emerald-600" /> 基本信息
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">选择企业</label>
                <select
                  name="enterpriseId"
                  value={formData.enterpriseId}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">请选择企业</option>
                  {enterprises.map(e => (
                    <option key={e.id} value={e.id}>{e.name} - {e.industry}</option>
                  ))}
                </select>
              </div>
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
            </div>
          </div>

          {selectedEmission && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <FileText className="h-5 w-5 text-emerald-600" /> 企业填报数据
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="text-sm text-slate-500">行业</p>
                  <p className="font-medium text-slate-800 mt-1">{selectedEmission.industry}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="text-sm text-slate-500">产值(万元)</p>
                  <p className="font-medium text-slate-800 mt-1">{formatNumber(selectedEmission.outputValue)}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="text-sm text-slate-500">填报排放量(吨)</p>
                  <p className="font-medium text-slate-800 mt-1">{formatNumber(selectedEmission.totalEmission)}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg">
                  <p className="text-sm text-slate-500">提交时间</p>
                  <p className="font-medium text-slate-800 mt-1">{selectedEmission.submittedAt}</p>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <Upload className="h-5 w-5 text-emerald-600" /> 核查数据
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">核查排放量(吨CO₂)</label>
                <input
                  type="number"
                  name="verifiedEmission"
                  value={formData.verifiedEmission}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="请输入实际核查排放量"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">报告文件</label>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    name="reportUrl"
                    value={formData.reportUrl}
                    onChange={handleChange}
                    className="flex-1 px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="上传PDF报告"
                  />
                  <button type="button" className="px-4 py-2.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-2">
                    <Upload className="h-4 w-4" /> 上传
                  </button>
                </div>
              </div>
            </div>
          </div>

          {selectedEmission && verifiedEmission > 0 && (
            <div className={`rounded-xl border p-6 space-y-4 ${
              isAbnormal ? 'border-red-200 bg-red-50' : 'border-emerald-200 bg-emerald-50'
            }`}>
              <h3 className={`text-lg font-semibold flex items-center gap-2 ${isAbnormal ? 'text-red-800' : 'text-emerald-800'}`}>
                <Calculator className="h-5 w-5" /> 系统自动比对结果
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-slate-500">企业填报(吨)</p>
                  <p className="text-xl font-bold text-slate-800 mt-1">{formatNumber(reportedEmission)}</p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-slate-500">核查数值(吨)</p>
                  <p className="text-xl font-bold text-slate-800 mt-1">{formatNumber(verifiedEmission)}</p>
                </div>
                <div className="bg-white rounded-lg p-4">
                  <p className="text-sm text-slate-500">偏差率</p>
                  <p className={`text-xl font-bold mt-1 ${Math.abs(deviationPercent) > 5 ? 'text-red-600' : Math.abs(deviationPercent) > 2 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {deviationPercent >= 0 ? '+' : ''}{deviationPercent.toFixed(2)}%
                  </p>
                  <p className="text-xs text-slate-500">偏差量: {deviation >= 0 ? '+' : ''}{formatNumber(deviation)} 吨</p>
                </div>
              </div>

              {benchmark && (
                <div className="bg-white rounded-lg p-4 mt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">碳强度对比</span>
                    <span className={`text-sm font-medium ${benchmarkDiff <= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {carbonIntensity.toFixed(4)} 吨CO₂/万元 (行业基准: {benchmark.benchmarkValue})
                    </span>
                  </div>
                  <div className="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${benchmarkDiff <= 0 ? 'bg-emerald-500' : 'bg-red-500'}`}
                      style={{ width: `${Math.min(100, (carbonIntensity / benchmark.benchmarkValue) * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {isAbnormal && (
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-4 bg-red-100 rounded-lg">
                    <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-red-800">数据异常标记</p>
                      <p className="text-sm text-red-700">偏差率超过5%，请填写异常原因说明</p>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">异常原因说明</label>
                    <textarea
                      name="abnormalReason"
                      value={formData.abnormalReason}
                      onChange={handleChange}
                      rows={4}
                      className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      placeholder="请详细说明数据异常的原因..."
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-4">
            <button
              type="button"
              className="px-6 py-2.5 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
            >
              保存草稿
            </button>
            <button
              type="submit"
              disabled={submitting || !formData.enterpriseId || !verifiedEmission || (isAbnormal && !formData.abnormalReason)}
              className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              <CheckCircle className="h-4 w-4" />
              {submitting ? '提交中...' : '提交核查报告'}
            </button>
          </div>
        </form>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        onCancel={() => setShowConfirm(false)}
        onConfirm={confirmSubmit}
        title="确认提交核查报告"
        content={`您确定要提交 ${enterprises.find(e => e.id === formData.enterpriseId)?.name} ${formData.year}年度的核查报告吗？核查排放量: ${formatNumber(verifiedEmission)} 吨，偏差率: ${deviationPercent.toFixed(2)}%。`}
        confirmText="确认提交"
        type={isAbnormal ? 'warning' : 'success'}
      />

      <MessageModal
        isOpen={showSuccess}
        onClose={() => setShowSuccess(false)}
        type="success"
        title="提交成功"
        content="核查报告已成功提交。如数据存在异常，将由监管员进行复核。"
      />
    </Layout>
  );
}
