import { Router, Request, Response } from 'express';
import { dataStore, generateId, formatDateTime } from '../store';
import { TradeOrder, ApiResponse, Notification, TradeContract, Account } from '../../shared/types';
import { matchOrders, getOrCreateAccount, updateAccountBalance, createAccountTransaction } from '../services/matchingEngine';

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
  const orderPrice = Number(price);
  const orderQuantity = Number(quantity);
  const totalAmount = orderPrice * orderQuantity;
  const fee = totalAmount * (settings.feeRate / 100);
  
  if (orderPrice > limitUp || orderPrice < limitDown) {
    return res.json({
      success: false,
      error: `价格超出涨跌幅限制，当前价格${currentPrice.toFixed(2)}元，涨跌幅${settings.dailyPriceLimit}%，价格范围${limitDown.toFixed(2)}-${limitUp.toFixed(2)}元`,
    });
  }
  
  if (orderPrice < settings.minPrice || orderPrice > settings.maxPrice) {
    return res.json({
      success: false,
      error: `价格超出允许范围，允许范围${settings.minPrice}-${settings.maxPrice}元`,
    });
  }
  
  const account = getOrCreateAccount(enterpriseId, enterpriseName);
  
  if (type === 'buy') {
    const requiredAmount = totalAmount + fee;
    if (account.balance < requiredAmount) {
      return res.json({
        success: false,
        error: `账户余额不足，需要${requiredAmount.toLocaleString()}元，当前余额${account.balance.toLocaleString()}元`,
      });
    }
    
    updateAccountBalance(
      enterpriseId, enterpriseName,
      -requiredAmount, requiredAmount,
      0, 0
    );
    
    createAccountTransaction(
      account.id, enterpriseId, 'freeze',
      totalAmount,
      `委托买入配额${orderQuantity.toLocaleString()}吨，单价${orderPrice.toFixed(2)}元，冻结交易资金${totalAmount.toLocaleString()}元`,
      undefined, undefined, orderQuantity
    );
    createAccountTransaction(
      account.id, enterpriseId, 'freeze',
      fee,
      `委托买入配额，冻结手续费${fee.toFixed(2)}元（${settings.feeRate}%）`,
      undefined
    );
  } else if (type === 'sell') {
    const availableQuota = account.quotaBalance - account.frozenQuota;
    if (availableQuota < orderQuantity) {
      return res.json({
        success: false,
        error: `可用配额不足，需要${orderQuantity.toLocaleString()}吨，当前可用配额${availableQuota.toLocaleString()}吨`,
      });
    }
    
    updateAccountBalance(
      enterpriseId, enterpriseName,
      0, 0,
      0, orderQuantity
    );
    
    createAccountTransaction(
      account.id, enterpriseId, 'freeze',
      0,
      `委托卖出配额${orderQuantity.toLocaleString()}吨，冻结配额`,
      undefined, undefined, orderQuantity
    );
  }
  
  const order: TradeOrder = {
    id: generateId('ord'),
    enterpriseId,
    enterpriseName,
    type,
    price: orderPrice,
    quantity: orderQuantity,
    deliveryDate,
    status: 'pending',
    createdAt: formatDateTime(new Date()),
    frozenAmount: type === 'buy' ? totalAmount : 0,
    frozenFee: type === 'buy' ? fee : 0,
  };
  
  dataStore.tradeOrders.unshift(order);
  
  const notification: Notification = {
    id: generateId('n'),
    userId: enterpriseId,
    userRole: 'enterprise',
    type: 'trade',
    title: '交易委托已提交',
    content: `您的${type === 'buy' ? '买入' : '卖出'}委托已提交，委托价格${orderPrice.toFixed(2)}元/吨，数量${orderQuantity.toLocaleString()}吨，交割日期${deliveryDate}。${type === 'sell' ? '配额已冻结等待撮合。' : '资金已冻结等待撮合。'}`,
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
  
  const settings = dataStore.tradeSettings;
  const totalAmount = order.price * order.quantity;
  const fee = totalAmount * (settings.feeRate / 100);
  const account = getOrCreateAccount(order.enterpriseId, order.enterpriseName);
  
  if (order.type === 'buy') {
    const frozenAmount = totalAmount + fee;
    updateAccountBalance(
      order.enterpriseId, order.enterpriseName,
      frozenAmount, -frozenAmount,
      0, 0
    );
    
    createAccountTransaction(
      account.id, order.enterpriseId, 'unfreeze',
      totalAmount,
      `撤销买入委托，解冻交易资金`,
      undefined, order.id, order.quantity
    );
    createAccountTransaction(
      account.id, order.enterpriseId, 'unfreeze',
      fee,
      `撤销买入委托，解冻手续费`,
      undefined, order.id
    );
  } else if (order.type === 'sell') {
    const frozenQuota = Math.min(order.quantity, account.frozenQuota);
    updateAccountBalance(
      order.enterpriseId, order.enterpriseName,
      0, 0,
      0, -frozenQuota
    );
    
    createAccountTransaction(
      account.id, order.enterpriseId, 'unfreeze',
      0,
      `撤销卖出委托，解冻配额${frozenQuota.toLocaleString()}吨`,
      undefined, order.id, frozenQuota
    );
  }
  
  order.status = 'cancelled';
  
  const notification: Notification = {
    id: generateId('n'),
    userId: order.enterpriseId,
    userRole: 'enterprise',
    type: 'trade',
    title: '委托已撤销',
    content: `您的${order.type === 'buy' ? '买入' : '卖出'}委托（ID: ${id}）已成功撤销，${order.type === 'buy' ? '冻结资金' : '冻结配额'}已解冻。`,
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
