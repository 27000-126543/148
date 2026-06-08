import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  FileCheck,
  LineChart,
  Shield,
  Wallet,
  Leaf,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { UserRole } from '../../shared/types';
import { authAPI } from '@/api';
import { useAuth } from '@/store';

const roleConfigs: { role: UserRole; label: string; icon: React.ElementType; description: string; color: string }[] = [
  { role: 'enterprise', label: '控排企业', icon: Building2, description: '填报碳排放数据，管理碳资产，参与配额交易', color: 'from-emerald-500 to-green-600' },
  { role: 'verification', label: '第三方核查机构', icon: FileCheck, description: '上传核查报告，进行数据比对核查', color: 'from-blue-500 to-indigo-600' },
  { role: 'operator', label: '交易所运营员', icon: LineChart, description: '管理交易参数，监控市场行情，管理撮合流程', color: 'from-amber-500 to-orange-600' },
  { role: 'supervisor', label: '政府监管员', icon: Shield, description: '监管碳排放数据，查看热力图，调整配额因子', color: 'from-purple-500 to-violet-600' },
  { role: 'finance', label: '财务人员', icon: Wallet, description: '管理交易清算，统计手续费，生成月度报表', color: 'from-rose-500 to-pink-600' },
];

const defaultAccounts: Record<UserRole, { username: string; password: string }> = {
  enterprise: { username: 'enterprise1', password: '123456' },
  verification: { username: 'verification1', password: '123456' },
  operator: { username: 'operator1', password: '123456' },
  supervisor: { username: 'supervisor1', password: '123456' },
  finance: { username: 'finance1', password: '123456' },
};

const roleDefaultRoutes: Record<UserRole, string> = {
  enterprise: '/enterprise/dashboard',
  verification: '/verification/dashboard',
  operator: '/operator/dashboard',
  supervisor: '/supervisor/dashboard',
  finance: '/finance/dashboard',
};

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, setSelectedRole } = useAuth();
  const [selectedRole, setSelectedRoleState] = useState<UserRole | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRoleState(role);
    setSelectedRole(role);
    setUsername(defaultAccounts[role].username);
    setPassword(defaultAccounts[role].password);
    setError('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) {
      setError('请先选择角色');
      return;
    }
    if (!username || !password) {
      setError('请输入用户名和密码');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await authAPI.login({ username, password, role: selectedRole });
      login(response.user);
      localStorage.setItem('carbon_token', response.token);
      localStorage.setItem('carbon_user_id', response.user.id);
      navigate(roleDefaultRoutes[selectedRole]);
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败，请检查用户名和密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-green-500 rounded-full opacity-10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-emerald-400 rounded-full opacity-10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-green-600 rounded-full opacity-5 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-5xl">
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-14 h-14 bg-white/10 backdrop-blur rounded-xl flex items-center justify-center">
              <Leaf className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white font-serif">全国碳交易市场</h1>
          </div>
          <p className="text-green-200 text-lg">碳资产管理与交易结算平台</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <div className="animate-fade-in-up delay-100">
            <h2 className="text-white text-xl font-semibold mb-4">请选择您的身份</h2>
            <div className="space-y-3">
              {roleConfigs.map((config, index) => {
                const Icon = config.icon;
                const isSelected = selectedRole === config.role;
                return (
                  <button
                    key={config.role}
                    onClick={() => handleRoleSelect(config.role)}
                    className={`w-full p-4 rounded-xl text-left transition-all duration-300 group animate-fade-in-up delay-${(index + 2) * 100} ${
                      isSelected
                        ? 'bg-white shadow-xl scale-[1.02]'
                        : 'bg-white/10 backdrop-blur hover:bg-white/20 text-white'
                    }`}
                    style={{ animationDelay: `${(index + 1) * 100}ms` }}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${config.color} transition-transform group-hover:scale-110`}
                      >
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className={`font-semibold text-lg ${isSelected ? 'text-gray-800' : 'text-white'}`}>
                          {config.label}
                        </h3>
                        <p className={`text-sm mt-0.5 ${isSelected ? 'text-gray-500' : 'text-green-200'}`}>
                          {config.description}
                        </p>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                          isSelected ? 'border-primary-600 bg-primary-600' : 'border-white/40'
                        }`}
                      >
                        {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8 animate-fade-in-up delay-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-2 font-serif">登录系统</h2>
            <p className="text-gray-500 mb-6">
              {selectedRole
                ? `当前身份：${roleConfigs.find(r => r.role === selectedRole)?.label}`
                : '请先在左侧选择您的身份'}
            </p>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">用户名</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入用户名"
                  className="input-field"
                  disabled={!selectedRole}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">密码</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入密码"
                    className="input-field pr-10"
                    disabled={!selectedRole}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm animate-fade-in">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !selectedRole}
                className="w-full btn-primary py-3 text-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    登录中...
                  </>
                ) : (
                  '登 录'
                )}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-100">
              <p className="text-xs text-gray-400 text-center">
                测试账号密码：{selectedRole ? `${defaultAccounts[selectedRole].username} / ${defaultAccounts[selectedRole].password}` : '选择角色后显示'}
              </p>
              <p className="text-xs text-gray-400 text-center mt-1">
                登录即表示您同意《用户服务协议》和《隐私政策》
              </p>
            </div>
          </div>
        </div>

        <div className="text-center mt-8 text-green-200 text-sm animate-fade-in delay-500">
          © 2025 全国碳交易市场 · 碳资产管理与交易结算平台 · 服务双碳战略
        </div>
      </div>
    </div>
  );
};

export default Login;
