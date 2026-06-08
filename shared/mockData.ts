import {
  User,
  EmissionData,
  Quota,
  TradeOrder,
  TradeContract,
  VerificationReport,
  TradeSettings,
  Notification,
  SettlementRecord,
  MonthlyReport,
  IndustryBenchmark,
  MarketTicker,
  KLineData,
  OrderBook,
  HeatmapData,
  RankingData,
  AssetReport,
  Account,
  AccountTransaction,
} from './types';

export const mockUsers: User[] = [
  { id: 'e1', username: 'enterprise1', name: '张伟', role: 'enterprise', company: '华能电力集团' },
  { id: 'e2', username: 'enterprise2', name: '李芳', role: 'enterprise', company: '宝钢集团' },
  { id: 'e3', username: 'enterprise3', name: '王强', role: 'enterprise', company: '中石化化工' },
  { id: 'v1', username: 'verification1', name: '陈明', role: 'verification', company: '中碳核查中心' },
  { id: 'v2', username: 'verification2', name: '刘静', role: 'verification', company: '国检认证集团' },
  { id: 'o1', username: 'operator1', name: '赵军', role: 'operator', company: '碳交易所' },
  { id: 'o2', username: 'operator2', name: '孙丽', role: 'operator', company: '碳交易所' },
  { id: 's1', username: 'supervisor1', name: '周涛', role: 'supervisor', company: '生态环境部' },
  { id: 's2', username: 'supervisor2', name: '吴敏', role: 'supervisor', company: '发改委气候司' },
  { id: 'f1', username: 'finance1', name: '郑华', role: 'finance', company: '碳交易所财务部' },
  { id: 'f2', username: 'finance2', name: '黄洁', role: 'finance', company: '碳交易所财务部' },
];

export const enterprises = [
  { id: 'ent1', name: '华能电力集团', industry: '电力', region: '华北' },
  { id: 'ent2', name: '国家能源集团', industry: '电力', region: '华东' },
  { id: 'ent3', name: '宝钢集团', industry: '钢铁', region: '华东' },
  { id: 'ent4', name: '鞍钢集团', industry: '钢铁', region: '东北' },
  { id: 'ent5', name: '中石化化工', industry: '化工', region: '华北' },
  { id: 'ent6', name: '中石油炼化', industry: '化工', region: '西北' },
  { id: 'ent7', name: '海螺水泥', industry: '建材', region: '华东' },
  { id: 'ent8', name: '中国建材', industry: '建材', region: '华北' },
  { id: 'ent9', name: '中国铝业', industry: '有色', region: '西南' },
  { id: 'ent10', name: '江西铜业', industry: '有色', region: '华东' },
];

export const industryBenchmarks: IndustryBenchmark[] = [
  { industry: '电力', benchmarkValue: 0.85, unit: '吨CO₂/万元产值', year: 2025 },
  { industry: '钢铁', benchmarkValue: 1.25, unit: '吨CO₂/万元产值', year: 2025 },
  { industry: '化工', benchmarkValue: 1.50, unit: '吨CO₂/万元产值', year: 2025 },
  { industry: '建材', benchmarkValue: 1.80, unit: '吨CO₂/万元产值', year: 2025 },
  { industry: '有色', benchmarkValue: 0.95, unit: '吨CO₂/万元产值', year: 2025 },
];

