import React, { useState, useEffect, useRef } from 'react';
import { Layout } from '@/components';
import * as echarts from 'echarts';
import { supervisorAPI } from '@/api';
import { HeatmapData } from '../../../shared/types';
import { MapPin, Filter, Calendar } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function SupervisorHeatmap() {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const [heatmapData, setHeatmapData] = useState<HeatmapData[]>([]);
  const [selectedYear, setSelectedYear] = useState(2024);
  const [selectedIndustry, setSelectedIndustry] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const data = await supervisorAPI.getHeatmapData();
      setHeatmapData(data);
      setLoading(false);
    };
    loadData();
  }, []);

  useEffect(() => {
    if (chartRef.current && heatmapData.length > 0) {
      chartInstance.current = echarts.init(chartRef.current);
      
      const industries = Array.from(new Set(heatmapData.map(d => d.industry)));
      const regions = Array.from(new Set(heatmapData.map(d => d.region)));
      
      const filteredData = selectedIndustry === 'all' 
        ? heatmapData 
        : heatmapData.filter(d => d.industry === selectedIndustry);
      
      const maxIntensity = Math.max(...filteredData.map(d => d.intensity));
      
      chartInstance.current.setOption({
        tooltip: {
          position: 'top',
          formatter: (params: any) => {
            const data = filteredData.find(d => d.industry === params.data[1] && d.region === params.data[0]);
            if (!data) return '';
            return `
              <div style="padding: 8px;">
                <p style="font-weight: bold; margin-bottom: 4px;">${data.industry} - ${data.region}</p>
                <p>碳排放强度: ${data.intensity.toFixed(4)} 吨CO₂/万元</p>
                <p>碳排放总量: ${formatNumber(data.emission)} 吨</p>
                <p>企业数量: ${data.enterprises} 家</p>
              </div>
            `;
          },
        },
        grid: { left: '15%', right: '10%', top: '5%', bottom: '15%' },
        xAxis: {
          type: 'category',
          data: regions,
          splitArea: { show: true },
          axisLabel: { rotate: 0 },
        },
        yAxis: {
          type: 'category',
          data: industries,
          splitArea: { show: true },
        },
        visualMap: {
          min: 0,
          max: maxIntensity,
          calculable: true,
          orient: 'horizontal',
          left: 'center',
          bottom: '0%',
          inRange: {
            color: ['#d1fae5', '#6ee7b7', '#10b981', '#f59e0b', '#ef4444'],
          },
          text: ['高', '低'],
          textStyle: { color: '#64748b' },
        },
        series: [{
          type: 'heatmap',
          data: filteredData.map(d => [
            regions.indexOf(d.region),
            industries.indexOf(d.industry),
            d.intensity,
          ]),
          label: {
            show: true,
            formatter: (params: any) => params.value[2].toFixed(2),
            fontSize: 12,
          },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        }],
      });
    }
    return () => chartInstance.current?.dispose();
  }, [heatmapData, selectedIndustry]);

  const industries = Array.from(new Set(heatmapData.map(d => d.industry)));

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">碳排放强度热力图</h1>
            <p className="text-slate-500 mt-1">直观展示各行业各地区碳排放强度分布</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-slate-500" />
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              {[2024, 2023, 2022, 2021, 2020].map(year => (
                <option key={year} value={year}>{year}年</option>
              ))}
            </select>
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
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-emerald-600" /> 碳排放强度分布热力图
          </h3>
          {loading ? (
            <div className="flex items-center justify-center h-96">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent"></div>
            </div>
          ) : (
            <div ref={chartRef} className="h-[500px]" />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h4 className="font-semibold text-slate-800 mb-3">图例说明</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-4 bg-emerald-100 rounded"></div>
                <span className="text-sm text-slate-600">低碳排放强度</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-4 bg-emerald-300 rounded"></div>
                <span className="text-sm text-slate-600">中低碳排放强度</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-4 bg-emerald-500 rounded"></div>
                <span className="text-sm text-slate-600">中等碳排放强度</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-4 bg-amber-500 rounded"></div>
                <span className="text-sm text-slate-600">中高碳排放强度</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-4 bg-red-500 rounded"></div>
                <span className="text-sm text-slate-600">高碳排放强度</span>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
            <h4 className="font-semibold text-slate-800 mb-3">数据说明</h4>
            <div className="space-y-2 text-sm text-slate-600">
              <p>• 碳排放强度 = 碳排放量 / 产值，单位：吨CO₂/万元产值</p>
              <p>• 颜色越深表示该行业该地区的碳排放强度越高，减排压力越大</p>
              <p>• 悬浮鼠标可查看该区域详细数据，包括碳排放总量和企业数量</p>
              <p>• 可通过上方筛选器切换年份和行业，进行多维度数据分析</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
