import { Router, Request, Response } from 'express';
import { dataStore, generateId, formatDateTime } from '../store';
import { VerificationReport, ApiResponse, Notification } from '../../shared/types';
import { verifyEmissionData } from '../services/matchingEngine';

const router = Router();

router.get('/', (req: Request, res: Response<ApiResponse<VerificationReport[]>>) => {
  const { enterpriseId, year, status } = req.query;
  
  let data = [...dataStore.verificationReports];
  
  if (enterpriseId) {
    data = data.filter(v => v.enterpriseId === enterpriseId);
  }
  if (year) {
    data = data.filter(v => v.year === Number(year));
  }
  if (status) {
    data = data.filter(v => v.status === status);
  }
  
  data.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  
  res.json({
    success: true,
    data,
  });
});

router.get('/:id', (req: Request, res: Response<ApiResponse<VerificationReport>>) => {
  const { id } = req.params;
  const report = dataStore.verificationReports.find(v => v.id === id);
  
  if (!report) {
    return res.json({
      success: false,
      error: '核查报告不存在',
    });
  }
  
  res.json({
    success: true,
    data: report,
  });
});

router.post('/', (req: Request, res: Response<ApiResponse<VerificationReport>>) => {
  const { emissionDataId, enterpriseId, enterpriseName, verificationAgency, year, reportUrl, verifiedEmission } = req.body;
  
  const emission = dataStore.emissionData.find(e => e.id === emissionDataId);
  if (!emission) {
    return res.json({
      success: false,
      error: '碳排放数据不存在',
    });
  }
  
  const report: VerificationReport = {
    id: generateId('vr'),
    emissionDataId,
    enterpriseId,
    enterpriseName,
    verificationAgency,
    year: Number(year),
    reportUrl,
    verifiedEmission: Number(verifiedEmission),
    deviation: 0,
    deviationPercent: 0,
    isAbnormal: false,
    status: 'pending',
    submittedAt: formatDateTime(new Date()),
  };
  
  dataStore.verificationReports.unshift(report);
  
  verifyEmissionData(report);
  
  const notification: Notification = {
    id: generateId('n'),
    userId: enterpriseId,
    userRole: 'enterprise',
    type: 'verification',
    title: '核查报告已提交',
    content: `贵公司${year}年度碳排放核查报告已由${verificationAgency}提交，核查排放量${Number(verifiedEmission).toLocaleString()}吨。`,
    relatedId: report.id,
    relatedType: 'verification',
    hasVoucher: true,
    voucherUrl: reportUrl,
    isRead: false,
    createdAt: formatDateTime(new Date()),
  };
  dataStore.notifications.unshift(notification);
  
  res.json({
    success: true,
    data: report,
    message: '核查报告提交成功',
  });
});

router.put('/:id/review', (req: Request, res: Response<ApiResponse<VerificationReport>>) => {
  const { id } = req.params;
  const { status, reviewRemark } = req.body;
  
  const reportIndex = dataStore.verificationReports.findIndex(v => v.id === id);
  if (reportIndex < 0) {
    return res.json({
      success: false,
      error: '核查报告不存在',
    });
  }
  
  const report = dataStore.verificationReports[reportIndex];
  report.status = status;
  report.reviewedAt = formatDateTime(new Date());
  
  if (status === 'approved') {
    const emission = dataStore.emissionData.find(e => e.id === report.emissionDataId);
    if (emission) {
      emission.status = 'verified';
      emission.verifiedAt = formatDateTime(new Date());
    }
  }
  
  const enterpriseNotification: Notification = {
    id: generateId('n'),
    userId: report.enterpriseId,
    userRole: 'enterprise',
    type: 'verification',
    title: `核查报告已${status === 'approved' ? '通过' : '驳回'}`,
    content: `贵公司${report.year}年度核查报告已${status === 'approved' ? '审核通过' : '审核驳回'}${reviewRemark ? `，审核意见：${reviewRemark}` : ''}。`,
    relatedId: report.id,
    relatedType: 'verification',
    hasVoucher: true,
    voucherUrl: report.reportUrl,
    isRead: false,
    createdAt: formatDateTime(new Date()),
  };
  
  const agencyNotification: Notification = {
    id: generateId('n'),
    userId: dataStore.users.find(u => u.company === report.verificationAgency)?.id || 'v1',
    userRole: 'verification',
    type: 'verification',
    title: `核查报告已${status === 'approved' ? '通过' : '驳回'}`,
    content: `您提交的${report.enterpriseName}${report.year}年度核查报告已${status === 'approved' ? '审核通过' : '审核驳回'}${reviewRemark ? `，审核意见：${reviewRemark}` : ''}。`,
    relatedId: report.id,
    relatedType: 'verification',
    hasVoucher: true,
    voucherUrl: report.reportUrl,
    isRead: false,
    createdAt: formatDateTime(new Date()),
  };
  
  dataStore.notifications.unshift(enterpriseNotification, agencyNotification);
  
  res.json({
    success: true,
    data: report,
    message: `审核${status === 'approved' ? '通过' : '驳回'}成功`,
  });
});

export default router;
