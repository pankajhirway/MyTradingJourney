'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Activity,
  Target,
  Shield,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  PieChart,
  BarChart3,
  LogOut,
  User,
} from 'lucide-react'

import { AuthForm } from '@/components/auth-form'
import { TradeList } from '@/components/trade-list'
import { StrategyManagement } from '@/components/strategy-management'
import { TradeEntryForm } from '@/components/trade-entry-form'
import { ProfileSettings } from '@/components/profile-settings'
import { api } from '@/lib/api'
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog'

interface Trade {
  id: string
  instrument: { symbol: string }
  direction: string
  state: string
  realizedRMultiple: number | null
  openedAt: string
  strategy?: { name: string }
}

interface Account {
  name: string
  startingCapital: number
  currentCapital: number
  baseCurrency: string
}

export default function TradingJournalDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [showTradeEntry, setShowTradeEntry] = useState(false)
  const [recentTrades, setRecentTrades] = useState<Trade[]>([])
  const [account, setAccount] = useState<Account | null>(null)
  const [metrics, setMetrics] = useState({
    totalTrades: 0,
    winningTrades: 0,
    losingTrades: 0,
    winRate: 0,
    totalPnL: 0,
    expectancy: 0,
    averageWin: 0,
    averageLoss: 0,
    profitFactor: 0,
  })

  useEffect(() => {
    // Check authentication status
    const checkAuth = async () => {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        setIsAuthenticated(false)
        return
      }

      try {
        await api.getMe()
        setIsAuthenticated(true)
      } catch (error) {
        console.error('Auth check error:', error)
        localStorage.removeItem('auth_token')
        localStorage.removeItem('user_data')
        setIsAuthenticated(false)
      }
    }

    checkAuth()
  }, [])

  useEffect(() => {
    // Only fetch data if authenticated
    if (!isAuthenticated) return

    // Fetch data from API
    const fetchData = async () => {
      try {
        const [tradesData, accountData, metricsData] = await Promise.all([
          api.getTrades(5, 0),
          api.getDefaultAccount(),
          api.getAnalyticsOverview(),
        ])

        setRecentTrades(tradesData.trades || [])
        setAccount(accountData)
        setMetrics(metricsData)
      } catch (error) {
        console.error('Error fetching data:', error)
      }
    }

    fetchData()
  }, [isAuthenticated])

  // Show auth form if not authenticated
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <AuthForm />
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: account?.baseCurrency || 'USD',
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const getDirectionColor = (direction: string) => {
    return direction === 'Long' ? 'text-green-500' : 'text-red-500'
  }

  const getRMultipleColor = (rMultiple: number | null) => {
    if (!rMultiple) return 'text-muted-foreground'
    return rMultiple >= 0 ? 'text-green-500' : 'text-red-500'
  }

  const getStateBadge = (state: string) => {
    const variants: Record<string, { label: string; variant: any }> = {
      Open: { label: 'Open', variant: 'default' as const },
      Closed: { label: 'Closed', variant: 'secondary' as const },
      PartiallyClosed: { label: 'Partial', variant: 'outline' as const },
      Cancelled: { label: 'Cancelled', variant: 'destructive' as const },
    }

    const config = variants[state] || { label: state, variant: 'outline' as const }
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  const handleLogout = async () => {
    try {
      await api.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      // Clear local storage
      localStorage.removeItem('auth_token')
      localStorage.removeItem('user_data')

      // Clear the auth cookie by setting it to expire in the past
      document.cookie = 'auth_token=; path=/; max-age=0; SameSite=Lax'

      // Reset auth state
      setIsAuthenticated(false)

      // Redirect to home page
      window.location.href = '/'
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <TrendingUp className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Trading Journal</h1>
                <p className="text-sm text-muted-foreground">
                  {account?.name || 'Loading...'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Calendar className="mr-2 h-4 w-4" />
                Review
              </Button>
              <Button size="sm" onClick={() => setShowTradeEntry(true)}>
                <Plus className="mr-2 h-4 w-4" />
                New Trade
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="trades">Trades</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="strategies">Strategies</TabsTrigger>
            <TabsTrigger value="profile">
              <User className="mr-2 h-4 w-4" />
              Profile
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Account Balance</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {account ? formatCurrency(account.currentCapital) : '--'}
                  </div>
                  {account && (
                    <p className="flex items-center text-xs text-muted-foreground">
                      {account.currentCapital > account.startingCapital ? (
                        <>
                          <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                          +{formatCurrency(account.currentCapital - account.startingCapital)}
                        </>
                      ) : (
                        <>
                          <ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
                          {formatCurrency(account.currentCapital - account.startingCapital)}
                        </>
                      )}
                      <span className="ml-1">from {formatCurrency(account.startingCapital)}</span>
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total P&L</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div
                    className={`text-2xl font-bold ${
                      metrics.totalPnL >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}
                  >
                    {metrics.totalPnL >= 0 ? '+' : ''}
                    {formatCurrency(metrics.totalPnL)}
                  </div>
                  <p className="text-xs text-muted-foreground">From {metrics.totalTrades} trades</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.winRate.toFixed(1)}%</div>
                  <p className="text-xs text-muted-foreground">
                    {metrics.winningTrades}W / {metrics.losingTrades}L
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Expectancy</CardTitle>
                  <Shield className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div
                    className={`text-2xl font-bold ${
                      metrics.expectancy >= 0 ? 'text-green-500' : 'text-red-500'
                    }`}
                  >
                    {metrics.expectancy >= 0 ? '+' : ''}
                    {metrics.expectancy.toFixed(2)}R
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Avg: {metrics.averageWin.toFixed(2)}R / {metrics.averageLoss.toFixed(2)}R
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Additional Metrics Row */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Performance Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Profit Factor</span>
                    <span className="font-semibold">{metrics.profitFactor.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Win Rate</span>
                    <span className="font-semibold">{metrics.winRate.toFixed(1)}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Average Win</span>
                    <span className="font-semibold text-green-500">
                      +{metrics.averageWin.toFixed(2)}R
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Average Loss</span>
                    <span className="font-semibold text-red-500">
                      {metrics.averageLoss.toFixed(2)}R
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button className="w-full" size="sm" onClick={() => setShowTradeEntry(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Log New Trade
                  </Button>
                  <Button className="w-full" variant="outline" size="sm">
                    <BarChart3 className="mr-2 h-4 w-4" />
                    View Analytics
                  </Button>
                  <Button className="w-full" variant="outline" size="sm">
                    <PieChart className="mr-2 h-4 w-4" />
                    Strategy Performance
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Trade Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Open Trades</span>
                    <Badge variant="default">
                      {recentTrades.filter((t) => t.state === 'Open').length}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Closed Today</span>
                    <Badge variant="secondary">
                      {recentTrades.filter((t) => t.state === 'Closed').length}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Partial Exits</span>
                    <Badge variant="outline">
                      {recentTrades.filter((t) => t.state === 'PartiallyClosed').length}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Trades */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Trades</CardTitle>
                <CardDescription>Your latest trading activity</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-4">
                    {recentTrades.map((trade) => (
                      <div
                        key={trade.id}
                        className="flex items-center justify-between rounded-lg border p-4 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                              trade.direction === 'Long'
                                ? 'bg-green-500/10'
                                : 'bg-red-500/10'
                            }`}
                          >
                            {trade.direction === 'Long' ? (
                              <TrendingUp
                                className={`h-5 w-5 ${getDirectionColor(trade.direction)}`}
                              />
                            ) : (
                              <TrendingDown
                                className={`h-5 w-5 ${getDirectionColor(trade.direction)}`}
                              />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{trade.instrument.symbol}</span>
                              <span className={`text-sm ${getDirectionColor(trade.direction)}`}>
                                {trade.direction}
                              </span>
                              {getStateBadge(trade.state)}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {trade.strategy?.name && (
                                <>
                                  <span>{trade.strategy.name}</span>
                                  <span className="mx-2">•</span>
                                </>
                              )}
                              <span>{formatDate(trade.openedAt)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          {trade.realizedRMultiple !== null && (
                            <div
                              className={`text-lg font-semibold ${getRMultipleColor(
                                trade.realizedRMultiple,
                              )}`}
                            >
                              {trade.realizedRMultiple >= 0 ? '+' : ''}
                              {trade.realizedRMultiple.toFixed(2)}R
                            </div>
                          )}
                          {trade.state === 'Open' && (
                            <div className="text-sm text-muted-foreground">Open</div>
                          )}
                        </div>
                      </div>
                    ))}
                    {recentTrades.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        No trades yet. Start logging your trades!
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trades">
            <TradeList />
          </TabsContent>

          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Analytics Dashboard</CardTitle>
                <CardDescription>Detailed performance analysis and insights</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12 text-muted-foreground">
                  <BarChart3 className="mx-auto h-12 w-12 mb-4 opacity-50" />
                  <p className="text-lg font-medium mb-2">Advanced Analytics</p>
                  <p className="text-sm">
                    The analytics dashboard will be implemented in the next phase.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="strategies">
            <StrategyManagement />
          </TabsContent>

          <TabsContent value="profile">
            <ProfileSettings />
          </TabsContent>
        </Tabs>
      </main>

      {/* Trade Entry Dialog */}
      <Dialog open={showTradeEntry} onOpenChange={setShowTradeEntry}>
        <DialogContent
          className="max-w-4xl max-h-[90vh] p-0 gap-0 overflow-hidden"
          showCloseButton={true}
        >
          <TradeEntryForm onClose={() => setShowTradeEntry(false)} />
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="mt-auto border-t bg-card">
        <div className="container mx-auto px-4 py-4">
          <p className="text-center text-sm text-muted-foreground">
            Trading Journal © {new Date().getFullYear()} • Built for serious traders
          </p>
        </div>
      </footer>
    </div>
  )
}