export const mockEmissionData: EmissionData[] = [
  {
    id: 'em1', enterpriseId: 'e1', enterpriseName: '华能电力集团', year: 2024, industry: '电力',
    scope1: 8500000, scope2: 1200000, scope3: 300000, totalEmission: 10000000, outputValue: 1200000,
    status: 'verified', submittedAt: '2025-03-15', verifiedAt: '2025-04-20'
  },
  {
    id: 'em2', enterpriseId: 'e2', enterpriseName: '宝钢集团', year: 2024, industry: '钢铁',
    scope1: 12500000, scope2: 800000, scope3: 200000, totalEmission: 13500000, outputValue: 1100000,
    status: 'verified', submittedAt: '2025-03-18', verifiedAt: '2025-04-22'
  },
  {
    id: 'em3', enterpriseId: 'e3', enterpriseName: '中石化化工', year: 2024, industry: '化工',
    scope1: 9800000, scope2: 600000, scope3: 150000, totalEmission: 10550000, outputValue: 720000,
    status: 'submitted', submittedAt: '2025-03-20'
  },
  {
    id: 'em4', enterpriseId: 'e1', enterpriseName: '华能电力集团', year: 2023, industry: '电力',
    scope1: 9200000, scope2: 1300000, scope3: 320000, totalEmission: 10820000, outputValue: 1150000,
    status: 'verified', submittedAt: '2024-03-12', verifiedAt: '2024-04-18'
  },
  {
    id: 'em5', enterpriseId: 'e2', enterpriseName: '宝钢集团', year: 2023, industry: '钢铁',
    scope1: 13200000, scope2: 850000, scope3: 210000, totalEmission: 14260000, outputValue: 1050000,
    status: 'verified', submittedAt: '2024-03-15', verifiedAt: '2024-04-20'
  },
];

export const mockQuotas: Quota[] = [
  {
    id: 'q1', enterpriseId: 'e1', enterpriseName: '华能电力集团', year: 2024, industry: '电力',
    baseQuota: 10200000, allocationFactor: 1.0, finalQuota: 10200000,
    actualEmission: 10000000, surplus: 200000, status: 'final', complianceRate: 102
  },
  {
    id: 'q2', enterpriseId: 'e2', enterpriseName: '宝钢集团', year: 2024, industry: '钢铁',
    baseQuota: 13750000, allocationFactor: 1.0, finalQuota: 13750000,
    actualEmission: 13500000, surplus: 250000, status: 'final', complianceRate: 101.85
  },
  {
    id: 'q3', enterpriseId: 'e3', enterpriseName: '中石化化工', year: 2024, industry: '化工',
    baseQuota: 10800000, allocationFactor: 1.0, finalQuota: 10800000,
    actualEmission: 10550000, surplus: 250000, status: 'calculated', complianceRate: 102.37
  },
  {
    id: 'q4', enterpriseId: 'ent4', enterpriseName: '鞍钢集团', year: 2024, industry: '钢铁',
    baseQuota: 12000000, allocationFactor: 1.0, finalQuota: 12000000,
    actualEmission: 12800000, surplus: -800000, status: 'final', complianceRate: 93.75
  },
  {
    id: 'q5', enterpriseId: 'ent6', enterpriseName: '中石油炼化', year: 2024, industry: '化工',
    baseQuota: 9500000, allocationFactor: 1.0, finalQuota: 9500000,
    actualEmission: 9200000, surplus: 300000, status: 'final', complianceRate: 103.26
  },
];

export const mockTradeOrders: TradeOrder[] = [
  {
    id: 'ord1', enterpriseId: 'e1', enterpriseName: '华能电力集团', type: 'sell',
    price: 72.5, quantity: 50000, deliveryDate: '2025-06-30',
    status: 'pending', createdAt: '2025-06-05T10:30:00'
  },
  {
    id: 'ord2', enterpriseId: 'e2', enterpriseName: '宝钢集团', type: 'sell',
    price: 72.0, quantity: 80000, deliveryDate: '2025-06-30',
    status: 'matched', createdAt: '2025-06-05T09:15:00',
    matchedAt: '2025-06-05T09:45:00', contractId: 'ctr1'
  },
  {
    id: 'ord3', enterpriseId: 'ent4', enterpriseName: '鞍钢集团', type: 'buy',
    price: 72.0, quantity: 80000, deliveryDate: '2025-06-30',
    status: 'matched', createdAt: '2025-06-05T09:30:00',
    matchedAt: '2025-06-05T09:45:00', contractId: 'ctr1'
  },
  {
    id: 'ord4', enterpriseId: 'e3', enterpriseName: '中石化化工', type: 'buy',
    price: 71.5, quantity: 100000, deliveryDate: '2025-07-31',
    status: 'pending', createdAt: '2025-06-06T14:20:00'
  },
  {
    id: 'ord5', enterpriseId: 'ent5', enterpriseName: '中国铝业', type: 'sell',
    price: 73.0, quantity: 60000, deliveryDate: '2025-07-31',
    status: 'pending', createdAt: '2025-06-06T11:00:00'
  },
];

