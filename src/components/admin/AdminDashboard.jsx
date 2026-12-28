import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminOverview from './AdminOverview';
import AdminUsersList from './AdminUsersList';
import AdminAudioList from './AdminAudioList';
import AdminModerationTab from './AdminModerationTab';
import AdminApplicationsList from './AdminApplicationsList';
import AdminActivity from './AdminActivity';
import { LayoutDashboard, Users, Music, ShieldAlert, FileText, History } from 'lucide-react';

export default function AdminDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (authLoading) return;
    if (!user || !['admin', 'moderator'].includes(user.role)) {
      window.dispatchEvent(new CustomEvent('auth:required'));
      navigate('/');
    }
  }, [user, navigate, authLoading]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'applications', label: 'Applications', icon: FileText },
    { id: 'moderation', label: 'Moderation', icon: ShieldAlert },
  ];

  tabs.push({ id: 'users', label: 'Users', icon: Users });
  
  if (user?.role === 'admin') {
    tabs.push({ id: 'audio', label: 'Audio Tracks', icon: Music });
    tabs.push({ id: 'activity', label: 'Activity', icon: History });
  }

  return (
    <div className="max-w-7xl mx-auto w-full">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
          Admin Dashboard
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Manage your platform's users and content</p>
      </div>

      <div className="space-y-6">
        {/* Sections */}
        <div>
          <nav className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm transition-colors ${
                    isActive
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/20'
                  }`}
                >
                  <Icon size={16} />
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main Content Area */}
        <div className="min-w-0">
          {activeTab === 'overview' && <AdminOverview />}
          {activeTab === 'applications' && <AdminApplicationsList />}
          {activeTab === 'moderation' && <AdminModerationTab />}
          {activeTab === 'users' && <AdminUsersList />}
          {activeTab === 'audio' && <AdminAudioList />}
          {activeTab === 'activity' && user?.role === 'admin' && <AdminActivity />}
        </div>
      </div>
    </div>
  );
}
