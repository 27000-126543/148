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
  Account,
  AccountTransaction,
} from '../../shared/types';

import {
  mockUsers,
  mockEmissionData,
  mockQuotas,
  mockTradeOrders,
  mockTradeContracts,
  mockVerificationReports,
  mockTradeSettings,
  mockNotifications,
  mockSettlementRecords,
  mockMonthlyReports,
  industryBenchmarks,
  mockMarketTicker,
  mockKLineData,
  mockOrderBook,
  mockHeatmapData,
  mockRankingData,
  loginCredentials,
  mockAccounts,
  mockAccountTransactions,
} from '../../shared/mockData';

interface DataStore {
  users: User[];
  emissionData: EmissionData[];
  quotas: Quota[];
  tradeOrders: TradeOrder[];
  tradeContracts: TradeContract[];
  verificationReports: VerificationReport[];
  tradeSettings: TradeSettings;
  notifications: Notification[];
  settlementRecords: SettlementRecord[];
  monthlyReports: MonthlyReport[];
  industryBenchmarks: IndustryBenchmark[];
  marketTicker: MarketTicker;
  klineData: KLineData[];
  orderBook: OrderBook;
  heatmapData: HeatmapData[];
  rankingData: RankingData[];
  accounts: Account[];
  accountTransactions: AccountTransaction[];
  exchangeAccount: { balance: number; feeIncome: number };
  loginCredentials: Record<string, Record<string, string>>;
}

export const dataStore: DataStore = {
  users: [...mockUsers],
  emissionData: [...mockEmissionData],
  quotas: [...mockQuotas],
  tradeOrders: [...mockTradeOrders],
  tradeContracts: [...mockTradeContracts],
  verificationReports: [...mockVerificationReports],
  tradeSettings: { ...mockTradeSettings },
  notifications: [...mockNotifications],
  settlementRecords: [...mockSettlementRecords],
  monthlyReports: [...mockMonthlyReports],
  industryBenchmarks: [...industryBenchmarks],
  marketTicker: { ...mockMarketTicker },
  klineData: [...mockKLineData],
  orderBook: { ...mockOrderBook },
  heatmapData: [...mockHeatmapData],
  rankingData: [...mockRankingData],
  accounts: [...mockAccounts],
  accountTransactions: [...mockAccountTransactions],
  exchangeAccount: { balance: 0, feeIncome: 0 },
  loginCredentials: { ...loginCredentials },
};

export const generateId = (prefix: string): string => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

export const formatNumber = (num: number): string => {
  return num.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
};

export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const formatDateTime = (date: Date): string => {
  return date.toISOString().replace('T', ' ').substr(0, 19);
};
