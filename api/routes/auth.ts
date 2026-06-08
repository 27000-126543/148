import { Router, Request, Response } from 'express';
import { dataStore } from '../store';
import { LoginRequest, ApiResponse, LoginResponse } from '../../shared/types';

const router = Router();

router.post('/login', (req: Request, res: Response<ApiResponse<LoginResponse>>) => {
  try {
    const { username, password, role } = req.body as LoginRequest;

    const roleCredentials = dataStore.loginCredentials[role];
    if (!roleCredentials || roleCredentials[username] !== password) {
      return res.json({
        success: false,
        error: '用户名或密码错误',
      });
    }

    const user = dataStore.users.find(u => u.username === username && u.role === role);
    if (!user) {
      return res.json({
        success: false,
        error: '用户不存在',
      });
    }

    const token = `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    res.json({
      success: true,
      data: {
        token,
        user,
      },
    });
  } catch (error) {
    res.json({
      success: false,
      error: '登录失败',
    });
  }
});

router.get('/profile', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.json({
      success: false,
      error: '未授权',
    });
  }

  const token = authHeader.replace('Bearer ', '');
  if (!token || !token.startsWith('token_')) {
    return res.json({
      success: false,
      error: '无效的token',
    });
  }

  const userId = req.headers['x-user-id'] as string;
  const user = dataStore.users.find(u => u.id === userId);

  if (!user) {
    return res.json({
      success: false,
      error: '用户不存在',
    });
  }

  res.json({
    success: true,
    data: user,
  });
});

export default router;
