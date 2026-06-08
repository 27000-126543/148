import { TradeOrder, TradeContract, Notification, EmissionData, VerificationReport, MonthlyReport, SettlementRecord, Account, AccountTransaction } from '../../shared/types';
import { dataStore, generateId, formatDateTime, formatDate } from '../store';

export const getOrCreateAccount = (enterpriseId: string, enterpriseName: string): Account => {
  let account = dataStore.accounts.find(a => a.enterpriseId === enterpriseId);
  if (!account) {
    account = {
      id: generateId('acc'),
      enterpriseId,
      enterpriseName,
      balance: 0,
      frozenBalance: 0,
      quotaBalance: 0,
      frozenQuota: 0,
      updatedAt: formatDateTime(new Date()),
    };
    dataStore.accounts.push(account);
  }
  return account;
};

export const createAccountTransaction = (
  accountId: string,
  enterpriseId: string,
  type: AccountTransaction['type'],
  amount: number,
  description: string,
  relatedContractId?: string,
  relatedOrderId?: string,
  quotaAmount?: number
): AccountTransaction => {
  const transaction: AccountTransaction = {
    id: generateId('tx'),
    accountId,
    enterpriseId,
    type,
    amount,
    quotaAmount,
    relatedContractId,
    relatedOrderId,
    description,
    createdAt: formatDateTime(new Date()),
  };
  dataStore.accountTransactions.unshift(transaction);
  return transaction;
};

export const updateAccountBalance = (
  enterpriseId: string,
  enterpriseName: string,
  amountChange: number,
  frozenChange: number = 0,
  quotaChange: number = 0,
  frozenQuotaChange: number = 0
): Account => {
  const account = getOrCreateAccount(enterpriseId, enterpriseName);
  account.balance += amountChange;
  account.frozenBalance += frozenChange;
  account.quotaBalance += quotaChange;
  account.frozenQuota += frozenQuotaChange;
  account.updatedAt = formatDateTime(new Date());
  return account;
};

