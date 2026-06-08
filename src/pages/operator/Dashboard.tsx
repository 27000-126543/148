import React, { useState, useEffect, useRef } from 'react';
import { Layout, StatCard, DataTable, StatusBadge, NumberScroll } from '@/components';
import * as echarts from 'echarts';
import { useAuth } from '@/store';
import { contractAPI, marketAPI, orderAPI } from '@/api';
import { TradeContract, MarketTicker, KLineData, TradeOrder } from '../../../shared/types';
import { TrendingUp, TrendingDown, DollarSign, Users, BarChart3, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function OperatorDashboard() {
  const { user } = useAuth();
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const [contracts, setContracts] = useState<TradeContract[]>([]);
  const [ticker, setTicker] = useState<MarketTicker | null>(null);
  const [klineData, setKlineData] = useState<KLineData[]>([]);
  const [pendingOrders, setPendingOrders] = useState<TradeOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const [contractsData, tickerData, klineDataResult, pendingOrdersData] = await Promise.all([
        contractAPI.getList(),
        marketAPI.getTicker(),
        marketAPI.getKLine(),
        orderAPI.getList({ status: 'pending' }),
      ]);
      setContracts(contractsData.slice(0, 10));
      setTicker(tickerData);
      setKlineData(klineDataResult);
      setPendingOrders(pendingOrdersData);
      setLoading(false);
    };
    loadData();
  }, []);

  useEffect(() => {
    if (chartRef.current && klineData.length > 0) {
      chartInstance.current = echarts.init(chartRef.current);
      
      chartInstance.current.setOption({
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'cross' },
        },
        grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
        xAxis: {
          type: 'category',
          data: klineData.map(d => d.time),
          axisLine: { lineStyle: { color: '#888' } },
        },
        yAxis: {
          type: 'value',
          scale: true,
          axisLine: { lineStyle: { color: '#888' } },
          splitLine: { lineStyle: { color: '#eee' } },
        },
        dataZoom: [
          { type: 'inside', start: 50, end: 100 },
          { show: true, type: 'slider', bottom: '10%', start: 50, end: 100, height: 20 },
        ],
        series: [{
          type: 'candlestick',
          data: klineData.map(d => [d.open, d.close, d.low, d.high]),
          itemStyle: {
            color: '#ef4444',
            color0: '#10b981',
            borderColor: '#ef4444',
            borderColor0: '#10b981',
          },
        }],
      });
    }
    return () => chartInstance.current?.dispose();
  }, [klineData]);

  const todayVolume = contracts.reduce((sum, c) => sum + c.quantity, 0);
  const todayAmount = contracts.reduce((sum, c) => sum + c.totalAmount, 0);
  const todayFee = contracts.reduce((sum, c) => sum + c.fee, 0);
  const activeEnterprises = new Set([...contracts.map(c => c.buyerId), ...contracts.map(c => c.sellerId)]).size;

  const contractColumns = [
    { key: 'contractNo', title: '合同编号' },
    { key: 'buyerName', title: '买方' },
    { key: 'sellerName', title: '卖方' },
    { key: 'price', title: '价格(元/吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'quantity', title: '数量(吨)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'totalAmount', title: '金额(元)', render: (v: unknown) => formatNumber(v as number) },
    { key: 'status', title: '状态', render: (v: unknown) => <StatusBadge status={v as TradeContract['status']} /> },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">交易所运营控制台</h1>
            <p className="text-slate-500 mt-1">欢迎回来，{user?.name} · 碳交易所</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="今日交易量(吨)"
            value={<NumberScroll value={todayVolume} format />}
            icon={TrendingUp}
            color="blue"
            trend={8.5}
            trendLabel="较昨日"
          />
          <StatCard
            title="今日交易额(元)"
            value={<NumberScroll value={todayAmount} format />}
            icon={DollarSign}
            color="emerald"
            trend={12.3}
            trendLabel="较昨日"
          />
          <StatCard
            title="手续费收入(元)"
            value={<NumberScroll value={todayFee} format />}
            icon={BarChart3}
            color="amber"
            trend={5.8}
            trendLabel="较昨日"
          />
          <StatCard
            title="活跃企业数"
            value={<NumberScroll value={activeEnterprises} format />}
            icon={Users}
            color="purple"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">价格走势(K线图)</h3>
              {ticker && (
                <div className="flex items-center gap-4">
                  <span className="text-2xl font-bold text-slate-800">¥ {ticker.currentPrice.toFixed(2)}</span>
                  <span className={`text-lg font-medium ${ticker.changePercent >= 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                    {ticker.changePercent >= 0 ? <ArrowUpRight className="h-5 w-5 inline" /> : <ArrowDownRight className="h-5 w-5 inline" />}
                    {ticker.changePercent >= 0 ? '+' : ''}{ticker.changePercent.toFixed(2)}%
                  </span>
                </div>
              )}
            </div>
            <div ref={chartRef} className="h-80" />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">待撮合委托</h3>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {pendingOrders.slice(0, 8).map(order => (
                <div key={order.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{order.enterpriseName}</p>
                    <p className="text-xs text-slate-500">{order.deliveryDate}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-medium ${order.type === 'buy' ? 'text-red-600' : 'text-emerald-600'}`}>
                      {order.type === 'buy' ? '买入' : '卖出'} {formatNumber(order.quantity)}吨
                    </p>
                    <p className="text-xs text-slate-600">¥ {order.price.toFixed(2)}/吨</p>
                  </div>
                </div>
              ))}
              {pendingOrders.length === 0 && (
                <p className="text-center text-slate-400 py-8">暂无待撮合委托</p>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800">最近成交记录</h3>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              实时更新中
            </div>
          </div>
          <DataTable<TradeContract> columns={contractColumns} data={contracts} loading={loading} pageSize={5} />
        </div>
      </div>
    </Layout>
  );
}
