'use client'

import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import {
  User,
  Settings,
  Bell,
  Globe,
  DollarSign,
  Clock,
  Target,
  Shield,
  Check,
  X,
  Plus,
} from 'lucide-react'
import { toast } from '@/hooks/use-toast'

// Types based on Prisma schema
interface UserProfile {
  id: string
  email: string
  name: string | null
  experienceLevel: string | null
  baseCurrency: string
  timezone: string
  riskPreference: string | null
  preferredMarkets: string[]
  brokers: string[]
  createdAt: string
}

interface UserPreferences {
  id: string
  theme: string
  language: string
  currency: string
  dateFormat: string
  timeFormat: string
  notificationsEnabled: boolean
  emailNotifications: boolean
  tradeAlertsEnabled: boolean
  dailyDigest: boolean
  weeklyReviewReminder: boolean
  timezone: string
}

interface PreferencesData {
  profile: UserProfile
  preferences: UserPreferences
}

// Constants for form options
const EXPERIENCE_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'professional', label: 'Professional' },
]

const RISK_PREFERENCES = [
  { value: 'conservative', label: 'Conservative', description: 'Lower risk, focus on capital preservation' },
  { value: 'moderate', label: 'Moderate', description: 'Balanced risk-reward approach' },
  { value: 'aggressive', label: 'Aggressive', description: 'Higher risk, focus on maximizing returns' },
]

const CURRENCIES = [
  { value: 'USD', label: 'USD - US Dollar' },
  { value: 'EUR', label: 'EUR - Euro' },
  { value: 'GBP', label: 'GBP - British Pound' },
  { value: 'JPY', label: 'JPY - Japanese Yen' },
  { value: 'INR', label: 'INR - Indian Rupee' },
  { value: 'AUD', label: 'AUD - Australian Dollar' },
  { value: 'CAD', label: 'CAD - Canadian Dollar' },
  { value: 'CHF', label: 'CHF - Swiss Franc' },
  { value: 'CNY', label: 'CNY - Chinese Yuan' },
  { value: 'SGD', label: 'SGD - Singapore Dollar' },
]

const TIMEZONES = [
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'America/New_York', label: 'EST/EDT (New York)' },
  { value: 'America/Chicago', label: 'CST/CDT (Chicago)' },
  { value: 'America/Denver', label: 'MST/MDT (Denver)' },
  { value: 'America/Los_Angeles', label: 'PST/PDT (Los Angeles)' },
  { value: 'Europe/London', label: 'GMT/BST (London)' },
  { value: 'Europe/Paris', label: 'CET/CEST (Paris)' },
  { value: 'Europe/Berlin', label: 'CET/CEST (Berlin)' },
  { value: 'Asia/Tokyo', label: 'JST (Tokyo)' },
  { value: 'Asia/Shanghai', label: 'CST (Shanghai)' },
  { value: 'Asia/Hong_Kong', label: 'HKT (Hong Kong)' },
  { value: 'Asia/Singapore', label: 'SGT (Singapore)' },
  { value: 'Asia/Kolkata', label: 'IST (India)' },
  { value: 'Australia/Sydney', label: 'AEST/AEDT (Sydney)' },
]

const MARKET_TYPES = [
  'Equities',
  'Futures',
  'Options',
  'Forex',
  'Crypto',
  'Commodities',
  'Bonds',
  'ETFs',
]

const DATE_FORMATS = [
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (12/31/2024)' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (31/12/2024)' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (2024-12-31)' },
]

const THEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
]

