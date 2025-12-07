
import { WebUser } from '../types';
import { api } from './api';
import { logToDiscord } from './discordLog';

export const authService = {
  
  // Register
  register: async (email: string, password: string, username: string): Promise<WebUser> => {
    try {
        const data = await api.post('register.php', { email, password, username });
        
        if (data.success) {
            const user = data.user;
            authService.saveSession(user, data.token);
            logToDiscord("👋 تسجيل جديد", `تم إنشاء حساب جديد: ${username}`, "success");
            return user;
        } else {
            throw new Error(data.message || 'فشل إنشاء الحساب');
        }
    } catch (e: any) {
        console.error("Registration Error:", e);
        throw new Error(e.message || 'فشل الاتصال بالخادم.');
    }
  },

  // Login
  login: async (email: string, password: string): Promise<WebUser> => {
     try {
        const data = await api.post('login.php', { email, password });

        if (data.success) {
            authService.saveSession(data.user, data.token);
            return data.user;
        } else {
            throw new Error(data.message || 'البيانات غير صحيحة');
        }
     } catch (e: any) {
         console.error("Login System Error:", e);
         if (e.message?.includes("Unexpected token")) {
             throw new Error("خطأ في الخادم (HTML Response). تأكد من صحة الرابط.");
         }
         throw e;
     }
  },

  // Helper to save session
  saveSession: (user: WebUser, token: string) => {
      try {
          localStorage.setItem('newpixel_current_user', JSON.stringify(user));
          localStorage.setItem('newpixel_auth_token', token);
          window.dispatchEvent(new Event('storage'));
      } catch (e) {
          console.error("Failed to save session", e);
      }
  },

  // Logout
  logout: async () => {
      localStorage.removeItem('newpixel_current_user');
      localStorage.removeItem('newpixel_auth_token');
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new Event('newpixel_auth_change'));
  },

  // Get Current User (Session Check)
  getCurrentUser: (): WebUser | null => {
    try {
        const stored = localStorage.getItem('newpixel_current_user');
        if (!stored || stored === "undefined") return null;
        return JSON.parse(stored);
    } catch (e) {
        console.error("Failed to parse user session, clearing...", e);
        localStorage.removeItem('newpixel_current_user');
        return null;
    }
  }
};
