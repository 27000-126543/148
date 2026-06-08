import axios from 'axios';
import {
  User,
  LoginRequest,
  LoginResponse,
  EmissionData,
  Quota,
  TradeOrder,
  TradeContract,
  VerificationReport,
  TradeSettings,
  Notification,
  SettlementRecord,
  MonthlyReport,
  MarketTicker,
  KLineData,
  OrderBook,
  HeatmapData,
  RankingData,
  AssetReport,
  Account,
  AccountTransaction,
  ApiResponse,
} from '../../shared/types';
import { generateAssetReport } from '../../shared/mockData';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('carbon_token');
  const userId = localStorage.getItem('carbon_user_id');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (userId) {
    config.headers['X-User-Id'] = userId;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('carbon_token');
      localStorage.removeItem('carbon_user_id');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const handleResponse = <T>(response: { data: ApiResponse<T> }): T => {
  if (!response.data.success) {
    throw new Error(response.data.error || '请求失败');
  }
  return response.data.data as T;
};

export const authAPI = {
  login: (data: LoginRequest): Promise<LoginResponse> =>
    api.post('/auth/login', data).then(handleResponse<LoginResponse>),
  
  getProfile: (): Promise<User> =>
    api.get('/auth/profile').then(handleResponse<User>),
};

export const emissionAPI = {
  getList: (params?: { enterpriseId?: string; year?: number; status?: string }): Promise<EmissionData[]> =>
    api.get('/emissions', { params }).then(handleResponse<EmissionData[]>),
  
  getDetail: (id: string): Promise<EmissionData> =>
    api.get(`/emissions/${id}`).then(handleResponse<EmissionData>),
  
  create: (data: Omit<EmissionData, 'id' | 'totalEmission' | 'status' | 'submittedAt'>): Promise<EmissionData> =>
    api.post('/emissions', data).then(handleResponse<EmissionData>),
  
  updateStatus: (id: string, status: string): Promise<EmissionData> =>
    api.put(`/emissions/${id}/status`, { status }).then(handleResponse<EmissionData>),
};

export const quotaAPI = {
  getList: (params?: { enterpriseId?: string; year?: number; industry?: string }): Promise<Quota[]> =>
    api.get('/quotas', { params }).then(handleResponse<Quota[]>),
  
  calculate: (emissionDataId: string): Promise<Quota> =>
    api.get('/quotas/calculate', { params: { emissionDataId } }).then(handleResponse<Quota>),
  
  getDetail: (id: string): Promise<Quota> =>
    api.get(`/quotas/${id}`).then(handleResponse<Quota>),
  
  updateFactor: (id: string, allocationFactor: number): Promise<Quota> =>
    api.put(`/quotas/${id}/factor`, { allocationFactor }).then(handleResponse<Quota>),
  
  getAssetReport: (enterpriseId: string, enterpriseName: string): Promise<AssetReport> =>
    Promise.resolve(generateAssetReport(enterpriseId, enterpriseName)),
};

export const orderAPI = {
  getList: (params?: { enterpriseId?: string; type?: string; status?: string; startDate?: string; endDate?: string }): Promise<TradeOrder[]> =>
    api.get('/orders', { params }).then(handleResponse<TradeOrder[]>),
  
  getDetail: (id: string): Promise<TradeOrder> =>
    api.get(`/orders/${id}`).then(handleResponse<TradeOrder>),
  
  create: (data: Omit<TradeOrder, 'id' | 'status' | 'createdAt'>): Promise<TradeOrder> =>
    api.post('/orders', data).then(handleResponse<TradeOrder>),
  
  cancel: (id: string): Promise<TradeOrder> =>
    api.put(`/orders/${id}/cancel`).then(handleResponse<TradeOrder>),
  
  match: (): Promise<{ contracts: TradeContract[]; message: string }> =>
    api.post('/orders/match').then(handleResponse<{ contracts: TradeContract[]; message: string }>),
};

export const contractAPI = {
  getList: (params?: { buyerId?: string; sellerId?: string; status?: string; startDate?: string; endDate?: string }): Promise<TradeContract[]> =>
    api.get('/contracts', { params }).then(handleResponse<TradeContract[]>),
  
  getDetail: (id: string): Promise<TradeContract> =>
    api.get(`/contracts/${id}`).then(handleResponse<TradeContract>),
  
  updateStatus: (id: string, status: string): Promise<TradeContract> =>
    api.put(`/contracts/${id}/status`, { status }).then(handleResponse<TradeContract>),
};

export const verificationAPI = {
  getList: (params?: { enterpriseId?: string; year?: number; status?: string }): Promise<VerificationReport[]> =>
    api.get('/verification', { params }).then(handleResponse<VerificationReport[]>),
  
  getDetail: (id: string): Promise<VerificationReport> =>
    api.get(`/verification/${id}`).then(handleResponse<VerificationReport>),
  
  upload: (data: Omit<VerificationReport, 'id' | 'deviation' | 'deviationPercent' | 'isAbnormal' | 'status' | 'submittedAt'>): Promise<VerificationReport> =>
    api.post('/verification', data).then(handleResponse<VerificationReport>),
  
  review: (id: string, status: 'approved' | 'rejected', reviewComment?: string): Promise<VerificationReport> =>
    api.put(`/verification/${id}/review`, { status, reviewComment }).then(handleResponse<VerificationReport>),
};

export const settingsAPI = {
  getTradeSettings: (): Promise<TradeSettings> =>
    api.get('/settings/trade').then(handleResponse<TradeSettings>),
  
  updateTradeSettings: (data: Partial<TradeSettings>): Promise<TradeSettings> =>
    api.put('/settings/trade', data).then(handleResponse<TradeSettings>),
};

export const supervisorAPI = {
  getHeatmapData: (): Promise<HeatmapData[]> =>
    api.get('/supervisor/heatmap').then(handleResponse<HeatmapData[]>),
  
  getRankingData: (params?: { industry?: string; limit?: number }): Promise<RankingData[]> =>
    api.get('/supervisor/ranking', { params }).then(handleResponse<RankingData[]>),
  
  getAllQuotas: (): Promise<Quota[]> =>
    api.get('/supervisor/quotas').then(handleResponse<Quota[]>),
};

export const financeAPI = {
  getSettlements: (params?: { startDate?: string; endDate?: string }): Promise<SettlementRecord[]> =>
    api.get('/finance/settlements', { params }).then(handleResponse<SettlementRecord[]>),
  
  getSettlementDetail: (date: string): Promise<{ settlement: SettlementRecord; contracts: TradeContract[] }> =>
    api.get(`/finance/settlement/${date}`).then(handleResponse<{ settlement: SettlementRecord; contracts: TradeContract[] }>),
  
  getMonthlyReports: (params?: { year?: number; month?: number }): Promise<MonthlyReport[]> =>
    api.get('/finance/monthly-reports', { params }).then(handleResponse<MonthlyReport[]>),
  
  autoCheckMonthlyReport: (): Promise<MonthlyReport | null> =>
    api.get('/finance/monthly-report/auto-check').then(handleResponse<MonthlyReport | null>),
  
  generateSettlement: (date: string, force?: boolean): Promise<SettlementRecord> =>
    api.post('/finance/settlement', { date, force }).then(handleResponse<SettlementRecord>),
  
  generateMonthlyReport: (year: number, month: number, force?: boolean): Promise<MonthlyReport> =>
    api.post('/finance/monthly-report', { year, month, force }).then(handleResponse<MonthlyReport>),
};

export interface VoucherInfo {
  downloadUrl: string;
  fileName: string;
  voucherType: string;
  voucherTypeName: string;
  content: unknown;
}

export const notificationAPI = {
  getList: (params?: { userId?: string; userRole?: string; type?: string; isRead?: boolean; limit?: number }): Promise<Notification[]> =>
    api.get('/notifications', { params }).then(handleResponse<Notification[]>),
  
  getUnreadCount: (): Promise<number> =>
    api.get('/notifications/unread-count').then(handleResponse<number>),
  
  markRead: (id: string): Promise<Notification> =>
    api.put(`/notifications/${id}/read`).then(handleResponse<Notification>),
  
  markAllRead: (params?: { userId?: string; userRole?: string }): Promise<{ count: number }> =>
    api.put('/notifications/read-all', params || {}).then(handleResponse<{ count: number }>),
  
  downloadVoucher: (id: string): Promise<VoucherInfo> =>
    api.get(`/notifications/${id}/voucher`).then(handleResponse<VoucherInfo>),
};

export const marketAPI = {
  getTicker: (autoUpdate = false): Promise<MarketTicker> =>
    api.get('/market/ticker', { params: { autoUpdate } }).then(handleResponse<MarketTicker>),
  
  getKLine: (params?: { period?: string; count?: number }): Promise<KLineData[]> =>
    api.get('/market/kline', { params }).then(handleResponse<KLineData[]>),
  
  getOrderBook: (depth = 5): Promise<OrderBook> =>
    api.get('/market/orderbook', { params: { depth } }).then(handleResponse<OrderBook>),
  
  getRecentTrades: (): Promise<Array<{ id: string; price: number; quantity: number; amount: number; time: string }>> =>
    api.get('/market/trades').then(handleResponse<Array<{ id: string; price: number; quantity: number; amount: number; time: string }>>),
};

export const accountAPI = {
  getList: (params?: { enterpriseId?: string }): Promise<Account[]> =>
    api.get('/accounts', { params }).then(handleResponse<Account[]>),
  
  getByEnterpriseId: (enterpriseId: string): Promise<Account> =>
    api.get(`/accounts/enterprise/${enterpriseId}`).then(handleResponse<Account>),
  
  getTransactions: (enterpriseId: string, params?: { type?: string }): Promise<AccountTransaction[]> =>
    api.get(`/accounts/enterprise/${enterpriseId}/transactions`, { params }).then(handleResponse<AccountTransaction[]>),
  
  getExchangeSummary: (): Promise<{ balance: number; feeIncome: number; totalAccounts: number; totalTransactions: number }> =>
    api.get('/accounts/exchange/summary').then(handleResponse<{ balance: number; feeIncome: number; totalAccounts: number; totalTransactions: number }>),
  
  deposit: (accountId: string, amount: number): Promise<{ account: Account; transaction: AccountTransaction }> =>
    api.post(`/accounts/${accountId}/deposit`, { amount }).then(handleResponse<{ account: Account; transaction: AccountTransaction }>),
};

export default api;