export const mockTradeContracts: TradeContract[] = [
  {
    id: 'ctr1', orderId: 'ord2', buyerId: 'ent4', buyerName: '鞍钢集团',
    sellerId: 'e2', sellerName: '宝钢集团', price: 72.0, quantity: 80000,
    totalAmount: 5760000, fee: 5760, buyerFee: 5760, sellerFee: 5760, totalFee: 11520,
    deliveryDate: '2025-06-30', status: 'locked', createdAt: '2025-06-05T09:45:00', contractNo: 'CEA-2025-0605-0001'
  },
  {
    id: 'ctr2', orderId: 'ord_old1', buyerId: 'ent4', buyerName: '鞍钢集团',
    sellerId: 'e1', sellerName: '华能电力集团', price: 70.5, quantity: 100000,
    totalAmount: 7050000, fee: 7050, buyerFee: 7050, sellerFee: 7050, totalFee: 14100,
    deliveryDate: '2025-05-31', status: 'settled', createdAt: '2025-05-20T10:15:00', contractNo: 'CEA-2025-0520-0001'
  },
  {
    id: 'ctr3', orderId: 'ord_old2', buyerId: 'ent7', buyerName: '海螺水泥',
    sellerId: 'ent6', sellerName: '中石油炼化', price: 69.8, quantity: 50000,
    totalAmount: 3490000, fee: 3490, buyerFee: 3490, sellerFee: 3490, totalFee: 6980,
    deliveryDate: '2025-05-31', status: 'settled', createdAt: '2025-05-22T14:30:00', contractNo: 'CEA-2025-0522-0001'
  },
];

export const mockVerificationReports: VerificationReport[] = [
  {
    id: 'vr1', emissionDataId: 'em1', enterpriseId: 'e1', enterpriseName: '华能电力集团',
    verificationAgency: '中碳核查中心', year: 2024, reportUrl: '/reports/vr1.pdf',
    verifiedEmission: 9980000, deviation: -20000, deviationPercent: -0.2,
    isAbnormal: false, status: 'approved', submittedAt: '2025-04-10', reviewedAt: '2025-04-20'
  },
  {
    id: 'vr2', emissionDataId: 'em2', enterpriseId: 'e2', enterpriseName: '宝钢集团',
    verificationAgency: '国检认证集团', year: 2024, reportUrl: '/reports/vr2.pdf',
    verifiedEmission: 13500000, deviation: 0, deviationPercent: 0,
    isAbnormal: false, status: 'approved', submittedAt: '2025-04-12', reviewedAt: '2025-04-22'
  },
  {
    id: 'vr3', emissionDataId: 'em3', enterpriseId: 'e3', enterpriseName: '中石化化工',
    verificationAgency: '中碳核查中心', year: 2024, reportUrl: '/reports/vr3.pdf',
    verifiedEmission: 11200000, deviation: 650000, deviationPercent: 6.16,
    isAbnormal: true, abnormalReason: '实测数据比企业填报高出6.16%，存在瞒报嫌疑',
    status: 'review', submittedAt: '2025-04-15'
  },
];

export const mockTradeSettings: TradeSettings = {
  id: 'ts1', dailyPriceLimit: 10, feeRate: 0.1, minPrice: 30, maxPrice: 150,
  updatedAt: '2025-06-01', updatedBy: 'o1'
};

