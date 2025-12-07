
import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { NotificationProvider } from './context/NotificationContext';
import { LanguageProvider } from './context/LanguageContext';

// Layouts
import { DashboardLayout } from './layouts/DashboardLayout';
import { PublicLayout } from './layouts/PublicLayout';

// Components
import { DiscordCallbackHandler } from './components/DiscordCallbackHandler';
import { SplashScreen } from './components/SplashScreen';
import { ConnectionScreen } from './components/ConnectionScreen';

// Admin Pages
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Orders from './pages/Orders';
import Products from './pages/Products';
import Tickets from './pages/Tickets';
import Settings from './pages/Settings';
import QuizManager from './pages/QuizManager';
import JobApplications from './pages/JobApplications';
import Content from './pages/Content';
import RulesManager from './pages/RulesManager';
import TutorialsManager from './pages/TutorialsManager';
import ContentCreators from './pages/ContentCreators';

// Public Pages
import Home from './pages/public/Home';
import Store from './pages/public/Store';
import Rules from './pages/public/Rules';
import Quiz from './pages/public/Quiz';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import Profile from './pages/public/Profile';
import Support from './pages/public/Support';
import Jobs from './pages/public/Jobs';
import News from './pages/public/News';
import Tutorials from './pages/public/Tutorials';

// Service
import { api } from './services/api';

const App = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  // Initialize Data on Load
  useEffect(() => {
    const initApp = async () => {
        try {
            // Fetch Global Settings (Content, Assets, Config) from Database
            const data = await api.get('settings.php');
            
            if (data) {
                if (data.assets) localStorage.setItem('newpixel_assets', JSON.stringify(data.assets));
                if (data.content) localStorage.setItem('newpixel_content', JSON.stringify(data.content));
                if (data.general) localStorage.setItem('newpixel_settings', JSON.stringify(data)); // Store full settings
                
                // Update Favicon dynamically
                if (data.assets?.favicon) {
                    const link: HTMLLinkElement = document.querySelector("link[rel~='icon']") || document.createElement('link');
                    link.type = 'image/png';
                    link.rel = 'icon';
                    link.href = data.assets.favicon;
                    document.getElementsByTagName('head')[0].appendChild(link);
                }
            }
        } catch (error) {
            console.error("Initialization error:", error);
        }
    };
    
    if (isConnected) {
        initApp();
    }
  }, [isConnected]);

  if (!isConnected) {
      return <ConnectionScreen onConnect={() => setIsConnected(true)} />;
  }

  if (showSplash) {
      return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <LanguageProvider>
      <NotificationProvider>
        <Router>
          <DiscordCallbackHandler />
          <Routes>
            {/* Admin Routes */}
            <Route path="/admin/*" element={
              <DashboardLayout>
                <Routes>
                  <Route index element={<Dashboard />} />
                  <Route path="users" element={<Users />} />
                  <Route path="applications" element={<JobApplications />} />
                  <Route path="content" element={<Content />} />
                  <Route path="creators" element={<ContentCreators />} />
                  <Route path="tutorials" element={<TutorialsManager />} />
                  <Route path="rules" element={<RulesManager />} />
                  <Route path="quizzes" element={<QuizManager />} />
                  <Route path="orders" element={<Orders />} />
                  <Route path="products" element={<Products />} />
                  <Route path="tickets" element={<Tickets />} />
                  <Route path="settings" element={<Settings />} />
                </Routes>
              </DashboardLayout>
            } />

            {/* Public Routes */}
            <Route path="/*" element={
              <PublicLayout>
                <Routes>
                  <Route index element={<Home />} />
                  <Route path="store" element={<Store />} />
                  <Route path="jobs" element={<Jobs />} />
                  <Route path="news" element={<News />} />
                  <Route path="tutorials" element={<Tutorials />} />
                  <Route path="rules" element={<Rules />} />
                  <Route path="quiz" element={<Quiz />} />
                  <Route path="support" element={<Support />} />
                  <Route path="login" element={<Login />} />
                  <Route path="register" element={<Register />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </PublicLayout>
            } />
          </Routes>
        </Router>
      </NotificationProvider>
    </LanguageProvider>
  );
};

export default App;
