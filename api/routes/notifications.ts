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

router.get('/:id/voucher', (req: Request, res: Response) => {
  const { id } = req.params;
  
  const notification = dataStore.notifications.find(n => n.id === id);
  if (!notification) {
    return res.json({
      success: false,
      error: '消息不存在',
    });
  }
  
  if (!notification.hasVoucher) {
    return res.json({
      success: false,
      error: '该消息无凭证可下载',
    });
  }
  
  res.json({
    success: true,
    data: {
      downloadUrl: notification.voucherUrl,
      fileName: `voucher-${id}.pdf`,
      message: '凭证下载成功（模拟）',
    },
  });
});

export default router;
