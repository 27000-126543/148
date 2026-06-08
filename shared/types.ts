export type UserRole = 'enterprise' | 'verification' | 'operator' | 'supervisor' | 'finance';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  company?: string;
  avatar?: string;
}

export interface EmissionData {
  [key: string]: unknown;
  id: string;
  enterpriseId: string;
  enterpriseName: string;
  year: number;
  industry: string;
  scope1: number;
  scope2: number;
  scope3: number;
  totalEmission: number;
  outputValue: number;
  status: 'draft' | 'submitted' | 'verified' | 'rejected';
  submittedAt?: string;
  verifiedAt?: string;
}

export interface Quota {
  [key: string]: unknown;
  id: string;
  enterpriseId: string;
  enterpriseName: string;
  year: number;
  industry: string;
  baseQuota: number;
  allocationFactor: number;
  finalQuota: number;
  actualEmission: number;
  surplus: number;
  status: 'calculated' | 'adjusted' | 'final';
  complianceRate?: number;
}

export interface TradeOrder {
  [key: string]: unknown;
  id: string;
  enterpriseId: string;
  enterpriseName: string;
  type: 'buy' | 'sell';
  price: number;
  quantity: number;
  deliveryDate: string;
  status: 'pending' | 'matched' | 'cancelled' | 'completed';
  createdAt: string;
  matchedAt?: string;
  contractId?: string;
  frozenAmount?: number;
  frozenFee?: number;
}

export interface TradeContract {
  [key: string]: unknown;
  id: string;
  orderId: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  price: number;
  quantity: number;
  totalAmount: number;
  fee: number;
  buyerFee: number;
  sellerFee: number;
  totalFee: number;
  deliveryDate: string;
  status: 'locked' | 'delivered' | 'settled';
  createdAt: string;
  contractNo: string;
}

export interface VerificationReport {
  [key: string]: unknown;
  id: string;
  emissionDataId: string;
  enterpriseId: string;
  enterpriseName: string;
  verificationAgency: string;
  year: number;
  reportUrl: string;
  verifiedEmission: number;
  deviation: number;
  deviationPercent: number;
  isAbnormal: boolean;
  abnormalReason?: string;
  status: 'pending' | 'review' | 'approved' | 'rejected';
  submittedAt: string;
  reviewedAt?: string;
}

export interface TradeSettings {
  [key: string]: unknown;
  id: string;
  dailyPriceLimit: number;
  feeRate: number;
  minPrice: number;
  maxPrice: number;
  updatedAt: string;
  updatedBy: string;
}

export type NotificationType = 'emission' | 'trade' | 'verification' | 'quota' | 'finance' | 'system';

export interface Notification {
  [key: string]: unknown;
  id: string;
  userId: string;
  userRole: UserRole;
  type: NotificationType;
  title: string;
  content: string;
  relatedId?: string;
  relatedType?: string;
  hasVoucher: boolean;
  voucherUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface SettlementRecord {
  [key: string]: unknown;
  id: string;
  date: string;
  totalTrades: number;
  totalVolume: number;
  totalAmount: number;
  totalFee: number;
  status: 'pending' | 'completed';
  createdAt: string;
}

export interface MonthlyReport {
  [key: string]: unknown;
  id: string;
  year: number;
  month: number;
  totalTrades: number;
  totalVolume: number;
  totalAmount: number;
  totalFee: number;
  activeEnterprises: number;
  avgPrice: number;
  reportUrl: string;
  createdAt: string;
}

export interface IndustryBenchmark {
  industry: string;
  benchmarkValue: number;
  unit: string;
  year: number;
}

export interface MarketTicker {
  currentPrice: number;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  change: number;
  changePercent: number;
  volume: number;
  amount: number;
  timestamp: string;
}

export interface KLineData {
  time: string;
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number;
}

export interface OrderBook {
  bids: { price: number; quantity: number }[];
  asks: { price: number; quantity: number }[];
}

export interface HeatmapData {
  industry: string;
  region: string;
  intensity: number;
  emission: number;
  enterprises: number;
}

export interface RankingData {
  [key: string]: unknown;
  rank: number;
  name: string;
  industry: string;
  complianceRate: number;
  quota: number;
  emission: number;
  trend: 'up' | 'down' | 'stable';
}

export interface Account {
  id: string;
  enterpriseId: string;
  enterpriseName: string;
  balance: number;
  frozenBalance: number;
  quotaBalance: number;
  frozenQuota: number;
  updatedAt: string;
}

export interface AccountTransaction {
  id: string;
  accountId: string;
  enterpriseId: string;
  type: 'deposit' | 'withdraw' | 'trade_in' | 'trade_out' | 'fee' | 'settlement_in' | 'settlement_out' | 'quota_in' | 'quota_out' | 'freeze' | 'unfreeze';
  amount: number;
  quotaAmount?: number;
  relatedContractId?: string;
  relatedOrderId?: string;
  description: string;
  createdAt: string;
}

export interface AssetReport {
  enterpriseId: string;
  enterpriseName: string;
  year: number;
  industry: string;
  totalQuota: number;
  usedQuota: number;
  surplusQuota: number;
  marketValue: number;
  tradedVolume: number;
  tradedAmount: number;
  carbonIntensity: number;
  industryAvgIntensity: number;
  recommendations: string[];
  generatedAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
  role: UserRole;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