export const mockNotifications: Notification[] = [
  {
    id: 'n1', userId: 'e1', userRole: 'enterprise', type: 'quota',
    title: '2024年度配额计算完成',
    content: '贵公司2024年度配额计算已完成，获得配额10,200,000吨，实际排放10,000,000吨，盈余200,000吨。',
    relatedId: 'q1', relatedType: 'quota', hasVoucher: true, voucherUrl: '/vouchers/quota-2024-e1.pdf',
    isRead: false, createdAt: '2025-06-01T09:00:00'
  },
  {
    id: 'n2', userId: 'e2', userRole: 'enterprise', type: 'trade',
    title: '交易撮合成功',
    content: '您的卖单（ID: ord2）已撮合成功，成交价格72.00元/吨，成交数量80,000吨，交易金额5,760,000元。',
    relatedId: 'ctr1', relatedType: 'contract', hasVoucher: true, voucherUrl: '/vouchers/contract-ctr1.pdf',
    isRead: false, createdAt: '2025-06-05T09:45:00'
  },
  {
    id: 'n3', userId: 'ent4', userRole: 'enterprise', type: 'trade',
    title: '交易撮合成功',
    content: '您的买单（ID: ord3）已撮合成功，成交价格72.00元/吨，成交数量80,000吨，交易金额5,760,000元。',
    relatedId: 'ctr1', relatedType: 'contract', hasVoucher: true, voucherUrl: '/vouchers/contract-ctr1.pdf',
    isRead: true, createdAt: '2025-06-05T09:45:00'
  },
  {
    id: 'n4', userId: 'v1', userRole: 'verification', type: 'verification',
    title: '核查报告标记异常',
    content: '您上传的中石化化工2024年度核查报告已标记为异常，偏差率6.16%，请等待监管员审核。',
    relatedId: 'vr3', relatedType: 'verification', hasVoucher: false,
    isRead: false, createdAt: '2025-04-15T16:00:00'
  },
  {
    id: 'n5', userId: 's1', userRole: 'supervisor', type: 'verification',
    title: '待复查核查报告',
    content: '中石化化工2024年度核查报告标记为异常，偏差率6.16%，请及时审核处理。',
    relatedId: 'vr3', relatedType: 'verification', hasVoucher: true, voucherUrl: '/reports/vr3.pdf',
    isRead: false, createdAt: '2025-04-15T16:05:00'
  },
  {
    id: 'n6', userId: 'f1', userRole: 'finance', type: 'finance',
    title: '2025年5月运营报表已生成',
    content: '2025年5月交易所运营报表已生成，总交易额2.85亿元，手续费收入28.5万元。',
    relatedId: 'mr202505', relatedType: 'monthly-report', hasVoucher: true, voucherUrl: '/reports/monthly-2025-05.pdf',
    isRead: false, createdAt: '2025-06-01T08:00:00'
  },
  {
    id: 'n7', userId: 'e3', userRole: 'enterprise', type: 'emission',
    title: '碳排放数据已提交',
    content: '贵公司2024年度碳排放数据已成功提交，等待核查机构核查。',
    relatedId: 'em3', relatedType: 'emission', hasVoucher: true, voucherUrl: '/vouchers/emission-2024-e3.pdf',
    isRead: true, createdAt: '2025-03-20T15:30:00'
  },
];

export const mockSettlementRecords: SettlementRecord[] = [
  {
    id: 'set1', date: '2025-06-06', totalTrades: 12, totalVolume: 420000,
    totalAmount: 30240000, totalFee: 30240, status: 'pending', createdAt: '2025-06-06T20:00:00'
  },
  {
    id: 'set2', date: '2025-06-05', totalTrades: 18, totalVolume: 580000,
    totalAmount: 41760000, totalFee: 41760, status: 'completed', createdAt: '2025-06-05T20:00:00'
  },
  {
    id: 'set3', date: '2025-06-04', totalTrades: 15, totalVolume: 450000,
    totalAmount: 31950000, totalFee: 31950, status: 'completed', createdAt: '2025-06-04T20:00:00'
  },
  {
    id: 'set4', date: '2025-06-03', totalTrades: 20, totalVolume: 620000,
    totalAmount: 43708000, totalFee: 43708, status: 'completed', createdAt: '2025-06-03T20:00:00'
  },
  {
    id: 'set5', date: '2025-06-02', totalTrades: 14, totalVolume: 380000,
    totalAmount: 26832000, totalFee: 26832, status: 'completed', createdAt: '2025-06-02T20:00:00'
  },
];

