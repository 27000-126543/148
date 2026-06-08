import { Router, Request, Response } from 'express';
import { dataStore, formatDateTime } from '../store';
import { Notification, ApiResponse } from '../../shared/types';

const router = Router();

router.get('/', (req: Request, res: Response<ApiResponse<Notification[]>>) => {
  const { userId, userRole, type, isRead } = req.query;
  
  let data = [...dataStore.notifications];
  
  if (userId) {
    data = data.filter(n => n.userId === userId);
  }
  if (userRole) {
    data = data.filter(n => n.userRole === userRole);
  }
  if (type) {
    data = data.filter(n => n.type === type);
  }
  if (isRead !== undefined) {
    data = data.filter(n => n.isRead === (isRead === 'true'));
  }
  
  data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  res.json({
    success: true,
    data,
  });
});

router.get('/unread-count', (req: Request, res: Response<ApiResponse<{ count: number }>>) => {
  const { userId, userRole } = req.query;
  
  let data = [...dataStore.notifications];
  
  if (userId) {
    data = data.filter(n => n.userId === userId);
  }
  if (userRole) {
    data = data.filter(n => n.userRole === userRole);
  }
  
  const count = data.filter(n => !n.isRead).length;
  
  res.json({
    success: true,
    data: { count },
  });
});

router.put('/:id/read', (req: Request, res: Response<ApiResponse<Notification>>) => {
  const { id } = req.params;
  
  const notificationIndex = dataStore.notifications.findIndex(n => n.id === id);
  if (notificationIndex < 0) {
    return res.json({
      success: false,
      error: '消息不存在',
    });
  }
  
  dataStore.notifications[notificationIndex].isRead = true;
  
  res.json({
    success: true,
    data: dataStore.notifications[notificationIndex],
    message: '消息已标记为已读',
  });
});

router.put('/read-all', (req: Request, res: Response<ApiResponse<{ updated: number }>>) => {
  const { userId, userRole } = req.body;
  
  let updated = 0;
  
  dataStore.notifications.forEach((n, index) => {
    const matchUserId = !userId || n.userId === userId;
    const matchUserRole = !userRole || n.userRole === userRole;
    
    if (matchUserId && matchUserRole && !n.isRead) {
      dataStore.notifications[index].isRead = true;
      updated++;
    }
  });
  
  res.json({
    success: true,
    data: { updated },
    message: `已标记${updated}条消息为已读`,
  });
});

router.get('/:id/voucher', (req: Request, res: Response<ApiResponse<{ downloadUrl: string; fileName: string; voucherType: string; voucherTypeName: string; content: unknown }>>) => {
  const { id } = req.params;
  
  const notification = dataStore.notifications.find(n => n.id === id);
  if (!notification) {
    return res.json({
      success: false,
      error: '消息不存在',
    } as ApiResponse<null>);
  }
  
  if (!notification.hasVoucher) {
    return res.json({
      success: false,
      error: '该消息无凭证可下载',
    } as ApiResponse<null>);
  }

  const voucherTypeMap: Record<string, { name: string; prefix: string }> = {
    emission: { name: '碳排放数据填报凭证', prefix: 'emission' },
    verification: { name: '核查报告凭证', prefix: 'verification' },
    trade: { name: '交易合同凭证', prefix: 'contract' },
    quota: { name: '配额分配凭证', prefix: 'quota' },
    finance: { name: '清算结算凭证', prefix: 'settlement' },
    'monthly-report': { name: '月度运营报表', prefix: 'monthly-report' },
  };

  const typeInfo = voucherTypeMap[notification.relatedType] || { name: '业务凭证', prefix: 'voucher' };
  let voucherContent: unknown = null;
  let fileName = `${typeInfo.prefix}-${notification.relatedId}.pdf`;

  switch (notification.relatedType) {
    case 'emission':
      voucherContent = dataStore.emissionData.find(e => e.id === notification.relatedId);
      if (voucherContent) {
        const emission = voucherContent as { enterpriseName: string; year: number };
        fileName = `碳排放填报凭证-${emission.enterpriseName}-${emission.year}.pdf`;
      }
      break;
    case 'verification':
      voucherContent = dataStore.verificationReports.find(v => v.id === notification.relatedId);
      if (voucherContent) {
        const verification = voucherContent as { enterpriseName: string; year: number };
        fileName = `核查报告凭证-${verification.enterpriseName}-${verification.year}.pdf`;
      }
      break;
    case 'trade':
      voucherContent = dataStore.tradeContracts.find(c => c.id === notification.relatedId);
      if (voucherContent) {
        const contract = voucherContent as { contractNo: string };
        fileName = `交易合同-${contract.contractNo}.pdf`;
      }
      break;
    case 'quota':
      voucherContent = dataStore.quotas.find(q => q.id === notification.relatedId);
      if (voucherContent) {
        const quota = voucherContent as { enterpriseName: string; year: number };
        fileName = `配额分配凭证-${quota.enterpriseName}-${quota.year}.pdf`;
      }
      break;
    case 'finance':
      if (notification.relatedId?.startsWith('set')) {
        voucherContent = dataStore.settlementRecords.find(s => s.id === notification.relatedId);
        if (voucherContent) {
          const settlement = voucherContent as { date: string };
          fileName = `日清算凭证-${settlement.date}.pdf`;
        }
      }
      break;
    case 'monthly-report':
      voucherContent = dataStore.monthlyReports.find(r => r.id === notification.relatedId);
      if (voucherContent) {
        const report = voucherContent as { year: number; month: number };
        fileName = `月度运营报表-${report.year}年${report.month}月.pdf`;
      }
      break;
  }
  
  res.json({
    success: true,
    data: {
      downloadUrl: notification.voucherUrl || `/api/vouchers/${fileName}`,
      fileName,
      voucherType: notification.relatedType,
      voucherTypeName: typeInfo.name,
      content: voucherContent,
    },
    message: '凭证信息获取成功',
  });
});

export default router;
