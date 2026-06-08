import { Router, Request, Response } from 'express';
import { dataStore } from '../store';
import { ApiResponse, MarketTicker, KLineData, OrderBook } from '../../shared/types';
import { updateMarketTicker } from '../services/matchingEngine';

const router = Router();

router.get('/ticker', (req: Request, res: Response<ApiResponse<MarketTicker>>) => {
  const autoUpdate = req.query.autoUpdate === 'true';
  
  if (autoUpdate) {
    updateMarketTicker();
  }
  
  res.json({
    success: true,
    data: dataStore.marketTicker,
  });
});

router.get('/kline', (req: Request, res: Response<ApiResponse<KLineData[]>>) => {
  const { period = 'day', count = '30' } = req.query;
  
  let data = [...dataStore.klineData];
  
  if (Number(count) < data.length) {
    data = data.slice(-Number(count));
  }
  
  res.json({
    success: true,
    data,
  });
});

router.get('/orderbook', (req: Request, res: Response<ApiResponse<OrderBook>>) => {
  const { depth = '5' } = req.query;
  
  const orderBook: OrderBook = {
    bids: dataStore.orderBook.bids.slice(0, Number(depth)),
    asks: dataStore.orderBook.asks.slice(0, Number(depth)),
  };
  
  res.json({
    success: true,
    data: orderBook,
  });
});

router.get('/trades', (req: Request, res: Response) => {
  const trades = dataStore.tradeContracts
    .filter(c => c.status !== 'locked')
    .map(c => ({
      id: c.id,
      price: c.price,
      quantity: c.quantity,
      amount: c.totalAmount,
      time: c.createdAt,
    }))
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 50);
  
  res.json({
    success: true,
    data: trades,
  });
});

export default router;