export const mockMonthlyReports: MonthlyReport[] = [
  {
    id: 'mr202505', year: 2025, month: 5, totalTrades: 312, totalVolume: 8500000,
    totalAmount: 595000000, totalFee: 595000, activeEnterprises: 45, avgPrice: 70.0,
    reportUrl: '/reports/monthly-2025-05.pdf', createdAt: '2025-06-01T08:00:00'
  },
  {
    id: 'mr202504', year: 2025, month: 4, totalTrades: 285, totalVolume: 7800000,
    totalAmount: 546000000, totalFee: 546000, activeEnterprises: 42, avgPrice: 70.0,
    reportUrl: '/reports/monthly-2025-04.pdf', createdAt: '2025-05-01T08:00:00'
  },
  {
    id: 'mr202503', year: 2025, month: 3, totalTrades: 268, totalVolume: 7200000,
    totalAmount: 496800000, totalFee: 496800, activeEnterprises: 38, avgPrice: 69.0,
    reportUrl: '/reports/monthly-2025-03.pdf', createdAt: '2025-04-01T08:00:00'
  },
];

export const mockMarketTicker: MarketTicker = {
  currentPrice: 72.5, openPrice: 70.5, highPrice: 73.2, lowPrice: 70.2,
  change: 2.0, changePercent: 2.84, volume: 420000, amount: 30240000,
  timestamp: '2025-06-06T15:00:00'
};

export const mockKLineData: KLineData[] = Array.from({ length: 30 }, (_, i) => {
  const date = new Date('2025-05-01');
  date.setDate(date.getDate() + i);
  const basePrice = 65 + Math.sin(i * 0.3) * 5 + i * 0.25;
  return {
    time: date.toISOString().split('T')[0],
    open: Number((basePrice - Math.random() * 1).toFixed(2)),
    close: Number((basePrice + Math.random() * 1 - 0.5).toFixed(2)),
    high: Number((basePrice + Math.random() * 1.5).toFixed(2)),
    low: Number((basePrice - Math.random() * 1.5).toFixed(2)),
    volume: Math.floor(Math.random() * 50000 + 10000),
  };
});

export const mockOrderBook: OrderBook = {
  bids: [
    { price: 72.4, quantity: 25000 },
    { price: 72.3, quantity: 35000 },
    { price: 72.2, quantity: 40000 },
    { price: 72.1, quantity: 30000 },
    { price: 72.0, quantity: 50000 },
  ],
  asks: [
    { price: 72.5, quantity: 20000 },
    { price: 72.6, quantity: 28000 },
    { price: 72.7, quantity: 35000 },
    { price: 72.8, quantity: 42000 },
    { price: 72.9, quantity: 30000 },
  ],
};

export const mockHeatmapData: HeatmapData[] = [
  { industry: '电力', region: '华北', intensity: 0.92, emission: 45000000, enterprises: 12 },
  { industry: '电力', region: '华东', intensity: 0.88, emission: 42000000, enterprises: 15 },
  { industry: '电力', region: '华南', intensity: 0.85, emission: 28000000, enterprises: 8 },
  { industry: '电力', region: '西北', intensity: 0.95, emission: 35000000, enterprises: 6 },
  { industry: '钢铁', region: '华北', intensity: 1.32, emission: 38000000, enterprises: 10 },
  { industry: '钢铁', region: '华东', intensity: 1.28, emission: 42000000, enterprises: 12 },
  { industry: '钢铁', region: '东北', intensity: 1.35, emission: 25000000, enterprises: 5 },
  { industry: '化工', region: '华北', intensity: 1.58, emission: 32000000, enterprises: 8 },
  { industry: '化工', region: '华东', intensity: 1.52, emission: 28000000, enterprises: 10 },
  { industry: '化工', region: '西北', intensity: 1.62, emission: 18000000, enterprises: 4 },
  { industry: '建材', region: '华北', intensity: 1.92, emission: 25000000, enterprises: 15 },
  { industry: '建材', region: '华东', intensity: 1.85, emission: 22000000, enterprises: 18 },
  { industry: '有色', region: '西南', intensity: 1.02, emission: 15000000, enterprises: 6 },
  { industry: '有色', region: '华东', intensity: 0.98, emission: 18000000, enterprises: 8 },
];

