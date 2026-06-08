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
    verification: { name: '碳排放核查报告凭证', prefix: 'verification' },
    trade: { name: '交易合同凭证', prefix: 'contract' },
    quota: { name: '配额分配凭证', prefix: 'quota' },
    settlement: { name: '日清算凭证', prefix: 'settlement' },
    finance: { name: '日清算凭证', prefix: 'settlement' },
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
        fileName = `碳排放数据填报凭证-${emission.enterpriseName}-${emission.year}年度.pdf`;
      }
      break;
    case 'verification':
      voucherContent = dataStore.verificationReports.find(v => v.id === notification.relatedId);
      if (voucherContent) {
        const verification = voucherContent as { enterpriseName: string; year: number };
        fileName = `碳排放核查报告凭证-${verification.enterpriseName}-${verification.year}年度.pdf`;
      }
      break;
    case 'trade':
      const contract = dataStore.tradeContracts.find(c => c.id === notification.relatedId);
      if (contract) {
        voucherContent = {
          ...contract,
          contractNo: contract.contractNo,
          buyerName: contract.buyerName,
          sellerName: contract.sellerName,
          price: contract.price,
          quantity: contract.quantity,
          totalAmount: contract.totalAmount,
          fee: contract.fee,
          buyerFee: contract.buyerFee,
          sellerFee: contract.sellerFee,
          totalFee: contract.totalFee,
          status: contract.status,
          deliveryDate: contract.deliveryDate,
          createdAt: contract.createdAt,
        };
        fileName = `交易合同凭证-${contract.contractNo}.pdf`;
      }
      break;
    case 'quota':
      voucherContent = dataStore.quotas.find(q => q.id === notification.relatedId);
      if (voucherContent) {
        const quota = voucherContent as { enterpriseName: string; year: number };
        fileName = `配额分配凭证-${quota.enterpriseName}-${quota.year}年度.pdf`;
      }
      break;
    case 'settlement':
    case 'finance':
      if (notification.relatedId?.startsWith('set')) {
        const settlement = dataStore.settlementRecords.find(s => s.id === notification.relatedId);
        if (settlement) {
          const dayStart = new Date(settlement.date + 'T00:00:00');
          const dayEnd = new Date(settlement.date + 'T23:59:59');
          let dayContracts = dataStore.tradeContracts.filter(c => {
            const contractDate = new Date(c.createdAt);
            return contractDate >= dayStart && contractDate <= dayEnd;
          });
          
          if (notification.userRole === 'enterprise') {
            dayContracts = dayContracts.filter(c => 
              c.buyerId === notification.userId || c.sellerId === notification.userId
            );
          }
          
          const contracts = dayContracts.map(c => ({
            contractNo: c.contractNo,
            buyerName: c.buyerName,
            sellerName: c.sellerName,
            quantity: c.quantity,
            price: c.price,
            totalAmount: c.totalAmount,
            singleFee: c.fee,
            totalFee: c.totalFee,
            status: c.status,
            side: c.buyerId === notification.userId ? 'buy' : c.sellerId === notification.userId ? 'sell' : undefined,
          }));
          
          voucherContent = {
            ...settlement,
            contracts,
            totalTrades: dayContracts.length,
            totalVolume: dayContracts.reduce((sum, c) => sum + c.quantity, 0),
            totalAmount: dayContracts.reduce((sum, c) => sum + c.totalAmount, 0),
            totalFee: dayContracts.reduce((sum, c) => sum + c.totalFee, 0),
          };
          fileName = `日清算凭证-${settlement.date}.pdf`;
        }
      }
      break;
    case 'monthly-report':
      const report = dataStore.monthlyReports.find(r => r.id === notification.relatedId);
      if (report) {
        voucherContent = {
          ...report,
          year: report.year,
          month: report.month,
          totalTrades: report.totalTrades,
          totalVolume: report.totalVolume,
          totalAmount: report.totalAmount,
          totalFee: report.totalFee,
          activeEnterprises: report.activeEnterprises,
          avgPrice: report.avgPrice,
          createdAt: report.createdAt,
        };
        fileName = `月度运营报表-${report.year}年${String(report.month).padStart(2, '0')}月.pdf`;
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
