import { Router, Request, Response } from 'express';
import { dataStore, generateId, formatDateTime, formatDate } from '../store';
import { SettlementRecord, MonthlyReport, TradeContract, ApiResponse } from '../../shared/types';
import { generateDailySettlement, generateMonthlyReport } from '../services/matchingEngine';

const router = Router();

router.get('/settlements', (req: Request, res: Response<ApiResponse<SettlementRecord[]>>) => {
  const { startDate, endDate } = req.query;
  
  let data = [...dataStore.settlementRecords];
  
  if (startDate) {
    data = data.filter(s => s.date >= startDate);
  }
  if (endDate) {
    data = data.filter(s => s.date <= endDate);
  }
  
  data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  res.json({
    success: true,
    data,
  });
});

router.get('/settlement/:date', (req: Request, res: Response<ApiResponse<{ settlement: SettlementRecord; contracts: TradeContract[] }>>) => {
  const { date } = req.params;
  const settlement = dataStore.settlementRecords.find(s => s.date === date);
  
  if (!settlement) {
    return res.status(404).json({
      success: false,
      error: '清算记录不存在',
    } as ApiResponse<null>);
  }
  
  const dayStart = new Date(date + 'T00:00:00');
  const dayEnd = new Date(date + 'T23:59:59');
  
  const contracts = dataStore.tradeContracts.filter(c => {
    const contractDate = new Date(c.createdAt);
    return contractDate >= dayStart && contractDate <= dayEnd;
  });
  
  res.json({
    success: true,
    data: {
      settlement,
      contracts: contracts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    },
  });
});

router.get('/monthly-reports', (req: Request, res: Response<ApiResponse<MonthlyReport[]>>) => {
  const { year, month } = req.query;
  
  let data = [...dataStore.monthlyReports];
  
  if (year) {
    data = data.filter(r => r.year === Number(year));
  }
  if (month) {
    data = data.filter(r => r.month === Number(month));
  }
  
  data.sort((a, b) => b.year - a.year || b.month - a.month);
  
  res.json({
    success: true,
    data,
  });
});

router.post('/settlement', (req: Request, res: Response<ApiResponse<SettlementRecord>>) => {
  const { date, force } = req.body;
  
  const settlementDate = date ? new Date(date) : new Date();
  const dateStr = formatDate(settlementDate);
  
  const existingSettlement = dataStore.settlementRecords.find(s => s.date === dateStr);
  if (existingSettlement && !force) {
    return res.json({
      success: true,
      data: existingSettlement,
      message: `${dateStr}日清算记录已存在`,
    });
  }
  
  const settlement = generateDailySettlement(settlementDate, force);
  
  res.json({
    success: true,
    data: settlement,
    message: existingSettlement ? `${dateStr}日清算记录已重新生成` : `${dateStr}日清算记录生成成功`,
  });
});

router.post('/monthly-report', (req: Request, res: Response<ApiResponse<MonthlyReport>>) => {
  const { year, month, force } = req.body;
  
  const now = new Date();
  const reportYear = year ? Number(year) : now.getFullYear();
  const reportMonth = month ? Number(month) : (now.getMonth() + 1);
  
  const existingReport = dataStore.monthlyReports.find(r => r.year === reportYear && r.month === reportMonth);
  if (existingReport && !force) {
    return res.json({
      success: true,
      data: existingReport,
      message: `${reportYear}年${reportMonth}月报表已存在`,
    });
  }
  
  const report = generateMonthlyReport(reportYear, reportMonth, force);
  
  res.json({
    success: true,
    data: report,
    message: existingReport ? `${reportYear}年${reportMonth}月报表已重新生成` : `${reportYear}年${reportMonth}月报表生成成功`,
  });
});

router.get('/monthly-report/auto-check', (req: Request, res: Response<ApiResponse<MonthlyReport | null>>) => {
  const now = new Date();
  const today = now.getDate();
  
  if (today === 1) {
    const lastMonth = now.getMonth() === 0 ? 12 : now.getMonth();
    const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
    
    const existingReport = dataStore.monthlyReports.find(r => r.year === year && r.month === lastMonth);
    if (existingReport) {
      return res.json({
        success: true,
        data: existingReport,
        message: `${year}年${lastMonth}月报表已存在`,
      });
    }
    
    const report = generateMonthlyReport(year, lastMonth, false);
    return res.json({
      success: true,
      data: report,
      message: `${year}年${lastMonth}月报表已自动生成`,
    });
  }
  
  res.json({
    success: true,
    data: null,
    message: '今天不是1号，无需自动生成',
  });
});

export default router;
