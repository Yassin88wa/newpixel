
import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext';
import { authService } from '../services/auth';
import { WebUser, UserPermissions } from '../types';
import { api } from '../services/api';

// IMPORTANT: Replace these with your actual IDs!
const ADMIN_IDS = ["1083820773665411152"]; 
const ADMIN_EMAILS = ["emadyassin596@gmail.com"];

export const DiscordCallbackHandler = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const processedRef = useRef(false);

  useEffect(() => {
    const rawHash = window.location.hash;
    const isDiscordRedirect = rawHash.includes('access_token=') && rawHash.includes('token_type=');

    if (isDiscordRedirect && !processedRef.current) {
        processedRef.current = true;
        
        const processDiscordLogin = async () => {
            try {
                const accessTokenMatch = window.location.href.match(/access_token=([^&]*)/);
                const tokenTypeMatch = window.location.href.match(/token_type=([^&]*)/);

                if (!accessTokenMatch || !tokenTypeMatch) return;

                const accessToken = accessTokenMatch[1];
                const tokenType = tokenTypeMatch[1];

                // 1. Fetch Discord User
                const response = await fetch('https://discord.com/api/users/@me', {
                    headers: { authorization: `${tokenType} ${accessToken}` },
                });

                if (!response.ok) throw new Error('Failed to fetch Discord profile');
                const discordUser = await response.json();

                // 2. Check Permissions
                let role = 'customer';
                let roleLabel = 'Citizen';
                let permissions: UserPermissions | undefined = undefined;

                if (ADMIN_IDS.includes(discordUser.id) || (discordUser.email && ADMIN_EMAILS.includes(discordUser.email))) {
                    role = 'admin';
                    roleLabel = 'Founder';
                    permissions = {
                        menus: {
                            dashboard: true, users: true, orders: true, products: true, tickets: true,
                            settings: true, quizzes: true, applications: true, content: true,
                            creators: true, rules: true, tutorials: true
                        },
                        actions: {
                            canBanUsers: true, canDeleteProducts: true, canViewRevenue: true,
                            canReplyTickets: true, canEditSettings: true
                        }
                    };
                }

                const user: WebUser = {
                    id: discordUser.id,
                    username: discordUser.username,
                    email: discordUser.email || `${discordUser.id}@discord.com`,
                    role: role,
                    roleLabel: roleLabel,
                    status: 'active',
                    joinDate: new Date().toISOString(),
                    avatar: `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`,
                    totalSpent: 0,
                    walletBalance: 0,
                    discordId: discordUser.id,
                    permissions: permissions
                };

                // Sync to Database immediately (Important for Permissions!)
                try {
                    // Check if user exists first to decide update or create logic
                    // For simplicity, we assume register handles duplicates gracefully or we use a sync endpoint
                    await api.post('register.php', user);
                    
                    // If they are admin, force update the role in DB
                    if (role === 'admin') {
                        await api.put('users.php', {
                            id: user.id,
                            role: 'admin',
                            roleLabel: 'Founder',
                            permissions: permissions
                        });
                    }
                } catch(e) {
                    console.warn("DB Sync warning:", e);
                }

                // Save session locally
                authService.saveSession(user, "discord-oauth-token");
                
                addNotification('success', `مرحباً بك يا ${user.username}`);
                navigate('/profile');

            } catch (error) {
                console.error("Discord Login Error:", error);
                addNotification('error', 'فشل تسجيل الدخول عبر ديسكورد');
                navigate('/login');
            }
        };

        processDiscordLogin();
    }
  }, [navigate, addNotification]);

  return null;
};
