import { Router, Request, Response } from 'express';
import { dataStore, generateId, formatDateTime } from '../store';
import { TradeOrder, ApiResponse, Notification, TradeContract } from '../../shared/types';
import { matchOrders } from '../services/matchingEngine';

const router = Router();

router.get('/', (req: Request, res: Response<ApiResponse<TradeOrder[]>>) => {
  const { enterpriseId, type, status, date } = req.query;
  
  let data = [...dataStore.tradeOrders];
  
  if (enterpriseId) {
    data = data.filter(o => o.enterpriseId === enterpriseId);
  }
  if (type) {
    data = data.filter(o => o.type === type);
  }
  if (status) {
    data = data.filter(o => o.status === status);
  }
  if (date) {
    data = data.filter(o => o.createdAt.startsWith(date as string));
  }
  
  data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  res.json({
    success: true,
    data,
  });
});

router.get('/:id', (req: Request, res: Response<ApiResponse<TradeOrder>>) => {
  const { id } = req.params;
  const order = dataStore.tradeOrders.find(o => o.id === id);
  
  if (!order) {
    return res.json({
      success: false,
      error: '委托不存在',
    });
  }
  
  res.json({
    success: true,
    data: order,
  });
});

router.post('/', (req: Request, res: Response<ApiResponse<TradeOrder>>) => {
  const { enterpriseId, enterpriseName, type, price, quantity, deliveryDate } = req.body;
  
  const settings = dataStore.tradeSettings;
  const currentPrice = dataStore.marketTicker.currentPrice;
  const limitUp = currentPrice * (1 + settings.dailyPriceLimit / 100);
  const limitDown = currentPrice * (1 - settings.dailyPriceLimit / 100);
  
  if (Number(price) > limitUp || Number(price) < limitDown) {
    return res.json({
      success: false,
      error: `价格超出涨跌幅限制，当前价格${currentPrice.toFixed(2)}元，涨跌幅${settings.dailyPriceLimit}%，价格范围${limitDown.toFixed(2)}-${limitUp.toFixed(2)}元`,
    });
  }
  
  if (Number(price) < settings.minPrice || Number(price) > settings.maxPrice) {
    return res.json({
      success: false,
      error: `价格超出允许范围，允许范围${settings.minPrice}-${settings.maxPrice}元`,
    });
  }
  
  const order: TradeOrder = {
    id: generateId('ord'),
    enterpriseId,
    enterpriseName,
    type,
    price: Number(price),
    quantity: Number(quantity),
    deliveryDate,
    status: 'pending',
    createdAt: formatDateTime(new Date()),
  };
  
  dataStore.tradeOrders.unshift(order);
  
  const notification: Notification = {
    id: generateId('n'),
    userId: enterpriseId,
    userRole: 'enterprise',
    type: 'trade',
    title: '交易委托已提交',
    content: `您的${type === 'buy' ? '买入' : '卖出'}委托已提交，委托价格${Number(price).toFixed(2)}元/吨，数量${Number(quantity).toLocaleString()}吨，交割日期${deliveryDate}。`,
    relatedId: order.id,
    relatedType: 'order',
    hasVoucher: false,
    isRead: false,
    createdAt: formatDateTime(new Date()),
  };
  dataStore.notifications.unshift(notification);
  
  setTimeout(() => matchOrders(), 100);
  
  res.json({
    success: true,
    data: order,
    message: '委托提交成功',
  });
});

router.put('/:id/cancel', (req: Request, res: Response<ApiResponse<TradeOrder>>) => {
  const { id } = req.params;
  
  const orderIndex = dataStore.tradeOrders.findIndex(o => o.id === id);
  if (orderIndex < 0) {
    return res.json({
      success: false,
      error: '委托不存在',
    });
  }
  
  const order = dataStore.tradeOrders[orderIndex];
  if (order.status !== 'pending') {
    return res.json({
      success: false,
      error: '只能撤销待撮合的委托',
    });
  }
  
  order.status = 'cancelled';
  
  const notification: Notification = {
    id: generateId('n'),
    userId: order.enterpriseId,
    userRole: 'enterprise',
    type: 'trade',
    title: '委托已撤销',
    content: `您的${order.type === 'buy' ? '买入' : '卖出'}委托（ID: ${id}）已成功撤销。`,
    relatedId: order.id,
    relatedType: 'order',
    hasVoucher: false,
    isRead: false,
    createdAt: formatDateTime(new Date()),
  };
  dataStore.notifications.unshift(notification);
  
  res.json({
    success: true,
    data: order,
    message: '委托撤销成功',
  });
});

router.post('/match', (req: Request, res: Response<ApiResponse<TradeContract[]>>) => {
  const contracts = matchOrders();
  
  res.json({
    success: true,
    data: contracts,
    message: `撮合完成，共生成${contracts.length}份合同`,
  });
});

export default router;
