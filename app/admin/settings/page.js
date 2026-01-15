'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

const INITIAL_SETTINGS = {
  general: {
    siteName: 'ReadX',
    siteDescription: 'Community-driven book exchange platform',
    supportEmail: 'support@readx.com',
    contactEmail: 'contact@readx.com',
    allowRegistration: true,
    requireEmailVerification: true
  },
  moderation: {
    autoApproveListings: false,
    autoApprovePosts: false,
    maxBooksPerUser: 50,
    reportThreshold: 3,
    suspendAfterReports: 5
  },
  notifications: {
    emailNotifications: true,
    newUserWelcome: true,
    exchangeReminders: true,
    weeklyDigest: true,
    adminAlerts: true
  },
  security: {
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordMinLength: 8,
    requireStrongPassword: true,
    maxLoginAttempts: 5
  },
  appearance: {
    theme: 'light',
    primaryColor: '#3B82F6',
    accentColor: '#8B5CF6',
    logoUrl: '/logo.png'
  }
};

export default function Settings() {
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [activeTab, setActiveTab] = useState('general');
  const [hasChanges, setHasChanges] = useState(false);

  const handleChange = (section, key, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    // API: await fetch('/api/admin/settings', { 
    //   method: 'PUT', 
    //   body: JSON.stringify(settings) 
    // });
    
    alert('Settings saved successfully!');
    setHasChanges(false);
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings to default?')) {
      setSettings(INITIAL_SETTINGS);
      setHasChanges(true);
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: '⚙️' },
    { id: 'moderation', label: 'Moderation', icon: '🛡️' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
    { id: 'security', label: 'Security', icon: '🔒' },
    { id: 'appearance', label: 'Appearance', icon: '🎨' }
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Platform Settings</h1>
        <p className="text-gray-600">Configure and manage your platform settings</p>
      </div>

      {/* Save Bar */}
      {hasChanges && (
        <div className="fixed bottom-8 right-8 z-50">
          <Card className="p-4 shadow-2xl flex items-center gap-4 bg-blue-50 border-2 border-blue-500">
            <p className="font-semibold text-blue-900">You have unsaved changes</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => {
                setSettings(INITIAL_SETTINGS);
                setHasChanges(false);
              }}>
                Discard
              </Button>
              <Button variant="primary" size="sm" onClick={handleSave}>
                Save Changes
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* General Settings */}
      {activeTab === 'general' && (
        <Card className="p-8">
          <h2 className="text-2xl font-bold mb-6">General Settings</h2>
          
          <Input
            label="Site Name"
            value={settings.general.siteName}
            onChange={(e) => handleChange('general', 'siteName', e.target.value)}
            className="mb-4"
          />

          <div className="mb-4">
            <label className="block mb-2 font-semibold text-gray-700">Site Description</label>
            <textarea
              value={settings.general.siteDescription}
              onChange={(e) => handleChange('general', 'siteDescription', e.target.value)}
              rows="3"
              className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>

          <Input
            label="Support Email"
            type="email"
            value={settings.general.supportEmail}
            onChange={(e) => handleChange('general', 'supportEmail', e.target.value)}
            className="mb-4"
          />

          <Input
            label="Contact Email"
            type="email"
            value={settings.general.contactEmail}
            onChange={(e) => handleChange('general', 'contactEmail', e.target.value)}
            className="mb-4"
          />

          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.general.allowRegistration}
                onChange={(e) => handleChange('general', 'allowRegistration', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <div>
                <span className="font-semibold text-gray-900">Allow New Registrations</span>
                <p className="text-sm text-gray-600">Users can create new accounts</p>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.general.requireEmailVerification}
                onChange={(e) => handleChange('general', 'requireEmailVerification', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <div>
                <span className="font-semibold text-gray-900">Require Email Verification</span>
                <p className="text-sm text-gray-600">Users must verify their email before accessing the platform</p>
              </div>
            </label>
          </div>
        </Card>
      )}

      {/* Moderation Settings */}
      {activeTab === 'moderation' && (
        <Card className="p-8">
          <h2 className="text-2xl font-bold mb-6">Moderation Settings</h2>

          <div className="space-y-6">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.moderation.autoApproveListings}
                onChange={(e) => handleChange('moderation', 'autoApproveListings', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <div>
                <span className="font-semibold text-gray-900">Auto-approve Book Listings</span>
                <p className="text-sm text-gray-600">New book listings will be automatically approved</p>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.moderation.autoApprovePosts}
                onChange={(e) => handleChange('moderation', 'autoApprovePosts', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <div>
                <span className="font-semibold text-gray-900">Auto-approve Forum Posts</span>
                <p className="text-sm text-gray-600">New forum posts will be automatically approved</p>
              </div>
            </label>

            <div>
              <label className="block mb-2 font-semibold text-gray-700">Max Books Per User</label>
              <input
                type="number"
                value={settings.moderation.maxBooksPerUser}
                onChange={(e) => handleChange('moderation', 'maxBooksPerUser', parseInt(e.target.value))}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
              />
              <p className="text-sm text-gray-600 mt-1">Maximum number of active book listings per user</p>
            </div>

            <div>
              <label className="block mb-2 font-semibold text-gray-700">Report Threshold</label>
              <input
                type="number"
                value={settings.moderation.reportThreshold}
                onChange={(e) => handleChange('moderation', 'reportThreshold', parseInt(e.target.value))}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
              />
              <p className="text-sm text-gray-600 mt-1">Number of reports before content is automatically flagged</p>
            </div>

            <div>
              <label className="block mb-2 font-semibold text-gray-700">Auto-suspend After Reports</label>
              <input
                type="number"
                value={settings.moderation.suspendAfterReports}
                onChange={(e) => handleChange('moderation', 'suspendAfterReports', parseInt(e.target.value))}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
              />
              <p className="text-sm text-gray-600 mt-1">Number of reports before user is automatically suspended</p>
            </div>
          </div>
        </Card>
      )}

      {/* Notification Settings */}
      {activeTab === 'notifications' && (
        <Card className="p-8">
          <h2 className="text-2xl font-bold mb-6">Notification Settings</h2>

          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications.emailNotifications}
                onChange={(e) => handleChange('notifications', 'emailNotifications', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <div>
                <span className="font-semibold text-gray-900">Enable Email Notifications</span>
                <p className="text-sm text-gray-600">Send email notifications to users</p>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications.newUserWelcome}
                onChange={(e) => handleChange('notifications', 'newUserWelcome', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <div>
                <span className="font-semibold text-gray-900">New User Welcome Email</span>
                <p className="text-sm text-gray-600">Send welcome email to new users</p>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications.exchangeReminders}
                onChange={(e) => handleChange('notifications', 'exchangeReminders', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <div>
                <span className="font-semibold text-gray-900">Exchange Reminders</span>
                <p className="text-sm text-gray-600">Send reminders for pending exchanges</p>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications.weeklyDigest}
                onChange={(e) => handleChange('notifications', 'weeklyDigest', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <div>
                <span className="font-semibold text-gray-900">Weekly Digest</span>
                <p className="text-sm text-gray-600">Send weekly summary of platform activity</p>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications.adminAlerts}
                onChange={(e) => handleChange('notifications', 'adminAlerts', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <div>
                <span className="font-semibold text-gray-900">Admin Alerts</span>
                <p className="text-sm text-gray-600">Send alerts to admins for important events</p>
              </div>
            </label>
          </div>
        </Card>
      )}

      {/* Security Settings */}
      {activeTab === 'security' && (
        <Card className="p-8">
          <h2 className="text-2xl font-bold mb-6">Security Settings</h2>

          <div className="space-y-6">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.security.twoFactorAuth}
                onChange={(e) => handleChange('security', 'twoFactorAuth', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <div>
                <span className="font-semibold text-gray-900">Enable Two-Factor Authentication</span>
                <p className="text-sm text-gray-600">Require 2FA for admin accounts</p>
              </div>
            </label>

            <div>
              <label className="block mb-2 font-semibold text-gray-700">Session Timeout (minutes)</label>
              <input
                type="number"
                value={settings.security.sessionTimeout}
                onChange={(e) => handleChange('security', 'sessionTimeout', parseInt(e.target.value))}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block mb-2 font-semibold text-gray-700">Password Minimum Length</label>
              <input
                type="number"
                value={settings.security.passwordMinLength}
                onChange={(e) => handleChange('security', 'passwordMinLength', parseInt(e.target.value))}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.security.requireStrongPassword}
                onChange={(e) => handleChange('security', 'requireStrongPassword', e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <div>
                <span className="font-semibold text-gray-900">Require Strong Passwords</span>
                <p className="text-sm text-gray-600">Passwords must contain uppercase, lowercase, numbers, and special characters</p>
              </div>
            </label>

            <div>
              <label className="block mb-2 font-semibold text-gray-700">Max Login Attempts</label>
              <input
                type="number"
                value={settings.security.maxLoginAttempts}
                onChange={(e) => handleChange('security', 'maxLoginAttempts', parseInt(e.target.value))}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
              />
              <p className="text-sm text-gray-600 mt-1">Account will be locked after this many failed attempts</p>
            </div>
          </div>
        </Card>
      )}

      {/* Appearance Settings */}
      {activeTab === 'appearance' && (
        <Card className="p-8">
          <h2 className="text-2xl font-bold mb-6">Appearance Settings</h2>

          <div className="space-y-6">
            <div>
              <label className="block mb-2 font-semibold text-gray-700">Theme</label>
              <select
                value={settings.appearance.theme}
                onChange={(e) => handleChange('appearance', 'theme', e.target.value)}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="auto">Auto (System)</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 font-semibold text-gray-700">Primary Color</label>
              <div className="flex gap-4 items-center">
                <input
                  type="color"
                  value={settings.appearance.primaryColor}
                  onChange={(e) => handleChange('appearance', 'primaryColor', e.target.value)}
                  className="w-20 h-12 rounded-lg cursor-pointer"
                />
                <input
                  type="text"
                  value={settings.appearance.primaryColor}
                  onChange={(e) => handleChange('appearance', 'primaryColor', e.target.value)}
                  className="flex-1 p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 font-semibold text-gray-700">Accent Color</label>
              <div className="flex gap-4 items-center">
                <input
                  type="color"
                  value={settings.appearance.accentColor}
                  onChange={(e) => handleChange('appearance', 'accentColor', e.target.value)}
                  className="w-20 h-12 rounded-lg cursor-pointer"
                />
                <input
                  type="text"
                  value={settings.appearance.accentColor}
                  onChange={(e) => handleChange('appearance', 'accentColor', e.target.value)}
                  className="flex-1 p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 font-semibold text-gray-700">Logo URL</label>
              <input
                type="text"
                value={settings.appearance.logoUrl}
                onChange={(e) => handleChange('appearance', 'logoUrl', e.target.value)}
                className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="mt-8 flex gap-4">
        <Button variant="primary" onClick={handleSave} disabled={!hasChanges}>
          Save All Changes
        </Button>
        <Button variant="outline" onClick={handleReset}>
          Reset to Defaults
        </Button>
      </div>
    </div>
  );
}