export const mockRankingData: RankingData[] = [
  { rank: 1, name: '华能电力集团', industry: '电力', complianceRate: 102.0, quota: 10200000, emission: 10000000, trend: 'up' },
  { rank: 2, name: '中石油炼化', industry: '化工', complianceRate: 103.26, quota: 9500000, emission: 9200000, trend: 'up' },
  { rank: 3, name: '宝钢集团', industry: '钢铁', complianceRate: 101.85, quota: 13750000, emission: 13500000, trend: 'stable' },
  { rank: 4, name: '中石化化工', industry: '化工', complianceRate: 102.37, quota: 10800000, emission: 10550000, trend: 'stable' },
  { rank: 5, name: '国家能源集团', industry: '电力', complianceRate: 100.5, quota: 9800000, emission: 9750000, trend: 'down' },
  { rank: 6, name: '海螺水泥', industry: '建材', complianceRate: 99.2, quota: 8500000, emission: 8570000, trend: 'up' },
  { rank: 7, name: '中国建材', industry: '建材', complianceRate: 98.5, quota: 7800000, emission: 7920000, trend: 'stable' },
  { rank: 8, name: '江西铜业', industry: '有色', complianceRate: 97.8, quota: 5200000, emission: 5320000, trend: 'down' },
  { rank: 9, name: '中国铝业', industry: '有色', complianceRate: 96.5, quota: 6800000, emission: 7050000, trend: 'up' },
  { rank: 10, name: '鞍钢集团', industry: '钢铁', complianceRate: 93.75, quota: 12000000, emission: 12800000, trend: 'down' },
];

export const generateAssetReport = (enterpriseId: string, enterpriseName: string): AssetReport => {
  const quota = mockQuotas.find(q => q.enterpriseId === enterpriseId) || mockQuotas[0];
  const industry = quota.industry;
  const benchmark = industryBenchmarks.find(b => b.industry === industry)!;
  const tradedOrders = mockTradeOrders.filter(o => o.enterpriseId === enterpriseId && o.status === 'matched');
  const tradedVolume = tradedOrders.reduce((sum, o) => sum + o.quantity, 0);
  const tradedAmount = tradedOrders.reduce((sum, o) => sum + o.price * o.quantity, 0);
  
  return {
    enterpriseId,
    enterpriseName,
    year: 2024,
    industry,
    totalQuota: quota.finalQuota,
    usedQuota: quota.actualEmission,
    surplusQuota: quota.surplus,
    marketValue: quota.surplus * mockMarketTicker.currentPrice,
    tradedVolume,
    tradedAmount,
    carbonIntensity: quota.actualEmission / 10000,
    industryAvgIntensity: benchmark.benchmarkValue,
    recommendations: [
      quota.surplus > 0 ? '建议在价格高位出售盈余配额，锁定收益' : '建议提前布局购买配额，避免履约期价格上涨',
      '碳排放强度优于行业平均水平，可申请CCER项目增加碳资产',
      '建议优化能源结构，进一步降低碳排放强度',
      '关注碳市场价格走势，合理安排交易时机',
    ],
    generatedAt: new Date().toISOString(),
  };
};

