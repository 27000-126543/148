## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层 (React + TypeScript)"
        A["登录认证模块"]
        B["企业工作台"]
        C["核查机构工作台"]
        D["交易所运营中心"]
        E["政府监管平台"]
        F["财务管理系统"]
        G["消息通知中心"]
        H["ECharts数据可视化"]
    end
    
    subgraph "后端层 (Express + TypeScript)"
        I["认证中间件"]
        J["权限控制"]
        K["碳排放服务"]
        L["交易撮合引擎"]
        M["核查服务"]
        N["监管服务"]
        O["财务服务"]
        P["消息推送服务"]
    end
    
    subgraph "数据层 (内存存储 + Mock)"
        Q["用户数据"]
        R["碳排放数据"]
        S["交易数据"]
        T["核查数据"]
        U["配额数据"]
        V["财务数据"]
    end
    
    A --> I
    B --> K
    C --> M
    D --> L
    E --> N
    F --> O
    G --> P
    H --> B
    H --> D
    H --> E
    
    I --> Q
    J --> Q
    K --> R
    K --> U
    L --> S
    L --> U
    M --> T
    M --> R
    N --> R
    N --> U
    O --> S
    O --> V
    P --> Q
```

## 2. 技术描述

- **前端技术栈**：React@18 + TypeScript + TailwindCSS@3 + Vite@5
- **状态管理**：Zustand@4
- **路由管理**：React Router DOM@6
- **数据可视化**：ECharts@5
- **图标库**：Lucide React@0.294
- **后端技术栈**：Express@4 + TypeScript
- **HTTP客户端**：Axios@1.6
- **项目初始化工具**：vite-init
- **数据存储**：内存对象存储（开发阶段），配合丰富的Mock数据

## 3. 路由定义

| 路由 | 页面 | 访问角色 | 说明 |
|------|------|----------|------|
| `/login` | 登录页 | 所有 | 角色选择、身份认证 |
| `/enterprise/dashboard` | 企业工作台首页 | 控排企业 | 数据概览、配额盈亏 |
| `/enterprise/emission` | 碳排放填报 | 控排企业 | 年度排放数据录入 |
| `/enterprise/quota` | 配额计算 | 控排企业 | 配额缺口/盈余计算 |
| `/enterprise/report` | 资产管理报告 | 控排企业 | 碳资产分析报告 |
| `/enterprise/trade` | 交易委托 | 控排企业 | 发起买卖委托 |
| `/market` | 交易大厅 | 控排企业、运营员 | 实时行情、K线图 |
| `/verification/upload` | 核查报告上传 | 核查机构 | 报告上传、数据比对 |
| `/operator/settings` | 交易参数设置 | 运营员 | 涨跌幅、手续费率 |
| `/operator/matching` | 撮合管理 | 运营员 | 撮合队列监控 |
| `/supervisor/heatmap` | 监管热力图 | 监管员 | 碳排放强度热力图 |
| `/supervisor/ranking` | 履约率排行 | 监管员 | 履约率排行榜 |
| `/supervisor/quota-adjust` | 配额调整 | 监管员 | 配额分配因子调整 |
| `/finance/settlement` | 清算记录 | 财务 | 交易日清算数据 |
| `/finance/report` | 月度报表 | 财务 | 月度运营报表 |
| `/messages` | 消息中心 | 所有 | 通知列表、凭证下载 |

## 4. API 定义

### 4.1 TypeScript 类型定义

```typescript
// 用户角色枚举
export type UserRole = 'enterprise' | 'verification' | 'operator' | 'supervisor' | 'finance';

// 用户信息
export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  company?: string;
  avatar?: string;
}

// 碳排放数据
export interface EmissionData {
  id: string;
  enterpriseId: string;
  enterpriseName: string;
  year: number;
  industry: string;
  scope1: number; // 直接排放
  scope2: number; // 间接排放
  scope3: number; // 其他间接排放
  totalEmission: number;
  status: 'draft' | 'submitted' | 'verified' | 'rejected';
  submittedAt?: string;
  verifiedAt?: string;
}

// 配额数据
export interface Quota {
  id: string;
  enterpriseId: string;
  enterpriseName: string;
  year: number;
  industry: string;
  baseQuota: number;
  allocationFactor: number;
  finalQuota: number;
  actualEmission: number;
  surplus: number; // 正为盈余，负为缺口
  status: 'calculated' | 'adjusted' | 'final';
}

// 交易委托
export interface TradeOrder {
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
}

// 交易合同
export interface TradeContract {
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
  deliveryDate: string;
  status: 'locked' | 'delivered' | 'settled';
  createdAt: string;
  contractNo: string;
}

// 核查报告
export interface VerificationReport {
  id: string;
  emissionDataId: string;
  enterpriseId: string;
  enterpriseName: string;
  verificationAgency: string;
  year: number;
  reportUrl: string;
  verifiedEmission: number;
  deviation: number;
  isAbnormal: boolean;
  abnormalReason?: string;
  status: 'pending' | 'review' | 'approved' | 'rejected';
  submittedAt: string;
}

// 交易参数
export interface TradeSettings {
  id: string;
  dailyPriceLimit: number; // 涨跌幅限制 %
  feeRate: number; // 手续费率 %
  minPrice: number;
  maxPrice: number;
  updatedAt: string;
  updatedBy: string;
}

// 消息通知
export interface Notification {
  id: string;
  userId: string;
  type: 'emission' | 'trade' | 'verification' | 'quota' | 'finance' | 'system';
  title: string;
  content: string;
  relatedId?: string;
  hasVoucher: boolean;
  voucherUrl?: string;
  isRead: boolean;
  createdAt: string;
}

