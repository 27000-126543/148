import { Router, Request, Response } from 'express';
import { dataStore, generateId, formatDateTime } from '../store';
import { Quota, ApiResponse, Notification } from '../../shared/types';
import { calculateQuota } from '../services/matchingEngine';

const router = Router();

router.get('/', (req: Request, res: Response<ApiResponse<Quota[]>>) => {
  const { enterpriseId, year, industry } = req.query;
  
  let data = [...dataStore.quotas];
  
  if (enterpriseId) {
    data = data.filter(q => q.enterpriseId === enterpriseId);
  }
  if (year) {
    data = data.filter(q => q.year === Number(year));
  }
  if (industry) {
    data = data.filter(q => q.industry === industry);
  }
  
  data.sort((a, b) => b.year - a.year);
  
  res.json({
    success: true,
    data,
  });
});

router.get('/calculate', (req: Request, res: Response<ApiResponse<Quota>>) => {
  const { emissionDataId } = req.query;
  
  const emission = dataStore.emissionData.find(e => e.id === emissionDataId);
  if (!emission) {
    return res.json({
      success: false,
      error: '碳排放数据不存在',
    });
  }
  
  const quota = calculateQuota(emission);
  
  res.json({
    success: true,
    data: quota!,
    message: '配额计算成功',
  });
});

router.get('/:id', (req: Request, res: Response<ApiResponse<Quota>>) => {
  const { id } = req.params;
  const quota = dataStore.quotas.find(q => q.id === id);
  
  if (!quota) {
    return res.json({
      success: false,
      error: '配额不存在',
    });
  }
  
  res.json({
    success: true,
    data: quota,
  });
});

router.put('/:id/factor', (req: Request, res: Response<ApiResponse<Quota>>) => {
  const { id } = req.params;
  const { allocationFactor } = req.body;
  
  const quotaIndex = dataStore.quotas.findIndex(q => q.id === id);
  if (quotaIndex < 0) {
    return res.json({
      success: false,
      error: '配额不存在',
    });
  }
  
  const quota = dataStore.quotas[quotaIndex];
  const oldFinalQuota = quota.finalQuota;
  const oldSurplus = quota.surplus;
  
  quota.allocationFactor = Number(allocationFactor);
  quota.finalQuota = quota.baseQuota * quota.allocationFactor;
  quota.surplus = quota.finalQuota - quota.actualEmission;
  quota.status = 'adjusted';
  
  const notification: Notification = {
    id: generateId('n'),
    userId: quota.enterpriseId,
    userRole: 'enterprise',
    type: 'quota',
    title: '配额已调整',
    content: `贵公司${quota.year}年度配额分配因子已调整为${allocationFactor}，最终配额从${oldFinalQuota.toLocaleString()}吨调整为${quota.finalQuota.toLocaleString()}吨，${quota.surplus >= 0 ? '盈余' : '缺口'}${Math.abs(quota.surplus).toLocaleString()}吨。`,
    relatedId: quota.id,
    relatedType: 'quota',
    hasVoucher: true,
    voucherUrl: `/vouchers/quota-adjust-${quota.id}.pdf`,
    isRead: false,
    createdAt: formatDateTime(new Date()),
  };
  dataStore.notifications.unshift(notification);
  
  res.json({
    success: true,
    data: quota,
    message: '配额分配因子调整成功',
  });
});

export default router;
