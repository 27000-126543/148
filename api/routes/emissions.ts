import { Router, Request, Response } from 'express';
import { dataStore, generateId, formatDateTime } from '../store';
import { EmissionData, ApiResponse, Notification } from '../../shared/types';
import { calculateQuota } from '../services/matchingEngine';

const router = Router();

router.get('/', (req: Request, res: Response<ApiResponse<EmissionData[]>>) => {
  const { enterpriseId, year, status } = req.query;
  
  let data = [...dataStore.emissionData];
  
  if (enterpriseId) {
    data = data.filter(e => e.enterpriseId === enterpriseId);
  }
  if (year) {
    data = data.filter(e => e.year === Number(year));
  }
  if (status) {
    data = data.filter(e => e.status === status);
  }
  
  data.sort((a, b) => b.year - a.year || new Date(b.submittedAt || '').getTime() - new Date(a.submittedAt || '').getTime());
  
  res.json({
    success: true,
    data,
  });
});

router.get('/:id', (req: Request, res: Response<ApiResponse<EmissionData>>) => {
  const { id } = req.params;
  const emission = dataStore.emissionData.find(e => e.id === id);
  
  if (!emission) {
    return res.json({
      success: false,
      error: '碳排放数据不存在',
    });
  }
  
  res.json({
    success: true,
    data: emission,
  });
});

router.post('/', (req: Request, res: Response<ApiResponse<EmissionData>>) => {
  const { enterpriseId, enterpriseName, year, industry, scope1, scope2, scope3, outputValue } = req.body;
  
  const totalEmission = Number(scope1) + Number(scope2) + Number(scope3);
  
  const emission: EmissionData = {
    id: generateId('em'),
    enterpriseId,
    enterpriseName,
    year: Number(year),
    industry,
    scope1: Number(scope1),
    scope2: Number(scope2),
    scope3: Number(scope3),
    totalEmission,
    outputValue: Number(outputValue),
    status: 'submitted',
    submittedAt: formatDateTime(new Date()),
  };
  
  const existingIndex = dataStore.emissionData.findIndex(
    e => e.enterpriseId === enterpriseId && e.year === Number(year)
  );
  
  if (existingIndex >= 0) {
    emission.id = dataStore.emissionData[existingIndex].id;
    dataStore.emissionData[existingIndex] = emission;
  } else {
    dataStore.emissionData.push(emission);
  }

  const notification: Notification = {
    id: generateId('n'),
    userId: enterpriseId,
    userRole: 'enterprise',
    type: 'emission',
    title: '碳排放数据已提交',
    content: `贵公司${year}年度碳排放数据已成功提交，总排放量${totalEmission.toLocaleString()}吨，等待核查机构核查。`,
    relatedId: emission.id,
    relatedType: 'emission',
    hasVoucher: true,
    voucherUrl: `/vouchers/emission-${year}-${enterpriseId}.pdf`,
    isRead: false,
    createdAt: formatDateTime(new Date()),
  };
  dataStore.notifications.unshift(notification);

  const verificationUsers = dataStore.users.filter(u => u.role === 'verification');
  verificationUsers.forEach(verifier => {
    const notify: Notification = {
      id: generateId('n'),
      userId: verifier.id,
      userRole: 'verification',
      type: 'emission',
      title: '新的碳排放数据待核查',
      content: `${enterpriseName}${year}年度碳排放数据已提交，总排放量${totalEmission.toLocaleString()}吨，请及时安排核查。`,
      relatedId: emission.id,
      relatedType: 'emission',
      hasVoucher: false,
      isRead: false,
      createdAt: formatDateTime(new Date()),
    };
    dataStore.notifications.unshift(notify);
  });
  
  res.json({
    success: true,
    data: emission,
    message: '碳排放数据提交成功',
  });
});

router.put('/:id/status', (req: Request, res: Response<ApiResponse<EmissionData>>) => {
  const { id } = req.params;
  const { status } = req.body;
  
  const emissionIndex = dataStore.emissionData.findIndex(e => e.id === id);
  if (emissionIndex < 0) {
    return res.json({
      success: false,
      error: '碳排放数据不存在',
    });
  }
  
  dataStore.emissionData[emissionIndex].status = status;
  
  if (status === 'verified') {
    dataStore.emissionData[emissionIndex].verifiedAt = formatDateTime(new Date());
    calculateQuota(dataStore.emissionData[emissionIndex]);
  }
  
  res.json({
    success: true,
    data: dataStore.emissionData[emissionIndex],
    message: '状态更新成功',
  });
});

export default router;