// 清算记录
export interface SettlementRecord {
  id: string;
  date: string;
  totalTrades: number;
  totalVolume: number;
  totalAmount: number;
  totalFee: number;
  status: 'pending' | 'completed';
  createdAt: string;
}

// 月度报表
export interface MonthlyReport {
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

// 行业基准值
export interface IndustryBenchmark {
  industry: string;
  benchmarkValue: number; // 吨CO2/万元产值
  unit: string;
  year: number;
}
```

### 4.2 API 接口定义

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/auth/profile` | 获取当前用户信息 |
| POST | `/api/emissions` | 提交碳排放数据 |
| GET | `/api/emissions` | 获取碳排放数据列表 |
| GET | `/api/emissions/:id` | 获取碳排放详情 |
| GET | `/api/quotas/calculate` | 计算配额 |
| GET | `/api/quotas` | 获取配额列表 |
| PUT | `/api/quotas/:id/factor` | 调整配额分配因子 |
| POST | `/api/orders` | 创建交易委托 |
| GET | `/api/orders` | 获取委托列表 |
| GET | `/api/market/ticker` | 获取市场行情 |
| POST | `/api/verification` | 上传核查报告 |
| GET | `/api/verification` | 获取核查报告列表 |
| PUT | `/api/verification/:id/review` | 审核核查报告 |
| GET | `/api/settings/trade` | 获取交易参数 |
| PUT | `/api/settings/trade` | 更新交易参数 |
| GET | `/api/supervisor/heatmap` | 获取热力图数据 |
| GET | `/api/supervisor/ranking` | 获取履约率排行 |
| GET | `/api/finance/settlements` | 获取清算记录 |
| GET | `/api/finance/monthly-report` | 获取月度报表 |
| GET | `/api/notifications` | 获取消息列表 |
| PUT | `/api/notifications/:id/read` | 标记消息已读 |
| GET | `/api/notifications/:id/voucher` | 下载凭证 |

## 5. 后端架构

```mermaid
graph LR
    A["客户端请求"] --> B["路由层 (Routes)"]
    B --> C["中间件层 (Middleware)"]
    C --> D["控制器层 (Controllers)"]
    D --> E["服务层 (Services)"]
    E --> F["数据层 (Data Store)"]
    
    C --> C1["认证中间件"]
    C --> C2["权限中间件"]
    C --> C3["日志中间件"]
    
    D --> D1["认证控制器"]
    D --> D2["碳排放控制器"]
    D --> D3["交易控制器"]
    D --> D4["核查控制器"]
    D --> D5["监管控制器"]
    D --> D6["财务控制器"]
    D --> D7["消息控制器"]
    
    E --> E1["认证服务"]
    E --> E2["碳排放服务"]
    E --> E3["交易撮合引擎"]
    E --> E4["配额计算服务"]
    E --> E5["核查服务"]
    E --> E6["监管分析服务"]
    E --> E7["财务服务"]
    E --> E8["消息推送服务"]
    
    F --> F1["用户数据"]
    F --> F2["碳排放数据"]
    F --> F3["交易数据"]
    F --> F4["配额数据"]
    F --> F5["核查数据"]
    F --> F6["财务数据"]
    F --> F7["消息数据"]
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    USER ||--o{ EMISSION_DATA : "填报"
    USER ||--o{ TRADE_ORDER : "发起"
    USER ||--o{ QUOTA : "拥有"
    USER ||--o{ NOTIFICATION : "接收"
    EMISSION_DATA ||--o| VERIFICATION_REPORT : "被核查"
    EMISSION_DATA ||--|| QUOTA : "计算依据"
    TRADE_ORDER ||--o| TRADE_CONTRACT : "生成"
    TRADE_CONTRACT ||--|| SETTLEMENT_RECORD : "清算"
    TRADE_CONTRACT ||--o{ MONTHLY_REPORT : "汇总"
    INDUSTRY_BENCHMARK ||--o{ QUOTA : "基准值"
    
    USER {
        string id PK
        string username
        string name
        string role
        string company
    }
    
    EMISSION_DATA {
        string id PK
        string enterpriseId FK
        string year
        string industry
        number scope1
        number scope2
        number scope3
        number total
        string status
    }
    
    QUOTA {
        string id PK
        string enterpriseId FK
        string emissionDataId FK
        number baseQuota
        number allocationFactor
        number finalQuota
        number surplus
    }
    
    TRADE_ORDER {
        string id PK
        string enterpriseId FK
        string type
        number price
        number quantity
        string deliveryDate
        string status
    }
    
    TRADE_CONTRACT {
        string id PK
        string orderId FK
        string buyerId FK
        string sellerId FK
        number price
        number quantity
        number totalAmount
        number fee
        string status
    }
    
    VERIFICATION_REPORT {
        string id PK
        string emissionDataId FK
        string agency
        number verifiedEmission
        boolean isAbnormal
        string status
    }
    
    NOTIFICATION {
        string id PK
        string userId FK
        string type
        string title
        string content
        boolean isRead
    }
    
    SETTLEMENT_RECORD {
        string id PK
        string date
        number totalAmount
        number totalFee
    }
    
    MONTHLY_REPORT {
        string id PK
        int year
        int month
        number totalAmount
        number totalFee
    }
    
    INDUSTRY_BENCHMARK {
        string industry PK
        number benchmarkValue
        int year
    }
```

### 6.2 初始化数据

系统将预置以下Mock数据：
- 5个角色的测试账号（企业、核查、运营、监管、财务各2个）
- 10家控排企业（覆盖电力、钢铁、化工、建材、有色5大行业）
- 2023-2025年度碳排放数据
- 各行业基准值
- 历史交易数据（近6个月）
- 核查报告样本
- 消息通知样本
- 财务清算和报表数据
