import express from 'express';
import { dataStore, generateId, formatDateTime } from '../store';
import { ApiResponse, Account, AccountTransaction } from '../../shared/types';
import { getOrCreateAccount } from '../services/matchingEngine';

const router = express.Router();

router.get('/', (req, res) => {
  const { enterpriseId } = req.query;
  let accounts = [...dataStore.accounts];
  
  if (enterpriseId) {
    accounts = accounts.filter(a => a.enterpriseId === enterpriseId);
  }
  
  res.json({
    success: true,
    data: accounts,
  } as ApiResponse<Account[]>);
});

router.get('/:id', (req, res) => {
  const account = dataStore.accounts.find(a => a.id === req.params.id);
  
  if (!account) {
    return res.status(404).json({
      success: false,
      error: '账户不存在',
    } as ApiResponse<null>);
  }
  
  res.json({
    success: true,
    data: account,
  } as ApiResponse<Account>);
});

router.get('/enterprise/:enterpriseId', (req, res) => {
  let account = dataStore.accounts.find(a => a.enterpriseId === req.params.enterpriseId);
  
  if (!account) {
    const user = dataStore.users.find(u => u.id === req.params.enterpriseId);
    const enterpriseName = user?.company || '未知企业';
    account = getOrCreateAccount(req.params.enterpriseId, enterpriseName);
  }
  
  res.json({
    success: true,
    data: account,
  } as ApiResponse<Account>);
});

router.get('/:id/transactions', (req, res) => {
  const { type } = req.query;
  let transactions = dataStore.accountTransactions.filter(
    t => t.accountId === req.params.id
  );
  
  if (type) {
    transactions = transactions.filter(t => t.type === type);
  }
  
  transactions = transactions.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  
  res.json({
    success: true,
    data: transactions,
  } as ApiResponse<AccountTransaction[]>);
});

router.get('/enterprise/:enterpriseId/transactions', (req, res) => {
  const { type } = req.query;
  
  let account = dataStore.accounts.find(a => a.enterpriseId === req.params.enterpriseId);
  if (!account) {
    const user = dataStore.users.find(u => u.id === req.params.enterpriseId);
    const enterpriseName = user?.company || '未知企业';
    account = getOrCreateAccount(req.params.enterpriseId, enterpriseName);
  }
  
  let transactions = dataStore.accountTransactions.filter(
    t => t.enterpriseId === req.params.enterpriseId
  );
  
  if (type) {
    transactions = transactions.filter(t => t.type === type);
  }
  
  transactions = transactions.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  
  res.json({
    success: true,
    data: transactions,
  } as ApiResponse<AccountTransaction[]>);
});

router.get('/exchange/summary', (req, res) => {
  res.json({
    success: true,
    data: {
      balance: dataStore.exchangeAccount.balance,
      feeIncome: dataStore.exchangeAccount.feeIncome,
      totalAccounts: dataStore.accounts.length,
      totalTransactions: dataStore.accountTransactions.length,
    },
  } as ApiResponse<null>);
});

router.post('/:id/deposit', (req, res) => {
  const { amount } = req.body;
  const account = dataStore.accounts.find(a => a.id === req.params.id);
  
  if (!account) {
    return res.status(404).json({
      success: false,
      error: '账户不存在',
    } as ApiResponse<null>);
  }
  
  if (!amount || amount <= 0) {
    return res.status(400).json({
      success: false,
      error: '请输入有效的充值金额',
    } as ApiResponse<null>);
  }
  
  account.balance += amount;
  account.updatedAt = formatDateTime(new Date());
  
  const transaction: AccountTransaction = {
    id: generateId('tx'),
    accountId: account.id,
    enterpriseId: account.enterpriseId,
    type: 'deposit',
    amount,
    description: `账户充值${amount.toLocaleString()}元`,
    createdAt: formatDateTime(new Date()),
  };
  dataStore.accountTransactions.unshift(transaction);
  
  res.json({
    success: true,
    data: { account, transaction },
    message: '充值成功',
  } as ApiResponse<null>);
});

export default router;
