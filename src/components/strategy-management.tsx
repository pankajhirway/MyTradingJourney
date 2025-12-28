'use client'

import { useState, useEffect } from 'react'
import { api } from '@/lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import {
  ScrollArea,
  ScrollBar,
} from '@/components/ui/scroll-area'
import {
  AlertCircle,
  Plus,
  Edit,
  Trash2,
  Target,
  TrendingUp,
  Shield,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { toast } from '@/hooks/use-toast'

interface Strategy {
  id: string
  name: string
  market: string
  timeframe: string
  entryRules: string
  exitRules: string
  riskModel: string
  validMarketConditions: string
  ruleChecklist: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count: {
    trades: number
  }
}

interface Setup {
  id: string
  name: string
  description: string
  _count: {
    trades: number
  }
}

const markets = [
  'Equities',
  'Futures',
  'Options',
  'Forex',
  'Crypto',
]

const timeframes = [
  '1m',
  '5m',
  '15m',
  '30m',
  '1H',
  '4H',
  'Daily',
  'Weekly',
  'Monthly',
]

export function StrategyManagement() {
  const [strategies, setStrategies] = useState<Strategy[]>([])
  const [setups, setSetups] = useState<Setup[]>([])
  const [loading, setLoading] = useState(true)
  const [isStrategyDialogOpen, setIsStrategyDialogOpen] = useState(false)
  const [isSetupDialogOpen, setIsSetupDialogOpen] = useState(false)
  const [editingStrategy, setEditingStrategy] = useState<Strategy | null>(null)
  const [newSetupName, setNewSetupName] = useState('')
  const [newSetupDescription, setNewSetupDescription] = useState('')
  const [strategyForm, setStrategyForm] = useState({
    name: '',
    market: '',
    timeframe: '',
    entryRules: '',
    exitRules: '',
    riskModel: '',
    validMarketConditions: '',
    ruleChecklist: '',
    isActive: true,
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [strategiesData, setupsData] = await Promise.all([
        api.getStrategies(),
        api.getSetups(),
      ])

        setStrategies(strategiesData.strategies || [])
        setSetups(setupsData.setups || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateStrategy = async () => {
    try {
      await api.createStrategy(strategyForm)
        toast({
          title: 'Strategy created',
          description: `"${strategyForm.name}" has been created successfully.`,
        })
        setIsStrategyDialogOpen(false)
        resetStrategyForm()
        fetchData()
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create strategy.'
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      })
    }
  }

  const handleUpdateStrategy = async () => {
    if (!editingStrategy) return

    try {
      await api.updateStrategy(editingStrategy.id, strategyForm)
        toast({
          title: 'Strategy updated',
          description: `"${strategyForm.name}" has been updated successfully.`,
        })
        setIsStrategyDialogOpen(false)
        setEditingStrategy(null)
        resetStrategyForm()
        fetchData()
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update strategy.'
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      })
    }
  }

  const handleDeleteStrategy = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      return
    }

    try {
      await api.deleteStrategy(id)
        toast({
          title: 'Strategy deleted',
          description: `"${name}" has been deleted.`,
        })
        fetchData()
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete strategy.'
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      })
    }
  }

  const handleCreateSetup = async () => {
    try {
      await api.createSetup({
          name: newSetupName,
          description: newSetupDescription,
      })
        toast({
          title: 'Setup created',
          description: `"${newSetupName}" has been added.`,
        })
        setIsSetupDialogOpen(false)
        setNewSetupName('')
        setNewSetupDescription('')
        fetchData()
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create setup.'
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      })
    }
  }

  const handleDeleteSetup = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete setup "${name}"?`)) {
      return
    }

    // Note: Delete endpoint for setups is not yet implemented in backend
    // This is a placeholder for future implementation
        toast({
      title: 'Not implemented',
      description: 'Delete setup functionality is not yet available.',
        variant: 'destructive',
      })
  }

  const openEditDialog = (strategy: Strategy) => {
    setEditingStrategy(strategy)
    setStrategyForm({
      name: strategy.name,
      market: strategy.market,
      timeframe: strategy.timeframe,
      entryRules: strategy.entryRules,
      exitRules: strategy.exitRules,
      riskModel: strategy.riskModel,
      validMarketConditions: strategy.validMarketConditions,
      ruleChecklist: strategy.ruleChecklist,
      isActive: strategy.isActive,
    })
    setIsStrategyDialogOpen(true)
  }

  const resetStrategyForm = () => {
    setStrategyForm({
      name: '',
      market: '',
      timeframe: '',
      entryRules: '',
      exitRules: '',
      riskModel: '',
      validMarketConditions: '',
      ruleChecklist: '',
      isActive: true,
    })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading strategies...</p>
        </div>
      </div>
    )
  }

  return (
    <Tabs defaultValue="strategies" className="space-y-6">
      <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:inline-grid">
        <TabsTrigger value="strategies">Strategies</TabsTrigger>
        <TabsTrigger value="setups">Setups</TabsTrigger>
      </TabsList>

      <TabsContent value="strategies" className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Trading Strategies</h2>
            <p className="text-muted-foreground">
              Manage and organize your trading strategies
            </p>
          </div>
          <Dialog open={isStrategyDialogOpen} onOpenChange={(open) => {
            setIsStrategyDialogOpen(open)
            if (!open) {
              setEditingStrategy(null)
              resetStrategyForm()
            }
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Strategy
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingStrategy ? 'Edit Strategy' : 'Create New Strategy'}
                </DialogTitle>
                <DialogDescription>
                  Define your trading strategy with entry rules, exit rules, and risk management.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Strategy Name *</Label>
                    <Input
                      id="name"
                      placeholder="e.g., Momentum Breakout"
                      value={strategyForm.name}
                      onChange={(e) => setStrategyForm({ ...strategyForm, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="market">Market *</Label>
                    <Select value={strategyForm.market} onValueChange={(value) => setStrategyForm({ ...strategyForm, market: value })}>
                      <SelectTrigger id="market">
                        <SelectValue placeholder="Select market" />
                      </SelectTrigger>
                      <SelectContent>
                        {markets.map((market) => (
                          <SelectItem key={market} value={market}>{market}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timeframe">Timeframe *</Label>
                  <Select value={strategyForm.timeframe} onValueChange={(value) => setStrategyForm({ ...strategyForm, timeframe: value })}>
                    <SelectTrigger id="timeframe">
                      <SelectValue placeholder="Select timeframe" />
                    </SelectTrigger>
                    <SelectContent>
                      {timeframes.map((tf) => (
                        <SelectItem key={tf} value={tf}>{tf}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="entryRules">Entry Rules *</Label>
                  <Textarea
                    id="entryRules"
                    placeholder="Describe your entry conditions..."
                    value={strategyForm.entryRules}
                    onChange={(e) => setStrategyForm({ ...strategyForm, entryRules: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="exitRules">Exit Rules *</Label>
                  <Textarea
                    id="exitRules"
                    placeholder="Describe your exit conditions..."
                    value={strategyForm.exitRules}
                    onChange={(e) => setStrategyForm({ ...strategyForm, exitRules: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="riskModel">Risk Model</Label>
                  <Textarea
                    id="riskModel"
                    placeholder="e.g., Risk 1% per trade, position sizing rules..."
                    value={strategyForm.riskModel}
                    onChange={(e) => setStrategyForm({ ...strategyForm, riskModel: e.target.value })}
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="validMarketConditions">Valid Market Conditions</Label>
                  <Textarea
                    id="validMarketConditions"
                    placeholder="e.g., Bullish trend, high volatility..."
                    value={strategyForm.validMarketConditions}
                    onChange={(e) => setStrategyForm({ ...strategyForm, validMarketConditions: e.target.value })}
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ruleChecklist">Rule Checklist</Label>
                  <Textarea
                    id="ruleChecklist"
                    placeholder="e.g., Trend direction confirmed, Volume support, Risk/Reward > 2:1"
                    value={strategyForm.ruleChecklist}
                    onChange={(e) => setStrategyForm({ ...strategyForm, ruleChecklist: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="isActive"
                    checked={strategyForm.isActive}
                    onCheckedChange={(checked) => setStrategyForm({ ...strategyForm, isActive: checked })}
                  />
                  <Label htmlFor="isActive">Active Strategy</Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => {
                  setIsStrategyDialogOpen(false)
                  setEditingStrategy(null)
                  resetStrategyForm()
                }}>
                  Cancel
                </Button>
                <Button onClick={editingStrategy ? handleUpdateStrategy : handleCreateStrategy}>
                  {editingStrategy ? 'Update Strategy' : 'Create Strategy'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {strategies.map((strategy) => (
            <Card key={strategy.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="text-lg">{strategy.name}</CardTitle>
                      {strategy.isActive ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <CardDescription className="flex items-center gap-2">
                      <TrendingUp className="h-3 w-3" />
                      {strategy.market}
                      <span>•</span>
                      <Clock className="h-3 w-3" />
                      {strategy.timeframe}
                    </CardDescription>
                  </div>
                  <Badge variant={strategy.isActive ? 'default' : 'secondary'}>
                    {strategy.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Target className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Entry:</span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {strategy.entryRules}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Risk:</span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {strategy.riskModel || 'Not specified'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <AlertCircle className="h-4 w-4" />
                    <span>{strategy._count.trades} trades</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(strategy)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteStrategy(strategy.id, strategy.name)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {strategies.length === 0 && (
            <Card className="col-span-full">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Target className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">No strategies yet</p>
                <p className="text-sm text-muted-foreground mb-4">
                  Create your first trading strategy to get started
                </p>
                <Button onClick={() => setIsStrategyDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Strategy
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </TabsContent>

      <TabsContent value="setups" className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Trade Setups</h2>
            <p className="text-muted-foreground">
              Pattern tags for categorizing your trades
            </p>
          </div>
          <Dialog open={isSetupDialogOpen} onOpenChange={setIsSetupDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Setup
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Setup</DialogTitle>
                <DialogDescription>
                  Add a new pattern or setup tag for your trades
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="setupName">Setup Name *</Label>
                  <Input
                    id="setupName"
                    placeholder="e.g., Breakout, Pullback, VCP"
                    value={newSetupName}
                    onChange={(e) => setNewSetupName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="setupDescription">Description</Label>
                  <Textarea
                    id="setupDescription"
                    placeholder="Describe this setup pattern..."
                    value={newSetupDescription}
                    onChange={(e) => setNewSetupDescription(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsSetupDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateSetup}>Create Setup</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <ScrollArea className="h-[500px]">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {setups.map((setup) => (
              <Card key={setup.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{setup.name}</CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteSetup(setup.id, setup.name)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                  {setup.description && (
                    <CardDescription className="line-clamp-2">
                      {setup.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <AlertCircle className="h-4 w-4" />
                    <span>{setup._count.trades} trades</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>

        {setups.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Target className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">No setups yet</p>
              <p className="text-sm text-muted-foreground mb-4">
                Add setup patterns to categorize your trades
              </p>
              <Button onClick={() => setIsSetupDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Setup
              </Button>
            </CardContent>
          </Card>
        )}
      </TabsContent>
    </Tabs>
  )
}
