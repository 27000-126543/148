import { Router, Request, Response } from 'express';
import { dataStore, generateId, formatDateTime } from '../store';
import { HeatmapData, RankingData, Quota, ApiResponse, Notification } from '../../shared/types';

const router = Router();

router.get('/heatmap', (req: Request, res: Response<ApiResponse<HeatmapData[]>>) => {
  res.json({
    success: true,
    data: dataStore.heatmapData,
  });
});

router.get('/ranking', (req: Request, res: Response<ApiResponse<RankingData[]>>) => {
  const { industry } = req.query;
  
  let data = [...dataStore.rankingData];
  
  if (industry) {
    data = data.filter(r => r.industry === industry);
  }
  
  data.sort((a, b) => b.complianceRate - a.complianceRate);
  
  res.json({
    success: true,
    data,
  });
});

router.get('/quotas', (req: Request, res: Response<ApiResponse<Quota[]>>) => {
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
  
  data.sort((a, b) => b.year - a.year || b.finalQuota - a.finalQuota);
  
  res.json({
    success: true,
    data,
  });
});

router.put('/quotas/:id/adjust', (req: Request, res: Response<ApiResponse<Quota>>) => {
  const { id } = req.params;
  const { finalQuota, adjustReason } = req.body;
  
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
  
  quota.finalQuota = Number(finalQuota);
  quota.surplus = quota.finalQuota - quota.actualEmission;
  quota.status = 'adjusted';
  
  const notification: Notification = {
    id: generateId('n'),
    userId: quota.enterpriseId,
    userRole: 'enterprise',
    type: 'quota',
    title: '配额已调整',
    content: `贵公司${quota.year}年度配额已由监管部门调整，从${oldFinalQuota.toLocaleString()}吨调整为${quota.finalQuota.toLocaleString()}吨${adjustReason ? `，调整原因：${adjustReason}` : ''}。`,
    relatedId: quota.id,
    relatedType: 'quota',
    hasVoucher: true,
    voucherUrl: `/vouchers/quota-supervisor-adjust-${quota.id}.pdf`,
    isRead: false,
    createdAt: formatDateTime(new Date()),
  };
  dataStore.notifications.unshift(notification);
  
  res.json({
    success: true,
    data: quota,
    message: '配额调整成功',
  });
});

export default router;
