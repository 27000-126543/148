import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  User,
  UserRole,
  Notification,
  TradeSettings,
  MarketTicker,
} from '../../shared/types';
import { mockNotifications, mockTradeSettings, mockMarketTicker } from '../../shared/mockData';
import { notificationAPI } from '@/api';

interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  notifications: Notification[];
  tradeSettings: TradeSettings;
  marketTicker: MarketTicker;
  sidebarCollapsed: boolean;
  selectedRole: UserRole | null;
  
  login: (user: User) => void;
  logout: () => void;
  setSelectedRole: (role: UserRole | null) => void;
  toggleSidebar: () => void;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  addNotification: (notification: Notification) => void;
  fetchNotifications: () => Promise<void>;
  updateTradeSettings: (settings: TradeSettings) => void;
  updateMarketTicker: (ticker: MarketTicker) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      notifications: mockNotifications,
      tradeSettings: mockTradeSettings,
      marketTicker: mockMarketTicker,
      sidebarCollapsed: false,
      selectedRole: null,

      login: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false, selectedRole: null }),
      setSelectedRole: (role) => set({ selectedRole: role }),
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      
      fetchNotifications: async () => {
        const { user } = get();
        if (!user) return;
        
        try {
          const data = await notificationAPI.getList({ userId: user.id, userRole: user.role });
          set({ notifications: data });
        } catch (error) {
          console.error('Failed to fetch notifications:', error);
        }
      },
      
      markNotificationRead: async (id) => {
        try {
          await notificationAPI.markRead(id);
          set((state) => ({
            notifications: state.notifications.map((n) =>
              n.id === id ? { ...n, isRead: true } : n
            ),
          }));
        } catch (error) {
          console.error('Failed to mark notification read:', error);
        }
      },
      
      markAllNotificationsRead: async () => {
        const { user } = get();
        if (!user) return;
        
        try {
          await notificationAPI.markAllRead({ userId: user.id, userRole: user.role });
          set((state) => ({
            notifications: state.notifications.map((n) => 
              n.userId === user.id || n.userRole === user.role ? { ...n, isRead: true } : n
            ),
          }));
        } catch (error) {
          console.error('Failed to mark all notifications read:', error);
        }
      },
      
      addNotification: (notification) =>
        set((state) => ({
          notifications: [notification, ...state.notifications],
        })),
      
      updateTradeSettings: (settings) => set({ tradeSettings: settings }),
      updateMarketTicker: (ticker) => set({ marketTicker: ticker }),
    }),
    {
      name: 'carbon-trade-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        tradeSettings: state.tradeSettings,
        notifications: state.notifications,
      }),
    }
  )
);

export const useAuth = () => {
  const { user, isAuthenticated, login, logout, selectedRole, setSelectedRole } = useAppStore();
  return { user, isAuthenticated, login, logout, selectedRole, setSelectedRole };
};

export const useNotifications = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead, addNotification, user } = useAppStore();
  const unreadCount = notifications.filter((n) => !n.isRead && (n.userId === user?.id || n.userRole === user?.role)).length;
  return { notifications, unreadCount, markNotificationRead, markAllNotificationsRead, addNotification };
};

export const unreadCountSelector = (state: AppState) =>
  state.notifications.filter((n) => !n.isRead && (n.userId === state.user?.id || n.userRole === state.user?.role)).length;