export const matchOrders = (): TradeContract[] => {
  const contracts: TradeContract[] = [];
  const pendingBuyOrders = dataStore.tradeOrders
    .filter(o => o.type === 'buy' && o.status === 'pending')
    .sort((a, b) => b.price - a.price || new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  
  const pendingSellOrders = dataStore.tradeOrders
    .filter(o => o.type === 'sell' && o.status === 'pending')
    .sort((a, b) => a.price - b.price || new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  for (const buyOrder of pendingBuyOrders) {
    for (const sellOrder of pendingSellOrders) {
      if (sellOrder.status !== 'pending') continue;
      if (buyOrder.price >= sellOrder.price && 
          buyOrder.deliveryDate === sellOrder.deliveryDate &&
          buyOrder.quantity === sellOrder.quantity) {
        
        const matchPrice = (buyOrder.price + sellOrder.price) / 2;
        const quantity = Math.min(buyOrder.quantity, sellOrder.quantity);
        const totalAmount = matchPrice * quantity;
        const singleFee = totalAmount * (dataStore.tradeSettings.feeRate / 100);
        const totalFee = singleFee * 2;
        
        const contract: TradeContract = {
          id: generateId('ctr'),
          orderId: buyOrder.id,
          buyerId: buyOrder.enterpriseId,
          buyerName: buyOrder.enterpriseName,
          sellerId: sellOrder.enterpriseId,
          sellerName: sellOrder.enterpriseName,
          price: matchPrice,
          quantity,
          totalAmount,
          fee: singleFee,
          buyerFee: singleFee,
          sellerFee: singleFee,
          totalFee,
          deliveryDate: buyOrder.deliveryDate,
          status: 'locked',
          createdAt: formatDateTime(new Date()),
          contractNo: `CEA-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}-${String(dataStore.tradeContracts.length + 1).padStart(4, '0')}`,
        };

        buyOrder.status = 'matched';
        buyOrder.matchedAt = formatDateTime(new Date());
        buyOrder.contractId = contract.id;
        
        sellOrder.status = 'matched';
        sellOrder.matchedAt = formatDateTime(new Date());
        sellOrder.contractId = contract.id;

        const buyerAccount = updateAccountBalance(
          buyOrder.enterpriseId, buyOrder.enterpriseName,
          0, 0,
          quantity, 0
        );
        createAccountTransaction(
          buyerAccount.id, buyOrder.enterpriseId, 'quota_in',
          0,
          `买入配额${quantity.toLocaleString()}吨，单价${matchPrice.toFixed(2)}元`,
          contract.id, buyOrder.id, quantity
        );

        const sellerAccount = updateAccountBalance(
          sellOrder.enterpriseId, sellOrder.enterpriseName,
          0, 0,
          -quantity, -quantity
        );
        createAccountTransaction(
          sellerAccount.id, sellOrder.enterpriseId, 'quota_out',
          0,
          `卖出配额${quantity.toLocaleString()}吨，单价${matchPrice.toFixed(2)}元`,
          contract.id, sellOrder.id, -quantity
        );

        const buyerQuota = dataStore.quotas.find(q => q.enterpriseId === buyOrder.enterpriseId && q.year === new Date().getFullYear() - 1);
        if (buyerQuota) {
          buyerQuota.finalQuota += quantity;
          buyerQuota.surplus += quantity;
        }
        
        const sellerQuota = dataStore.quotas.find(q => q.enterpriseId === sellOrder.enterpriseId && q.year === new Date().getFullYear() - 1);
        if (sellerQuota) {
          sellerQuota.finalQuota -= quantity;
          sellerQuota.surplus -= quantity;
        }

        dataStore.tradeContracts.push(contract);
        contracts.push(contract);

        createMatchNotifications(buyOrder, sellOrder, contract);
        
        break;
      }
    }
  }

  return contracts;
};

const createMatchNotifications = (buyOrder: TradeOrder, sellOrder: TradeOrder, contract: TradeContract) => {
  const buyerNotification: Notification = {
    id: generateId('n'),
    userId: buyOrder.enterpriseId,
    userRole: 'enterprise',
    type: 'trade',
    title: '交易撮合成功',
    content: `您的买单（ID: ${buyOrder.id}）已撮合成功，成交价格${contract.price.toFixed(2)}元/吨，成交数量${contract.quantity.toLocaleString()}吨，交易金额${contract.totalAmount.toLocaleString()}元，您应付手续费${contract.buyerFee.toLocaleString()}元。`,
    relatedId: contract.id,
    relatedType: 'contract',
    hasVoucher: true,
    voucherUrl: `/vouchers/contract-${contract.id}.pdf`,
    isRead: false,
    createdAt: formatDateTime(new Date()),
  };

  const sellerNotification: Notification = {
    id: generateId('n'),
    userId: sellOrder.enterpriseId,
    userRole: 'enterprise',
    type: 'trade',
    title: '交易撮合成功',
    content: `您的卖单（ID: ${sellOrder.id}）已撮合成功，成交价格${contract.price.toFixed(2)}元/吨，成交数量${contract.quantity.toLocaleString()}吨，交易金额${contract.totalAmount.toLocaleString()}元，您应付手续费${contract.sellerFee.toLocaleString()}元。`,
    relatedId: contract.id,
    relatedType: 'contract',
    hasVoucher: true,
    voucherUrl: `/vouchers/contract-${contract.id}.pdf`,
    isRead: false,
    createdAt: formatDateTime(new Date()),
  };

  dataStore.notifications.unshift(buyerNotification, sellerNotification);
};

export const calculateQuota = (emissionData: EmissionData) => {
  const benchmark = dataStore.industryBenchmarks.find(b => b.industry === emissionData.industry);
  if (!benchmark) return null;

  const baseQuota = emissionData.outputValue * benchmark.benchmarkValue;
  const allocationFactor = 1.0;
  const finalQuota = baseQuota * allocationFactor;
  const surplus = finalQuota - emissionData.totalEmission;
  const complianceRate = (finalQuota / emissionData.totalEmission) * 100;

  const quota = {
    id: generateId('q'),
    enterpriseId: emissionData.enterpriseId,
    enterpriseName: emissionData.enterpriseName,
    year: emissionData.year,
    industry: emissionData.industry,
    baseQuota,
    allocationFactor,
    finalQuota,
    actualEmission: emissionData.totalEmission,
    surplus,
    status: 'calculated' as const,
    complianceRate,
  };

  const existingIndex = dataStore.quotas.findIndex(q => q.enterpriseId === emissionData.enterpriseId && q.year === emissionData.year);
  if (existingIndex >= 0) {
    dataStore.quotas[existingIndex] = quota;
  } else {
    dataStore.quotas.push(quota);
  }

  const account = getOrCreateAccount(emissionData.enterpriseId, emissionData.enterpriseName);
  account.quotaBalance = quota.surplus;
  account.updatedAt = formatDateTime(new Date());

  const notification: Notification = {
    id: generateId('n'),
    userId: emissionData.enterpriseId,
    userRole: 'enterprise',
    type: 'quota',
    title: `${emissionData.year}年度配额计算完成`,
    content: `贵公司${emissionData.year}年度配额计算已完成，获得配额${finalQuota.toLocaleString()}吨，实际排放${emissionData.totalEmission.toLocaleString()}吨，${surplus >= 0 ? '盈余' : '缺口'}${Math.abs(surplus).toLocaleString()}吨。`,
    relatedId: quota.id,
    relatedType: 'quota',
    hasVoucher: true,
    voucherUrl: `/vouchers/quota-${emissionData.year}-${emissionData.enterpriseId}.pdf`,
    isRead: false,
    createdAt: formatDateTime(new Date()),
  };
  dataStore.notifications.unshift(notification);

  return quota;
};

export const verifyEmissionData = (report: VerificationReport) => {
  const emissionData = dataStore.emissionData.find(e => e.id === report.emissionDataId);
  if (!emissionData) return null;

  const deviation = report.verifiedEmission - emissionData.totalEmission;
  const deviationPercent = (deviation / emissionData.totalEmission) * 100;
  
  report.deviation = deviation;
  report.deviationPercent = deviationPercent;
  report.isAbnormal = Math.abs(deviationPercent) > 5;

  if (report.isAbnormal) {
    report.status = 'review';
    report.abnormalReason = `数据偏差${deviationPercent > 0 ? '+' : ''}${deviationPercent.toFixed(2)}%，超过5%阈值，需要人工复核`;

    const supervisorUsers = dataStore.users.filter(u => u.role === 'supervisor');
    supervisorUsers.forEach(supervisor => {
      const notification: Notification = {
        id: generateId('n'),
        userId: supervisor.id,
        userRole: 'supervisor',
        type: 'verification',
        title: '待复查核查报告',
        content: `${report.enterpriseName}${report.year}年度核查报告标记为异常，偏差率${deviationPercent.toFixed(2)}%，请及时审核处理。`,
        relatedId: report.id,
        relatedType: 'verification',
        hasVoucher: true,
        voucherUrl: report.reportUrl,
        isRead: false,
        createdAt: formatDateTime(new Date()),
      };
      dataStore.notifications.unshift(notification);
    });

    const agencyNotification: Notification = {
      id: generateId('n'),
      userId: dataStore.users.find(u => u.company === report.verificationAgency)?.id || 'v1',
      userRole: 'verification',
      type: 'verification',
      title: '核查报告标记异常',
      content: `您上传的${report.enterpriseName}${report.year}年度核查报告已标记为异常，偏差率${deviationPercent.toFixed(2)}%，请等待监管员审核。`,
      relatedId: report.id,
      relatedType: 'verification',
      hasVoucher: false,
      isRead: false,
      createdAt: formatDateTime(new Date()),
    };
    dataStore.notifications.unshift(agencyNotification);
  } else {
    report.status = 'approved';
    report.reviewedAt = formatDateTime(new Date());
    emissionData.status = 'verified';
    emissionData.verifiedAt = formatDateTime(new Date());
    
    calculateQuota(emissionData);
  }

  return report;
};

export const generateMonthlyReport = (year: number, month: number, force: boolean = false) => {
  const existingReport = dataStore.monthlyReports.find(r => r.year === year && r.month === month);
  if (existingReport && !force) {
    return existingReport;
  }

  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = new Date(year, month, 0);
  
  const monthContracts = dataStore.tradeContracts.filter(c => {
    const contractDate = new Date(c.createdAt);
    return contractDate >= monthStart && contractDate <= monthEnd;
  });

  const totalTrades = monthContracts.length;
  const totalVolume = monthContracts.reduce((sum, c) => sum + c.quantity, 0);
  const totalAmount = monthContracts.reduce((sum, c) => sum + c.totalAmount, 0);
  const totalFee = monthContracts.reduce((sum, c) => sum + c.fee * 2, 0);
  const activeEnterprises = new Set(monthContracts.flatMap(c => [c.buyerId, c.sellerId])).size;
  const avgPrice = totalVolume > 0 ? totalAmount / totalVolume : 0;

  const report: MonthlyReport = {
    id: existingReport?.id || generateId('mr'),
    year,
    month,
    totalTrades,
    totalVolume,
    totalAmount,
    totalFee,
    activeEnterprises,
    avgPrice,
    reportUrl: `/reports/monthly-${year}-${String(month).padStart(2, '0')}.pdf`,
    createdAt: formatDateTime(new Date()),
  };

  if (existingReport) {
    const index = dataStore.monthlyReports.findIndex(r => r.id === existingReport.id);
    dataStore.monthlyReports[index] = report;
  } else {
    dataStore.monthlyReports.push(report);
  }

  const financeUsers = dataStore.users.filter(u => u.role === 'finance');
  financeUsers.forEach(finance => {
    const notification: Notification = {
      id: generateId('n'),
      userId: finance.id,
      userRole: 'finance',
      type: 'finance',
      title: `${year}年${month}月运营报表已生成`,
      content: `${year}年${month}月交易所运营报表已生成，总交易额${(totalAmount / 100000000).toFixed(2)}亿元，手续费收入${(totalFee / 10000).toFixed(1)}万元，活跃企业${activeEnterprises}家，均价${avgPrice.toFixed(2)}元/吨。`,
      relatedId: report.id,
      relatedType: 'monthly-report',
      hasVoucher: true,
      voucherUrl: report.reportUrl,
      isRead: false,
      createdAt: formatDateTime(new Date()),
    };
    dataStore.notifications.unshift(notification);
  });

  return report;
};

export const generateDailySettlement = (date: Date, force: boolean = false) => {
  const dateStr = formatDate(date);
  const existingSettlement = dataStore.settlementRecords.find(s => s.date === dateStr);
  
  if (existingSettlement && !force) {
    return existingSettlement;
  }

  const dayStart = new Date(dateStr + 'T00:00:00');
  const dayEnd = new Date(dateStr + 'T23:59:59');
  
  const dayContracts = dataStore.tradeContracts.filter(c => {
    const contractDate = new Date(c.createdAt);
    return contractDate >= dayStart && contractDate <= dayEnd;
  });

  const totalTrades = dayContracts.length;
  const totalVolume = dayContracts.reduce((sum, c) => sum + c.quantity, 0);
  const totalAmount = dayContracts.reduce((sum, c) => sum + c.totalAmount, 0);
  const totalFee = dayContracts.reduce((sum, c) => sum + c.totalFee, 0);

  const settlement: SettlementRecord = {
    id: existingSettlement?.id || generateId('set'),
    date: dateStr,
    totalTrades,
    totalVolume,
    totalAmount,
    totalFee,
    status: 'completed',
    createdAt: existingSettlement?.createdAt || formatDateTime(new Date()),
  };

  if (existingSettlement) {
    const index = dataStore.settlementRecords.findIndex(s => s.id === existingSettlement.id);
    dataStore.settlementRecords[index] = settlement;
  } else {
    dataStore.settlementRecords.unshift(settlement);
  }

  dayContracts.forEach(contract => {
    if (contract.status !== 'settled') {
      contract.status = 'settled';
      
      const buyOrder = dataStore.tradeOrders.find(o => o.contractId === contract.id && o.type === 'buy');
      const frozenAmount = buyOrder?.frozenAmount ?? contract.totalAmount;
      const frozenFee = buyOrder?.frozenFee ?? contract.fee;
      const totalFrozen = frozenAmount + frozenFee;
      const totalActual = contract.totalAmount + contract.fee;
      const diffAmount = totalFrozen - totalActual;
      
      const buyerAccount = updateAccountBalance(
        contract.buyerId, contract.buyerName,
        diffAmount > 0 ? diffAmount : 0, -totalFrozen,
        0, 0
      );
      createAccountTransaction(
        buyerAccount.id, contract.buyerId, 'settlement_out',
        totalActual,
        `清算结转：购买配额${contract.quantity.toLocaleString()}吨，成交价${contract.price.toFixed(2)}元，成交额${contract.totalAmount.toLocaleString()}元，手续费${contract.fee.toFixed(2)}元`,
        contract.id
      );
      
      if (diffAmount > 0) {
        createAccountTransaction(
          buyerAccount.id, contract.buyerId, 'unfreeze',
          diffAmount,
          `差价退回：委托价${(buyOrder?.price ?? contract.price).toFixed(2)}元，成交价${contract.price.toFixed(2)}元，退回多冻结资金${diffAmount.toFixed(2)}元`,
          contract.id
        );
      }
      
      const sellerAccount = updateAccountBalance(
        contract.sellerId, contract.sellerName,
        contract.totalAmount - contract.fee, 0,
        0, 0
      );
      createAccountTransaction(
        sellerAccount.id, contract.sellerId, 'settlement_in',
        contract.totalAmount - contract.fee,
        `清算入账：出售配额${contract.quantity.toLocaleString()}吨，成交价${contract.price.toFixed(2)}元，成交额${contract.totalAmount.toLocaleString()}元，扣手续费${contract.fee.toFixed(2)}元，实收${(contract.totalAmount - contract.fee).toFixed(2)}元`,
        contract.id
      );
      
      dataStore.exchangeAccount.feeIncome += contract.totalFee;
      dataStore.exchangeAccount.balance += contract.totalFee;
    }
  });

  if (!existingSettlement || force) {
    const financeUsers = dataStore.users.filter(u => u.role === 'finance');
    financeUsers.forEach(finance => {
      const existingNotification = dataStore.notifications.find(
        n => n.relatedId === settlement.id && n.relatedType === 'settlement' && n.userId === finance.id
      );
      if (!existingNotification) {
        const notification: Notification = {
          id: generateId('n'),
          userId: finance.id,
          userRole: 'finance',
          type: 'finance',
          title: `${dateStr}清算完成`,
          content: `${dateStr}交易清算已完成，成交${totalTrades}笔，成交量${totalVolume.toLocaleString()}吨，成交额${(totalAmount / 10000).toFixed(2)}万元，手续费收入${(totalFee / 10000).toFixed(2)}万元。`,
          relatedId: settlement.id,
          relatedType: 'settlement',
          hasVoucher: true,
          voucherUrl: `/vouchers/settlement-${dateStr}.pdf`,
          isRead: false,
          createdAt: formatDateTime(new Date()),
        };
        dataStore.notifications.unshift(notification);
      }
    });

    const enterpriseIds = new Set(dayContracts.flatMap(c => [c.buyerId, c.sellerId]));
    enterpriseIds.forEach(enterpriseId => {
      const enterpriseContracts = dayContracts.filter(c => c.buyerId === enterpriseId || c.sellerId === enterpriseId);
      
      const existingNotification = dataStore.notifications.find(
        n => n.relatedId === settlement.id && n.relatedType === 'settlement' && n.userId === enterpriseId
      );
      if (!existingNotification) {
        const notification: Notification = {
          id: generateId('n'),
          userId: enterpriseId,
          userRole: 'enterprise',
          type: 'finance',
          title: `${dateStr}交易清算完成`,
          content: `贵公司${dateStr}共有${enterpriseContracts.length}笔交易完成清算，请查看资金账户变动详情。`,
          relatedId: settlement.id,
          relatedType: 'settlement',
          hasVoucher: true,
          voucherUrl: `/vouchers/settlement-${dateStr}-${enterpriseId}.pdf`,
          isRead: false,
          createdAt: formatDateTime(new Date()),
        };
        dataStore.notifications.unshift(notification);
      }
    });
  }

  return settlement;
};

export const checkMonthlyReportAutoGenerate = () => {
  const now = new Date();
  const today = now.getDate();
  
  if (today === 1) {
    const lastMonth = now.getMonth() === 0 ? 12 : now.getMonth();
    const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
    
    const existingReport = dataStore.monthlyReports.find(r => r.year === year && r.month === lastMonth);
    if (!existingReport) {
      generateMonthlyReport(year, lastMonth, false);
    }
  }
};

export const updateMarketTicker = () => {
  const lastPrice = dataStore.marketTicker.currentPrice;
  const change = (Math.random() - 0.5) * 2;
  const newPrice = Math.max(30, Math.min(150, lastPrice + change));
  
  dataStore.marketTicker = {
    ...dataStore.marketTicker,
    currentPrice: Number(newPrice.toFixed(2)),
    change: Number((newPrice - dataStore.marketTicker.openPrice).toFixed(2)),
    changePercent: Number(((newPrice - dataStore.marketTicker.openPrice) / dataStore.marketTicker.openPrice * 100).toFixed(2)),
    highPrice: Number(Math.max(dataStore.marketTicker.highPrice, newPrice).toFixed(2)),
    lowPrice: Number(Math.min(dataStore.marketTicker.lowPrice, newPrice).toFixed(2)),
    timestamp: formatDateTime(new Date()),
  };

  return dataStore.marketTicker;
};

export const createEmissionSubmissionNotification = (emissionData: EmissionData) => {
  const notification: Notification = {
    id: generateId('n'),
    userId: emissionData.enterpriseId,
    userRole: 'enterprise',
    type: 'emission',
    title: '碳排放数据已提交',
    content: `贵公司${emissionData.year}年度碳排放数据已成功提交，总排放量${emissionData.totalEmission.toLocaleString()}吨，等待核查机构核查。`,
    relatedId: emissionData.id,
    relatedType: 'emission',
    hasVoucher: true,
    voucherUrl: `/vouchers/emission-${emissionData.year}-${emissionData.enterpriseId}.pdf`,
    isRead: false,
    createdAt: formatDateTime(new Date()),
  };
  dataStore.notifications.unshift(notification);
};
