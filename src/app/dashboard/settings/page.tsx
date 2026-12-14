'use client';

import { useState } from 'react';
import { useDashboardStore } from '@/lib/stores/dashboard';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui';
import { Button } from '@/components/ui';
import { Input, Select, Textarea } from '@/components/ui';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui';
import { Switch } from '@/components/ui';
import { formatNumber, classNames } from '@/lib/utils/format';
import {
  User,
  Shield,
  Bell,
  Database,
  Globe,
  Palette,
  Key,
  Save,
  RefreshCw,
  Sun,
  Moon,
  Monitor,
  Trash2,
} from 'lucide-react';

export default function SettingsPage() {
  const { theme, setTheme, mirrorMode, setMirrorMode, autoRefresh, setAutoRefresh, refreshInterval, setRefreshInterval } = useDashboardStore();

  const [generalSettings, setGeneralSettings] = useState({
    appName: 'OMNI-SYNC',
    timezone: 'UTC',
    dateFormat: 'YYYY-MM-DD',
    numberFormat: 'US',
    defaultLeverage: 100,
    defaultCurrency: 'USD',
  });

  const [riskDefaults, setRiskDefaults] = useState({
    maxSlippagePips: 3,
    minLotSize: 0.01,
    lotStep: 0.01,
    marginBufferPercent: 10,
    maxDrawdownPercent: 20,
    dailyLossLimit: 1000,
  });

  const [brokerSettings, setBrokerSettings] = useState({
    masterBrokerUrl: 'https://api.broker.example.com',
    masterApiKey: '',
    masterApiSecret: '',
    childBrokerUrl: 'https://api.broker.example.com',
    childApiKey: '',
    childApiSecret: '',
    connectionTimeout: 30000,
    maxRetries: 3,
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailEnabled: true,
    emailAddress: 'admin@omni-sync.com',
    webhookEnabled: false,
    webhookUrl: '',
    notifyOnOrderFilled: true,
    notifyOnOrderRejected: true,
    notifyOnKillSwitch: true,
    notifyOnMarginBreach: true,
    notifyOnSlippageBreach: true,
  });

  const [advancedSettings, setAdvancedSettings] = useState({
    logLevel: 'info',
    enableAuditLog: true,
    enableSimulationMode: true,
    maxConcurrentOrders: 10,
    orderTimeoutMs: 30000,
    retryDelayMs: 1000,
    databasePoolSize: 10,
    cacheTimeout: 60000,
  });

  const handleSave = (section: string) => {
    console.log(`Saving ${section} settings...`);
    // In production, call API to save settings
    alert(`${section} settings saved successfully!`);
  };

  const handleReset = (section: string) => {
    if (confirm(`Reset ${section} settings to defaults?`)) {
      console.log(`Resetting ${section} settings...`);
      alert(`${section} settings reset to defaults!`);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Configure application preferences and system settings
        </p>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="general"><User className="w-4 h-4 mr-2" />General</TabsTrigger>
          <TabsTrigger value="risk"><Shield className="w-4 h-4 mr-2" />Risk Defaults</TabsTrigger>
          <TabsTrigger value="broker"><Globe className="w-4 h-4 mr-2" />Broker API</TabsTrigger>
          <TabsTrigger value="notifications"><Bell className="w-4 h-4 mr-2" />Notifications</TabsTrigger>
          <TabsTrigger value="advanced"><Database className="w-4 h-4 mr-2" />Advanced</TabsTrigger>
          <TabsTrigger value="appearance"><Palette className="w-4 h-4 mr-2" />Appearance</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
              <CardDescription>Basic application configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Application Name"
                  value={generalSettings.appName}
                  onChange={e => setGeneralSettings({ ...generalSettings, appName: e.target.value })}
                />
                <Select
                  label="Timezone"
                  value={generalSettings.timezone}
                  onChange={e => setGeneralSettings({ ...generalSettings, timezone: e.target.value })}
                  options={[
                    { value: 'UTC', label: 'UTC' },
                    { value: 'America/New_York', label: 'Eastern Time (ET)' },
                    { value: 'America/Chicago', label: 'Central Time (CT)' },
                    { value: 'America/Denver', label: 'Mountain Time (MT)' },
                    { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
                    { value: 'Europe/London', label: 'London (GMT/BST)' },
                    { value: 'Europe/Paris', label: 'Paris (CET/CEST)' },
                    { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
                    { value: 'Asia/Singapore', label: 'Singapore (SGT)' },
                    { value: 'Australia/Sydney', label: 'Sydney (AEST/AEDT)' },
                  ]}
                />
                <Select
                  label="Date Format"
                  value={generalSettings.dateFormat}
                  onChange={e => setGeneralSettings({ ...generalSettings, dateFormat: e.target.value })}
                  options={[
                    { value: 'YYYY-MM-DD', label: '2024-01-15 (ISO)' },
                    { value: 'MM/DD/YYYY', label: '01/15/2024 (US)' },
                    { value: 'DD/MM/YYYY', label: '15/01/2024 (UK/EU)' },
                    { value: 'DD.MM.YYYY', label: '15.01.2024 (DE)' },
                  ]}
                />
                <Select
                  label="Number Format"
                  value={generalSettings.numberFormat}
                  onChange={e => setGeneralSettings({ ...generalSettings, numberFormat: e.target.value })}
                  options={[
                    { value: 'US', label: '1,234.56 (US)' },
                    { value: 'EU', label: '1.234,56 (EU)' },
                    { value: 'SI', label: '1 234,56 (SI)' },
                  ]}
                />
                <Input
                  label="Default Leverage"
                  type="number"
                  value={generalSettings.defaultLeverage}
                  onChange={e => setGeneralSettings({ ...generalSettings, defaultLeverage: parseInt(e.target.value) })}
                  min={1}
                  max={1000}
                />
                <Select
                  label="Default Currency"
                  value={generalSettings.defaultCurrency}
                  onChange={e => setGeneralSettings({ ...generalSettings, defaultCurrency: e.target.value })}
                  options={[
                    { value: 'USD', label: 'USD' },
                    { value: 'EUR', label: 'EUR' },
                    { value: 'GBP', label: 'GBP' },
                    { value: 'JPY', label: 'JPY' },
                    { value: 'AUD', label: 'AUD' },
                    { value: 'CAD', label: 'CAD' },
                    { value: 'CHF', label: 'CHF' },
                  ]}
                />
              </div>
            </CardContent>
            <CardFooter>
              <div className="flex justify-end gap-3 w-full">
                <Button variant="outline" onClick={() => handleReset('general')} leftIcon={<RefreshCw className="w-4 h-4" />}>
                  Reset Defaults
                </Button>
                <Button onClick={() => handleSave('general')} leftIcon={<Save className="w-4 h-4" />}>
                  Save Changes
                </Button>
              </div>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Risk Defaults */}
        <TabsContent value="risk" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Default Risk Settings</CardTitle>
              <CardDescription>Default risk parameters applied to new accounts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Max Slippage (pips)"
                  type="number"
                  step="0.1"
                  value={riskDefaults.maxSlippagePips}
                  onChange={e => setRiskDefaults({ ...riskDefaults, maxSlippagePips: parseFloat(e.target.value) })}
                  min={0}
                  max={100}
                />
                <Input
                  label="Min Lot Size"
                  type="number"
                  step="0.01"
                  value={riskDefaults.minLotSize}
                  onChange={e => setRiskDefaults({ ...riskDefaults, minLotSize: parseFloat(e.target.value) })}
                  min={0.01}
                  max={10}
                />
                <Input
                  label="Lot Step"
                  type="number"
                  step="0.01"
                  value={riskDefaults.lotStep}
                  onChange={e => setRiskDefaults({ ...riskDefaults, lotStep: parseFloat(e.target.value) })}
                  min={0.01}
                  max={1}
                />
                <Input
                  label="Margin Buffer (%)"
                  type="number"
                  step="1"
                  value={riskDefaults.marginBufferPercent}
                  onChange={e => setRiskDefaults({ ...riskDefaults, marginBufferPercent: parseInt(e.target.value) })}
                  min={0}
                  max={100}
                />
                <Input
                  label="Max Drawdown (%)"
                  type="number"
                  step="1"
                  value={riskDefaults.maxDrawdownPercent}
                  onChange={e => setRiskDefaults({ ...riskDefaults, maxDrawdownPercent: parseInt(e.target.value) })}
                  min={0}
                  max={100}
                />
                <Input
                  label="Daily Loss Limit"
                  type="number"
                  step="0.01"
                  value={riskDefaults.dailyLossLimit}
                  onChange={e => setRiskDefaults({ ...riskDefaults, dailyLossLimit: parseFloat(e.target.value) })}
                  min={0}
                />
              </div>
            </CardContent>
            <CardFooter>
              <div className="flex justify-end gap-3 w-full">
                <Button variant="outline" onClick={() => handleReset('risk')} leftIcon={<RefreshCw className="w-4 h-4" />}>
                  Reset Defaults
                </Button>
                <Button onClick={() => handleSave('risk')} leftIcon={<Save className="w-4 h-4" />}>
                  Save Changes
                </Button>
              </div>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Broker API */}
        <TabsContent value="broker" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Broker API Configuration</CardTitle>
              <CardDescription>Configure connection settings for master and child broker accounts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-4 flex items-center gap-2">
                    <Key className="w-4 h-4" />Master Account Broker
                  </h3>
                  <div className="space-y-4">
                    <Input
                      label="API Base URL"
                      value={brokerSettings.masterBrokerUrl}
                      onChange={e => setBrokerSettings({ ...brokerSettings, masterBrokerUrl: e.target.value })}
                      placeholder="https://api.broker.example.com"
                    />
                    <Input
                      label="API Key"
                      type="password"
                      value={brokerSettings.masterApiKey}
                      onChange={e => setBrokerSettings({ ...brokerSettings, masterApiKey: e.target.value })}
                      placeholder="Enter master API key"
                    />
                    <Input
                      label="API Secret"
                      type="password"
                      value={brokerSettings.masterApiSecret}
                      onChange={e => setBrokerSettings({ ...brokerSettings, masterApiSecret: e.target.value })}
                      placeholder="Enter master API secret"
                    />
                  </div>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <h3 className="font-medium text-green-900 dark:text-green-100 mb-4 flex items-center gap-2">
                    <Key className="w-4 h-4" />Child Accounts Broker
                  </h3>
                  <div className="space-y-4">
                    <Input
                      label="API Base URL"
                      value={brokerSettings.childBrokerUrl}
                      onChange={e => setBrokerSettings({ ...brokerSettings, childBrokerUrl: e.target.value })}
                      placeholder="https://api.broker.example.com"
                    />
                    <Input
                      label="API Key"
                      type="password"
                      value={brokerSettings.childApiKey}
                      onChange={e => setBrokerSettings({ ...brokerSettings, childApiKey: e.target.value })}
                      placeholder="Enter child API key"
                    />
                    <Input
                      label="API Secret"
                      type="password"
                      value={brokerSettings.childApiSecret}
                      onChange={e => setBrokerSettings({ ...brokerSettings, childApiSecret: e.target.value })}
                      placeholder="Enter child API secret"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="Connection Timeout (ms)"
                  type="number"
                  step="1000"
                  value={brokerSettings.connectionTimeout}
                  onChange={e => setBrokerSettings({ ...brokerSettings, connectionTimeout: parseInt(e.target.value) })}
                  min={5000}
                  max={120000}
                />
                <Input
                  label="Max Retries"
                  type="number"
                  step="1"
                  value={brokerSettings.maxRetries}
                  onChange={e => setBrokerSettings({ ...brokerSettings, maxRetries: parseInt(e.target.value) })}
                  min={0}
                  max={10}
                />
              </div>
            </CardContent>
            <CardFooter>
              <div className="flex justify-end gap-3 w-full">
                <Button variant="outline" onClick={() => handleReset('broker')} leftIcon={<RefreshCw className="w-4 h-4" />}>
                  Reset Defaults
                </Button>
                <Button onClick={() => handleSave('broker')} leftIcon={<Save className="w-4 h-4" />}>
                  Save Changes
                </Button>
              </div>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Settings</CardTitle>
              <CardDescription>Configure how and when you receive alerts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
                <h3 className="font-medium mb-4">Email Notifications</h3>
                <div className="space-y-4">
                  <label className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Enable Email Notifications</p>
                      <p className="text-sm text-gray-500">Receive email alerts for system events</p>
                    </div>
                    <Switch
                      checked={notificationSettings.emailEnabled}
                      onChange={checked => setNotificationSettings({ ...notificationSettings, emailEnabled: checked })}
                    />
                  </label>
                  <Input
                    label="Email Address"
                    type="email"
                    value={notificationSettings.emailAddress}
                    onChange={e => setNotificationSettings({ ...notificationSettings, emailAddress: e.target.value })}
                    disabled={!notificationSettings.emailEnabled}
                    placeholder="admin@omni-sync.com"
                  />
                </div>
              </div>

              <div className="border-b border-gray-200 dark:border-gray-700 pb-6">
                <h3 className="font-medium mb-4">Webhook Notifications</h3>
                <div className="space-y-4">
                  <label className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Enable Webhook Notifications</p>
                      <p className="text-sm text-gray-500">Send HTTP POST to external endpoint</p>
                    </div>
                    <Switch
                      checked={notificationSettings.webhookEnabled}
                      onChange={checked => setNotificationSettings({ ...notificationSettings, webhookEnabled: checked })}
                    />
                  </label>
                  <Input
                    label="Webhook URL"
                    value={notificationSettings.webhookUrl}
                    onChange={e => setNotificationSettings({ ...notificationSettings, webhookUrl: e.target.value })}
                    disabled={!notificationSettings.webhookEnabled}
                    placeholder="https://your-webhook-url.com/alerts"
                  />
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-4">Event Triggers</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { key: 'notifyOnOrderFilled', label: 'Order Filled', desc: 'When a mirrored order is successfully filled' },
                    { key: 'notifyOnOrderRejected', label: 'Order Rejected', desc: 'When an order is rejected or skipped' },
                    { key: 'notifyOnKillSwitch', label: 'Kill Switch Activated', desc: 'When the emergency kill switch is triggered' },
                    { key: 'notifyOnMarginBreach', label: 'Margin Breach', desc: 'When account margin falls below threshold' },
                    { key: 'notifyOnSlippageBreach', label: 'Slippage Breach', desc: 'When slippage exceeds configured limit' },
                  ].map(item => (
                    <label key={item.key} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                      <div>
                        <p className="font-medium">{item.label}</p>
                        <p className="text-sm text-gray-500">{item.desc}</p>
                      </div>
                      <Switch
                        checked={notificationSettings[item.key as keyof typeof notificationSettings] as boolean}
                        onChange={checked => setNotificationSettings({ ...notificationSettings, [item.key]: checked })}
                      />
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <div className="flex justify-end gap-3 w-full">
                <Button variant="outline" onClick={() => handleReset('notifications')} leftIcon={<RefreshCw className="w-4 h-4" />}>
                  Reset Defaults
                </Button>
                <Button onClick={() => handleSave('notifications')} leftIcon={<Save className="w-4 h-4" />}>
                  Save Changes
                </Button>
              </div>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Advanced */}
        <TabsContent value="advanced" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Advanced Settings</CardTitle>
              <CardDescription>System-level configuration (modify with caution)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Log Level"
                  value={advancedSettings.logLevel}
                  onChange={e => setAdvancedSettings({ ...advancedSettings, logLevel: e.target.value })}
                  options={[
                    { value: 'debug', label: 'Debug' },
                    { value: 'info', label: 'Info' },
                    { value: 'warn', label: 'Warning' },
                    { value: 'error', label: 'Error' },
                  ]}
                />
                <label className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <div>
                    <p className="font-medium">Enable Audit Logging</p>
                    <p className="text-sm text-gray-500">Log all system actions for compliance</p>
                  </div>
                  <Switch
                    checked={advancedSettings.enableAuditLog}
                    onChange={checked => setAdvancedSettings({ ...advancedSettings, enableAuditLog: checked })}
                  />
                </label>
                <label className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <div>
                    <p className="font-medium">Enable Simulation Mode by Default</p>
                    <p className="text-sm text-gray-500">New orders default to simulation mode</p>
                  </div>
                  <Switch
                    checked={advancedSettings.enableSimulationMode}
                    onChange={checked => setAdvancedSettings({ ...advancedSettings, enableSimulationMode: checked })}
                  />
                </label>
                <Input
                  label="Max Concurrent Orders"
                  type="number"
                  value={advancedSettings.maxConcurrentOrders}
                  onChange={e => setAdvancedSettings({ ...advancedSettings, maxConcurrentOrders: parseInt(e.target.value) })}
                  min={1}
                  max={100}
                />
                <Input
                  label="Order Timeout (ms)"
                  type="number"
                  step="1000"
                  value={advancedSettings.orderTimeoutMs}
                  onChange={e => setAdvancedSettings({ ...advancedSettings, orderTimeoutMs: parseInt(e.target.value) })}
                  min={5000}
                  max={300000}
                />
                <Input
                  label="Retry Delay (ms)"
                  type="number"
                  step="100"
                  value={advancedSettings.retryDelayMs}
                  onChange={e => setAdvancedSettings({ ...advancedSettings, retryDelayMs: parseInt(e.target.value) })}
                  min={100}
                  max={10000}
                />
                <Input
                  label="Database Pool Size"
                  type="number"
                  value={advancedSettings.databasePoolSize}
                  onChange={e => setAdvancedSettings({ ...advancedSettings, databasePoolSize: parseInt(e.target.value) })}
                  min={1}
                  max={50}
                />
                <Input
                  label="Cache Timeout (ms)"
                  type="number"
                  step="1000"
                  value={advancedSettings.cacheTimeout}
                  onChange={e => setAdvancedSettings({ ...advancedSettings, cacheTimeout: parseInt(e.target.value) })}
                  min={1000}
                  max={3600000}
                />
              </div>
            </CardContent>
            <CardFooter>
              <div className="flex justify-end gap-3 w-full">
                <Button variant="outline" onClick={() => handleReset('advanced')} leftIcon={<RefreshCw className="w-4 h-4" />}>
                  Reset Defaults
                </Button>
                <Button onClick={() => handleSave('advanced')} leftIcon={<Save className="w-4 h-4" />}>
                  Save Changes
                </Button>
              </div>
            </CardFooter>
          </Card>

          {/* Danger Zone */}
          <Card className="border-red-200 dark:border-red-800">
            <CardHeader>
              <CardTitle className="text-red-600 dark:text-red-400 flex items-center gap-2">
                <Trash2 className="w-5 h-5" />Danger Zone
              </CardTitle>
              <CardDescription>Irreversible actions that can cause data loss</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-red-200 dark:border-red-800 rounded-lg bg-red-50 dark:bg-red-900/20">
                <div>
                  <p className="font-medium text-red-900 dark:text-red-100">Clear All Order History</p>
                  <p className="text-sm text-red-700 dark:text-red-300">Permanently delete all order records and trade logs</p>
                </div>
                <Button variant="destructive" onClick={() => confirm('Are you sure?') && alert('Cleared!')}>
                  Clear History
                </Button>
              </div>
              <div className="flex items-center justify-between p-4 border border-red-200 dark:border-red-800 rounded-lg bg-red-50 dark:bg-red-900/20">
                <div>
                  <p className="font-medium text-red-900 dark:text-red-100">Reset Database</p>
                  <p className="text-sm text-red-700 dark:text-red-300">Drop all tables and reinitialize (requires restart)</p>
                </div>
                <Button variant="destructive" onClick={() => confirm('Are you sure?') && alert('Reset!')}>
                  Reset Database
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance */}
        <TabsContent value="appearance" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize the look and feel of the dashboard</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-medium mb-4">Theme</h3>
                <div className="grid grid-cols-3 gap-4">
                  {(['light', 'dark', 'system'] as const).map(t => (
                    <label
                      key={t}
                      className={classNames(
                        'p-6 rounded-lg border-2 cursor-pointer transition-all text-center',
                        theme === t
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      )}
                    >
                      <input
                        type="radio"
                        name="theme"
                        value={t}
                        checked={theme === t}
                        onChange={() => setTheme(t)}
                        className="sr-only"
                      />
                      <div className={classNames('w-16 h-16 rounded-lg mx-auto mb-3 flex items-center justify-center',
                        t === 'light' ? 'bg-white border border-gray-300' :
                        t === 'dark' ? 'bg-gray-900 border border-gray-700' :
                        'bg-gradient-to-br from-white to-gray-900 border border-gray-300'
                      )}>
                        {t === 'light' && <Sun className="w-8 h-8 text-yellow-500" />}
                        {t === 'dark' && <Moon className="w-8 h-8 text-blue-400" />}
                        {t === 'system' && <Monitor className="w-8 h-8 text-gray-500" />}
                      </div>
                      <p className="font-medium capitalize">{t}</p>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-4">Density</h3>
                <div className="grid grid-cols-3 gap-4">
                  {(['comfortable', 'compact', 'spacious'] as const).map(d => (
                    <label
                      key={d}
                      className={classNames(
                        'p-6 rounded-lg border-2 cursor-pointer transition-all text-center',
                        false // replace with actual density state
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      )}
                    >
                      <input
                        type="radio"
                        name="density"
                        value={d}
                        checked={false}
                        onChange={() => {}}
                        className="sr-only"
                      />
                      <div className="w-16 h-16 rounded-lg mx-auto mb-3 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 flex items-center justify-center">
                        <div className={classNames('w-full h-2 rounded bg-gray-300 dark:bg-gray-600',
                          d === 'compact' ? 'mb-1' : d === 'spacious' ? 'mb-3' : 'mb-2'
                        )} />
                        <div className={classNames('w-full h-2 rounded bg-gray-300 dark:bg-gray-600',
                          d === 'compact' ? 'mb-1' : d === 'spacious' ? 'mb-3' : 'mb-2'
                        )} />
                        <div className={classNames('w-full h-2 rounded bg-gray-300 dark:bg-gray-600',
                          d === 'compact' ? '' : d === 'spacious' ? '' : ''
                        )} />
                      </div>
                      <p className="font-medium capitalize">{d}</p>
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}