export const mockAccounts: Account[] = [
  {
    id: 'acc_e1', enterpriseId: 'e1', enterpriseName: '华能电力集团',
    balance: 15000000, frozenBalance: 0, quotaBalance: 200000, frozenQuota: 50000,
    updatedAt: '2025-06-06T15:00:00'
  },
  {
    id: 'acc_e2', enterpriseId: 'e2', enterpriseName: '宝钢集团',
    balance: 12000000, frozenBalance: 0, quotaBalance: 250000, frozenQuota: 80000,
    updatedAt: '2025-06-05T09:45:00'
  },
  {
    id: 'acc_e3', enterpriseId: 'e3', enterpriseName: '中石化化工',
    balance: 20000000, frozenBalance: 0, quotaBalance: 250000, frozenQuota: 0,
    updatedAt: '2025-06-06T14:20:00'
  },
  {
    id: 'acc_ent4', enterpriseId: 'ent4', enterpriseName: '鞍钢集团',
    balance: 8000000, frozenBalance: 5760000, quotaBalance: 0, frozenQuota: 0,
    updatedAt: '2025-06-05T09:45:00'
  },
  {
    id: 'acc_ent5', enterpriseId: 'ent5', enterpriseName: '中国铝业',
    balance: 6000000, frozenBalance: 0, quotaBalance: 0, frozenQuota: 60000,
    updatedAt: '2025-06-06T11:00:00'
  },
  {
    id: 'acc_ent6', enterpriseId: 'ent6', enterpriseName: '中石油炼化',
    balance: 9000000, frozenBalance: 0, quotaBalance: 300000, frozenQuota: 0,
    updatedAt: '2025-05-31T20:00:00'
  },
  {
    id: 'acc_ent7', enterpriseId: 'ent7', enterpriseName: '海螺水泥',
    balance: 5000000, frozenBalance: 0, quotaBalance: 0, frozenQuota: 0,
    updatedAt: '2025-05-31T20:00:00'
  },
];

export const mockAccountTransactions: AccountTransaction[] = [
  {
    id: 'tx_1', accountId: 'acc_e1', enterpriseId: 'e1', type: 'deposit',
    amount: 15000000, description: '初始资金存入',
    createdAt: '2025-01-01T00:00:00'
  },
  {
    id: 'tx_2', accountId: 'acc_e2', enterpriseId: 'e2', type: 'deposit',
    amount: 12000000, description: '初始资金存入',
    createdAt: '2025-01-01T00:00:00'
  },
  {
    id: 'tx_3', accountId: 'acc_ent4', enterpriseId: 'ent4', type: 'deposit',
    amount: 15000000, description: '初始资金存入',
    createdAt: '2025-01-01T00:00:00'
  },
  {
    id: 'tx_4', accountId: 'acc_ent4', enterpriseId: 'ent4', type: 'trade_out',
    amount: 5760000, relatedContractId: 'ctr1', relatedOrderId: 'ord3',
    description: '购买配额80,000吨，单价72.00元，交易金额5,760,000元',
    createdAt: '2025-06-05T09:45:00'
  },
  {
    id: 'tx_5', accountId: 'acc_e2', enterpriseId: 'e2', type: 'trade_in',
    amount: 5760000, relatedContractId: 'ctr1', relatedOrderId: 'ord2',
    description: '出售配额80,000吨，单价72.00元，交易金额5,760,000元',
    createdAt: '2025-06-05T09:45:00'
  },
  {
    id: 'tx_6', accountId: 'acc_ent4', enterpriseId: 'ent4', type: 'fee',
    amount: 5760, relatedContractId: 'ctr1',
    description: '交易手续费（0.1%）',
    createdAt: '2025-06-05T09:45:00'
  },
  {
    id: 'tx_7', accountId: 'acc_e2', enterpriseId: 'e2', type: 'fee',
    amount: 5760, relatedContractId: 'ctr1',
    description: '交易手续费（0.1%）',
    createdAt: '2025-06-05T09:45:00'
  },
];

export const loginCredentials: Record<string, Record<string, string>> = {
  enterprise: { enterprise1: '123456', enterprise2: '123456', enterprise3: '123456' },
  verification: { verification1: '123456', verification2: '123456' },
  operator: { operator1: '123456', operator2: '123456' },
  supervisor: { supervisor1: '123456', supervisor2: '123456' },
  finance: { finance1: '123456', finance2: '123456' },
};
