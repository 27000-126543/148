import { Router, Request, Response } from 'express';
import { dataStore, generateId, formatDateTime } from '../store';
import { TradeContract, ApiResponse, Notification } from '../../shared/types';

const router = Router();

router.get('/', (req: Request, res: Response<ApiResponse<TradeContract[]>>) => {
  const { buyerId, sellerId, status, date } = req.query;
  
  let data = [...dataStore.tradeContracts];
  
  if (buyerId) {
    data = data.filter(c => c.buyerId === buyerId);
  }
  if (sellerId) {
    data = data.filter(c => c.sellerId === sellerId);
  }
  if (status) {
    data = data.filter(c => c.status === status);
  }
  if (date) {
    data = data.filter(c => c.createdAt.startsWith(date as string));
  }
  
  data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  res.json({
    success: true,
    data,
  });
});

router.get('/:id', (req: Request, res: Response<ApiResponse<TradeContract>>) => {
  const { id } = req.params;
  const contract = dataStore.tradeContracts.find(c => c.id === id);
  
  if (!contract) {
    return res.json({
      success: false,
      error: '合同不存在',
    });
  }
  
  res.json({
    success: true,
    data: contract,
  });
});

router.put('/:id/status', (req: Request, res: Response<ApiResponse<TradeContract>>) => {
  const { id } = req.params;
  const { status } = req.body;
  
  const contractIndex = dataStore.tradeContracts.findIndex(c => c.id === id);
  if (contractIndex < 0) {
    return res.json({
      success: false,
      error: '合同不存在',
    });
  }
  
  const contract = dataStore.tradeContracts[contractIndex];
  const currentStatus = contract.status;
  
  const validTransitions: Record<string, string[]> = {
    locked: ['delivered'],
    delivered: ['settled'],
    settled: [],
  };
  
  if (!validTransitions[currentStatus]?.includes(status)) {
    return res.json({
      success: false,
      error: `无法从${currentStatus}状态变更为${status}状态`,
    });
  }
  
  contract.status = status;
  
  const statusText: Record<string, string> = {
    delivered: '交割完成',
    settled: '结算完成',
  };
  
  const buyerNotification: Notification = {
    id: generateId('n'),
    userId: contract.buyerId,
    userRole: 'enterprise',
    type: 'trade',
    title: `合同${statusText[status]}`,
    content: `合同（${contract.contractNo}）已${statusText[status]}，${status === 'delivered' ? '配额已转入您的账户' : '款项已完成清算'}。`,
    relatedId: contract.id,
    relatedType: 'contract',
    hasVoucher: true,
    voucherUrl: `/vouchers/contract-${status}-${contract.id}.pdf`,
    isRead: false,
    createdAt: formatDateTime(new Date()),
  };
  
  const sellerNotification: Notification = {
    id: generateId('n'),
    userId: contract.sellerId,
    userRole: 'enterprise',
    type: 'trade',
    title: `合同${statusText[status]}`,
    content: `合同（${contract.contractNo}）已${statusText[status]}，${status === 'delivered' ? '配额已从您的账户转出' : '款项已转入您的账户'}。`,
    relatedId: contract.id,
    relatedType: 'contract',
    hasVoucher: true,
    voucherUrl: `/vouchers/contract-${status}-${contract.id}.pdf`,
    isRead: false,
    createdAt: formatDateTime(new Date()),
  };
  
  dataStore.notifications.unshift(buyerNotification, sellerNotification);
  
  res.json({
    success: true,
    data: contract,
    message: `合同状态已更新为${status}`,
  });
});

export default router;
