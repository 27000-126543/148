import { Router, Request, Response } from 'express';
import { dataStore, generateId, formatDateTime } from '../store';
import { TradeSettings, ApiResponse, Notification } from '../../shared/types';

const router = Router();

router.get('/trade', (req: Request, res: Response<ApiResponse<TradeSettings>>) => {
  res.json({
    success: true,
    data: dataStore.tradeSettings,
  });
});

router.put('/trade', (req: Request, res: Response<ApiResponse<TradeSettings>>) => {
  const { dailyPriceLimit, feeRate, minPrice, maxPrice, operatorId, operatorName } = req.body;
  
  const oldSettings = { ...dataStore.tradeSettings };
  
  dataStore.tradeSettings = {
    ...dataStore.tradeSettings,
    dailyPriceLimit: Number(dailyPriceLimit),
    feeRate: Number(feeRate),
    minPrice: Number(minPrice),
    maxPrice: Number(maxPrice),
    updatedAt: formatDateTime(new Date()),
    updatedBy: operatorName || '系统管理员',
  };
  
  const changedFields: string[] = [];
  if (oldSettings.dailyPriceLimit !== Number(dailyPriceLimit)) {
    changedFields.push(`涨跌幅限制: ${oldSettings.dailyPriceLimit}% → ${dailyPriceLimit}%`);
  }
  if (oldSettings.feeRate !== Number(feeRate)) {
    changedFields.push(`手续费率: ${oldSettings.feeRate}% → ${feeRate}%`);
  }
  if (oldSettings.minPrice !== Number(minPrice)) {
    changedFields.push(`最低价格: ${oldSettings.minPrice}元 → ${minPrice}元`);
  }
  if (oldSettings.maxPrice !== Number(maxPrice)) {
    changedFields.push(`最高价格: ${oldSettings.maxPrice}元 → ${maxPrice}元`);
  }
  
  const operatorUsers = dataStore.users.filter(u => u.role === 'operator');
  operatorUsers.forEach(operator => {
    const notification: Notification = {
      id: generateId('n'),
      userId: operator.id,
      userRole: 'operator',
      type: 'system',
      title: '交易参数已更新',
      content: `交易参数已由${operatorName || '系统管理员'}更新。${changedFields.join('；')}。`,
      relatedId: dataStore.tradeSettings.id,
      relatedType: 'settings',
      hasVoucher: false,
      isRead: false,
      createdAt: formatDateTime(new Date()),
    };
    dataStore.notifications.unshift(notification);
  });
  
  res.json({
    success: true,
    data: dataStore.tradeSettings,
    message: '交易参数更新成功',
  });
});

export default router;
