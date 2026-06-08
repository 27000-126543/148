import React, { useState, useEffect, useRef } from 'react';
import { Layout, StatusBadge, NumberScroll } from '@/components';
import * as echarts from 'echarts';
import { marketAPI } from '@/api';
import { MarketTicker, KLineData, OrderBook } from '../../shared/types';
import { TrendingUp, TrendingDown, Activity, ArrowUpRight, ArrowDownRight, BarChart3, Clock } from 'lucide-react';

const formatNumber = (num: number) => num.toLocaleString('zh-CN');

export default function MarketHall() {
  const klineChartRef = useRef<HTMLDivElement>(null);
  const depthChartRef = useRef<HTMLDivElement>(null);
  const klineChartInstance = useRef<echarts.ECharts | null>(null);
  const depthChartInstance = useRef<echarts.ECharts | null>(null);
  const [ticker, setTicker] = useState<MarketTicker | null>(null);
  const [klineData, setKlineData] = useState<KLineData[]>([]);
  const [orderBook, setOrderBook] = useState<OrderBook | null>(null);
  const [trades, setTrades] = useState<Array<{ id: string; price: number; quantity: number; amount: number; time: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const [tickerData, kline, book, tradesData] = await Promise.all([
        marketAPI.getTicker(),
        marketAPI.getKLine(),
        marketAPI.getOrderBook(),
        marketAPI.getRecentTrades(),
      ]);
      setTicker(tickerData);
      setKlineData(kline);
      setOrderBook(book);
      setTrades(tradesData);
      setLoading(false);
    };
    loadData();

    const interval = setInterval(() => {
      marketAPI.getTicker().then(setTicker);
      marketAPI.getRecentTrades().then(setTrades);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (klineChartRef.current && klineData.length > 0) {
      klineChartInstance.current = echarts.init(klineChartRef.current);
      const dates = klineData.map(d => d.time);
      const values = klineData.map(d => [d.open, d.close, d.low, d.high]);
      const volumes = klineData.map(d => d.volume);
      
      klineChartInstance.current.setOption({
        tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
        grid: [{ left: '5%', right: '4%', top: '5%', height: '55%' }, { left: '5%', right: '4%', top: '68%', height: '20%' }],
        xAxis: [{ type: 'category', data: dates, scale: true, boundaryGap: false }, { type: 'category', gridIndex: 1, data: dates, scale: true, boundaryGap: false }],
        yAxis: [{ scale: true, splitArea: { show: true } }, { scale: true, gridIndex: 1, splitNumber: 2 }],
        dataZoom: [{ type: 'inside', xAxisIndex: [0, 1], start: 50, end: 100 }],
        series: [
          {
            type: 'candlestick',
            data: values,
            itemStyle: { color: '#10b981', color0: '#ef4444', borderColor: '#10b981', borderColor0: '#ef4444' },
          },
          {
            type: 'bar',
            xAxisIndex: 1,
            yAxisIndex: 1,
            data: volumes,
            itemStyle: {
              color: (params: any) => {
                const idx = params.dataIndex;
                return klineData[idx].close >= klineData[idx].open ? '#10b981' : '#ef4444';
              },
            },
          },
        ],
      });
    }
    return () => klineChartInstance.current?.dispose();
  }, [klineData]);

  useEffect(() => {
    if (depthChartRef.current && orderBook) {
      depthChartInstance.current = echarts.init(depthChartRef.current);
      const asks = orderBook.asks.slice(0, 10).reverse();
      const bids = orderBook.bids.slice(0, 10);
      const prices = [...asks.map(a => a.price), ...bids.map(b => b.price)];
      const askVolumes = asks.map(a => a.quantity);
      const bidVolumes = bids.map(b => b.quantity);
      
      depthChartInstance.current.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: '5%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
        xAxis: { type: 'category', data: prices },
        yAxis: { type: 'value', name: '数量(吨)' },
        series: [
          {
            type: 'bar',
            stack: 'total',
            name: '卖盘',
            data: [...askVolumes, ...new Array(bids.length).fill(0)],
            itemStyle: { color: '#ef4444' },
          },
          {
            type: 'bar',
            stack: 'total',
            name: '买盘',
            data: [...new Array(asks.length).fill(0), ...bidVolumes],
            itemStyle: { color: '#10b981' },
          },
        ],
      });
    }
    return () => depthChartInstance.current?.dispose();
  }, [orderBook]);

  const priceChange = ticker ? ticker.changePercent : 0;
  const isUp = priceChange >= 0;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">交易大厅</h1>
            <p className="text-slate-500 mt-1">实时市场行情与交易数据</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Activity className="h-4 w-4 text-emerald-500 animate-pulse" />
            实时行情
          </div>
        </div>

        {ticker && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-slate-500">当前价格</p>
                <Activity className="h-4 w-4 text-emerald-500" />
              </div>
              <p className={`text-3xl font-bold ${isUp ? 'text-emerald-600' : 'text-red-500'}`}>
                ¥ <NumberScroll value={ticker.currentPrice} format decimals={2} />
              </p>
              <div className={`flex items-center gap-1 mt-2 text-sm ${isUp ? 'text-emerald-600' : 'text-red-500'}`}>
                {isUp ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                {isUp ? '+' : ''}{priceChange.toFixed(2)}%
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-slate-500">今日涨幅</p>
                {isUp ? <TrendingUp className="h-4 w-4 text-emerald-500" /> : <TrendingDown className="h-4 w-4 text-red-500" />}
              </div>
              <p className={`text-3xl font-bold ${isUp ? 'text-emerald-600' : 'text-red-500'}`}>
                {isUp ? '+' : ''}{priceChange.toFixed(2)}%
              </p>
              <div className="flex items-center gap-1 mt-2 text-sm text-slate-500">
                今开: ¥{ticker.openPrice.toFixed(2)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-slate-500">最高价</p>
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-3xl font-bold text-slate-800">
                ¥ <NumberScroll value={ticker.highPrice} format decimals={2} />
              </p>
              <div className="flex items-center gap-1 mt-2 text-sm text-slate-500">
                24h成交: {formatNumber(ticker.volume)} 吨
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-slate-500">最低价</p>
                <TrendingDown className="h-4 w-4 text-red-500" />
              </div>
              <p className="text-3xl font-bold text-slate-800">
                ¥ <NumberScroll value={ticker.lowPrice} format decimals={2} />
              </p>
              <div className="flex items-center gap-1 mt-2 text-sm text-slate-500">
                成交额: ¥{formatNumber(ticker.amount)}
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-emerald-600" />
                <h3 className="text-lg font-semibold text-slate-800">K线走势图</h3>
              </div>
              <div className="flex gap-2">
                {['1天', '1周', '1月', '3月', '1年'].map(period => (
                  <button
                    key={period}
                    className={`px-3 py-1 text-sm rounded-md ${period === '1月' ? 'bg-emerald-100 text-emerald-700' : 'text-slate-600 hover:bg-slate-100'}`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>
            <div ref={klineChartRef} className="h-96" />
          </div>

          <div className="space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="h-5 w-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-slate-800">买卖盘口深度</h3>
              </div>
              <div ref={depthChartRef} className="h-48" />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="h-5 w-5 text-emerald-600" />
                <h3 className="text-lg font-semibold text-slate-800">实时成交记录</h3>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {trades.map((trade, idx) => {
                  const prevPrice = idx > 0 ? trades[idx - 1].price : trade.price;
                  const isBuy = trade.price >= prevPrice;
                  return (
                    <div key={`${trade.id}-${idx}`} className="flex items-center justify-between text-sm py-2 border-b border-slate-100 last:border-0">
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3 text-slate-400" />
                        <span className="text-slate-500">{trade.time.slice(0, 8)}</span>
                      </div>
                      <span className={`font-medium ${isBuy ? 'text-emerald-600' : 'text-red-500'}`}>
                        {isBuy ? '买入' : '卖出'}
                      </span>
                      <span className="text-slate-800 font-medium">{trade.price?.toFixed(2)}</span>
                      <span className="text-slate-600">{formatNumber(trade.quantity)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