export function ProfileSettings() {
  const [data, setData] = useState<PreferencesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [newMarket, setNewMarket] = useState('')
  const [newBroker, setNewBroker] = useState('')

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: '',
    experienceLevel: '',
    baseCurrency: 'USD',
    timezone: 'UTC',
    riskPreference: '',
  })

  // Preferences form state
  const [preferencesForm, setPreferencesForm] = useState({
    theme: 'light',
    language: 'en',
    currency: 'USD',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    notificationsEnabled: true,
    emailNotifications: true,
    tradeAlertsEnabled: true,
    dailyDigest: false,
    weeklyReviewReminder: true,
    timezone: 'UTC',
  })

  useEffect(() => {
    loadPreferences()
  }, [])

  const loadPreferences = async () => {
    try {
      setLoading(true)
      const response = await api.getPreferences()
      setData(response)

      // Initialize profile form
      setProfileForm({
        name: response.profile.name || '',
        experienceLevel: response.profile.experienceLevel || '',
        baseCurrency: response.profile.baseCurrency,
        timezone: response.profile.timezone,
        riskPreference: response.profile.riskPreference || '',
      })

      // Initialize preferences form
      setPreferencesForm({
        theme: response.preferences.theme,
        language: response.preferences.language,
        currency: response.preferences.currency,
        dateFormat: response.preferences.dateFormat,
        timeFormat: response.preferences.timeFormat,
        notificationsEnabled: response.preferences.notificationsEnabled,
        emailNotifications: response.preferences.emailNotifications,
        tradeAlertsEnabled: response.preferences.tradeAlertsEnabled,
        dailyDigest: response.preferences.dailyDigest,
        weeklyReviewReminder: response.preferences.weeklyReviewReminder,
        timezone: response.preferences.timezone,
      })
    } catch (error) {
      console.error('Error loading preferences:', error)
      toast({
        title: 'Error',
        description: 'Failed to load preferences',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSaveProfile = async () => {
    try {
      setSaving(true)
      await api.updateProfile({
        name: profileForm.name || undefined,
        experienceLevel: profileForm.experienceLevel || undefined,
        baseCurrency: profileForm.baseCurrency,
        timezone: profileForm.timezone,
        riskPreference: profileForm.riskPreference || undefined,
        preferredMarkets: data?.profile.preferredMarkets || [],
        brokers: data?.profile.brokers || [],
      })
      toast({
        title: 'Success',
        description: 'Profile updated successfully',
      })
      await loadPreferences()
    } catch (error) {
      console.error('Error updating profile:', error)
      toast({
        title: 'Error',
        description: 'Failed to update profile',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleSavePreferences = async () => {
    try {
      setSaving(true)
      await api.updatePreferences(preferencesForm)
      toast({
        title: 'Success',
        description: 'Preferences updated successfully',
      })
      await loadPreferences()
    } catch (error) {
      console.error('Error updating preferences:', error)
      toast({
        title: 'Error',
        description: 'Failed to update preferences',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  const addMarket = () => {
    if (!newMarket.trim() || !data) return
    if (data.profile.preferredMarkets.includes(newMarket)) {
      toast({
        title: 'Error',
        description: 'Market already added',
        variant: 'destructive',
      })
      return
    }
    const updated = { ...data, profile: { ...data.profile, preferredMarkets: [...data.profile.preferredMarkets, newMarket] } }
    setData(updated)
    setNewMarket('')
  }

  const removeMarket = (market: string) => {
    if (!data) return
    const updated = {
      ...data,
      profile: {
        ...data.profile,
        preferredMarkets: data.profile.preferredMarkets.filter(m => m !== market)
      }
    }
    setData(updated)
  }

  const addBroker = () => {
    if (!newBroker.trim() || !data) return
    if (data.profile.brokers.includes(newBroker)) {
      toast({
        title: 'Error',
        description: 'Broker already added',
        variant: 'destructive',
      })
      return
    }
    const updated = { ...data, profile: { ...data.profile, brokers: [...data.profile.brokers, newBroker] } }
    setData(updated)
    setNewBroker('')
  }

  const removeBroker = (broker: string) => {
    if (!data) return
    const updated = {
      ...data,
      profile: {
        ...data.profile,
        brokers: data.profile.brokers.filter(b => b !== broker)
      }
    }
    setData(updated)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading preferences...</div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Failed to load preferences</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Profile & Settings</h2>
        <p className="text-muted-foreground">
          Manage your account preferences and trading settings
        </p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">
            <User className="mr-2 h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="trading">
            <Target className="mr-2 h-4 w-4" />
            Trading
          </TabsTrigger>
          <TabsTrigger value="preferences">
            <Settings className="mr-2 h-4 w-4" />
            Preferences
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>
                Update your personal details and account information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={data.profile.email}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="experienceLevel">Experience Level</Label>
                  <Select
                    value={profileForm.experienceLevel}
                    onValueChange={(value) => setProfileForm({ ...profileForm, experienceLevel: value })}
                  >
                    <SelectTrigger id="experienceLevel">
                      <SelectValue placeholder="Select your experience level" />
                    </SelectTrigger>
                    <SelectContent>
                      {EXPERIENCE_LEVELS.map((level) => (
                        <SelectItem key={level.value} value={level.value}>
                          {level.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="riskPreference">Risk Preference</Label>
                  <Select
                    value={profileForm.riskPreference}
                    onValueChange={(value) => setProfileForm({ ...profileForm, riskPreference: value })}
                  >
                    <SelectTrigger id="riskPreference">
                      <SelectValue placeholder="Select your risk preference" />
                    </SelectTrigger>
                    <SelectContent>
                      {RISK_PREFERENCES.map((risk) => (
                        <SelectItem key={risk.value} value={risk.value}>
                          <div>
                            <div className="font-medium">{risk.label}</div>
                            <div className="text-xs text-muted-foreground">{risk.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="baseCurrency">Base Currency</Label>
                  <Select
                    value={profileForm.baseCurrency}
                    onValueChange={(value) => setProfileForm({ ...profileForm, baseCurrency: value })}
                  >
                    <SelectTrigger id="baseCurrency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((currency) => (
                        <SelectItem key={currency.value} value={currency.value}>
                          {currency.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select
                    value={profileForm.timezone}
                    onValueChange={(value) => setProfileForm({ ...profileForm, timezone: value })}
                  >
                    <SelectTrigger id="timezone">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz.value} value={tz.value}>
                          {tz.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSaveProfile} disabled={saving}>
                  {saving ? 'Saving...' : 'Save Profile'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Trading Tab */}
        <TabsContent value="trading" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Trading Preferences</CardTitle>
              <CardDescription>
                Configure your trading markets and brokers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Preferred Markets */}
              <div className="space-y-3">
                <Label>Preferred Markets</Label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {data.profile.preferredMarkets.map((market) => (
                    <Badge key={market} variant="secondary" className="pl-2 pr-1">
                      {market}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-1 ml-1"
                        onClick={() => removeMarket(market)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Select value={newMarket} onValueChange={setNewMarket}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select a market" />
                    </SelectTrigger>
                    <SelectContent>
                      {MARKET_TYPES.filter(m => !data.profile.preferredMarkets.includes(m)).map((market) => (
                        <SelectItem key={market} value={market}>
                          {market}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button onClick={addMarket} type="button" variant="outline">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Brokers */}
              <div className="space-y-3">
                <Label>Brokers</Label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {data.profile.brokers.map((broker) => (
                    <Badge key={broker} variant="secondary" className="pl-2 pr-1">
                      {broker}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-1 ml-1"
                        onClick={() => removeBroker(broker)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add broker name"
                    value={newBroker}
                    onChange={(e) => setNewBroker(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addBroker()}
                  />
                  <Button onClick={addBroker} type="button" variant="outline">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSaveProfile} disabled={saving}>
                  {saving ? 'Saving...' : 'Save Trading Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Account Statistics</CardTitle>
              <CardDescription>Your trading journal overview</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Member Since</p>
                  <p className="text-2xl font-bold">
                    {new Date(data.profile.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Markets Tracked</p>
                  <p className="text-2xl font-bold">{data.profile.preferredMarkets.length}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Brokers</p>
                  <p className="text-2xl font-bold">{data.profile.brokers.length}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Experience</p>
                  <p className="text-2xl font-bold capitalize">
                    {data.profile.experienceLevel || 'Not Set'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preferences Tab */}
        <TabsContent value="preferences" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Appearance & Display</CardTitle>
              <CardDescription>Customize how the application looks and displays information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="theme">Theme</Label>
                  <Select
                    value={preferencesForm.theme}
                    onValueChange={(value) => setPreferencesForm({ ...preferencesForm, theme: value })}
                  >
                    <SelectTrigger id="theme">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {THEMES.map((theme) => (
                        <SelectItem key={theme.value} value={theme.value}>
                          {theme.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="language">Language</Label>
                  <Select
                    value={preferencesForm.language}
                    onValueChange={(value) => setPreferencesForm({ ...preferencesForm, language: value })}
                  >
                    <SelectTrigger id="language">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="displayCurrency">Display Currency</Label>
                  <Select
                    value={preferencesForm.currency}
                    onValueChange={(value) => setPreferencesForm({ ...preferencesForm, currency: value })}
                  >
                    <SelectTrigger id="displayCurrency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((currency) => (
                        <SelectItem key={currency.value} value={currency.value}>
                          {currency.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateFormat">Date Format</Label>
                  <Select
                    value={preferencesForm.dateFormat}
                    onValueChange={(value) => setPreferencesForm({ ...preferencesForm, dateFormat: value })}
                  >
                    <SelectTrigger id="dateFormat">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DATE_FORMATS.map((format) => (
                        <SelectItem key={format.value} value={format.value}>
                          {format.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timeFormat">Time Format</Label>
                  <Select
                    value={preferencesForm.timeFormat}
                    onValueChange={(value) => setPreferencesForm({ ...preferencesForm, timeFormat: value })}
                  >
                    <SelectTrigger id="timeFormat">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12h">12-hour (AM/PM)</SelectItem>
                      <SelectItem value="24h">24-hour</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="prefTimezone">Timezone for Display</Label>
                  <Select
                    value={preferencesForm.timezone}
                    onValueChange={(value) => setPreferencesForm({ ...preferencesForm, timezone: value })}
                  >
                    <SelectTrigger id="prefTimezone">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz.value} value={tz.value}>
                          {tz.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Manage your notification preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="notificationsEnabled">Enable Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications about your trading activity
                    </p>
                  </div>
                  <Switch
                    id="notificationsEnabled"
                    checked={preferencesForm.notificationsEnabled}
                    onCheckedChange={(checked) =>
                      setPreferencesForm({ ...preferencesForm, notificationsEnabled: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="emailNotifications">Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications via email
                    </p>
                  </div>
                  <Switch
                    id="emailNotifications"
                    checked={preferencesForm.emailNotifications}
                    onCheckedChange={(checked) =>
                      setPreferencesForm({ ...preferencesForm, emailNotifications: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="tradeAlerts">Trade Alerts</Label>
                    <p className="text-sm text-muted-foreground">
                      Get notified about important trade events
                    </p>
                  </div>
                  <Switch
                    id="tradeAlerts"
                    checked={preferencesForm.tradeAlertsEnabled}
                    onCheckedChange={(checked) =>
                      setPreferencesForm({ ...preferencesForm, tradeAlertsEnabled: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="dailyDigest">Daily Digest</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive a daily summary of your trading activity
                    </p>
                  </div>
                  <Switch
                    id="dailyDigest"
                    checked={preferencesForm.dailyDigest}
                    onCheckedChange={(checked) =>
                      setPreferencesForm({ ...preferencesForm, dailyDigest: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="weeklyReview">Weekly Review Reminder</Label>
                    <p className="text-sm text-muted-foreground">
                      Get reminded to complete your weekly review
                    </p>
                  </div>
                  <Switch
                    id="weeklyReview"
                    checked={preferencesForm.weeklyReviewReminder}
                    onCheckedChange={(checked) =>
                      setPreferencesForm({ ...preferencesForm, weeklyReviewReminder: checked })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={handleSavePreferences} disabled={saving}>
                  {saving ? 'Saving...' : 'Save Preferences'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
