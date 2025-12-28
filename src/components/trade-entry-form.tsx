'use client'

import { api } from '@/lib/api'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Target,
  TrendingUp,
  TrendingDown,
  Loader2,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { toast } from '@/hooks/use-toast'

interface TradeFormData {
  // Planning
  strategyId: string
  instrumentId: string
  direction: string
  thesis: string
  marketContext: string
  bias: string
  plannedRR: number
  invalidationConditions: string
  emotionalStatePlan: string

  // Entry
  plannedEntryPrice: number
  orderType: string
  quantity: number
  entryNotes: string

  // Risk
  plannedRisk: number
  accountRiskPercent: number
  initialStopLoss: number

  // Setups
  selectedSetups: string[]
}

interface Strategy {
  id: string
  name: string
}

interface Setup {
  id: string
  name: string
}

interface Instrument {
  id: string
  symbol: string
  exchange: string
  instrumentType: string
  currency: string
}

export function TradeEntryForm({ onClose }: { onClose?: () => void }) {
  const [currentStage, setCurrentStage] = useState<'planning' | 'entry' | 'risk' | 'review'>('planning')
  const [strategies, setStrategies] = useState<Strategy[]>([])
  const [setups, setSetups] = useState<Setup[]>([])
  const [instruments, setInstruments] = useState<Instrument[]>([])
  const [accountId, setAccountId] = useState<string | null>(null)
  const [isLoadingStrategies, setIsLoadingStrategies] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<TradeFormData>({
    strategyId: '',
    instrumentId: '',
    direction: 'Long',
    thesis: '',
    marketContext: '',
    bias: '',
    plannedRR: 2,
    invalidationConditions: '',
    emotionalStatePlan: '',
    plannedEntryPrice: 0,
    orderType: 'Limit',
    quantity: 0,
    entryNotes: '',
    plannedRisk: 1000,
    accountRiskPercent: 1,
    initialStopLoss: 0,
    selectedSetups: [],
  })

  // Fetch strategies, setups, instruments, and default account on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch strategies, setups, and instruments
        const [strategiesData, setupsData, instrumentsData] = await Promise.all([
          api.getStrategies(),
          api.getSetups(),
          api.getInstruments(),
        ])
        setStrategies(strategiesData.strategies || [])
        setSetups(setupsData.setups || [])
        setInstruments(instrumentsData.instruments || [])

        // Fetch account separately - don't let account failure prevent loading strategies/setups
        try {
          const accountData = await api.getDefaultAccount()
          console.log('Default account data:', accountData)
          // Account data might be the account object directly or wrapped
          const id = accountData?.id || (typeof accountData === 'object' && 'account' in accountData ? accountData.account?.id : null)
          console.log('Extracted account ID:', id)
          setAccountId(id)
        } catch (accountError) {
          console.error('Error fetching default account:', accountError)
          setAccountId(null)
        }
      } catch (error) {
        console.error('Error fetching trade data:', error)
        setStrategies([])
        setSetups([])
        setInstruments([])
        setAccountId(null)
      } finally {
        setIsLoadingStrategies(false)
      }
    }

    fetchData()
  }, [])

  const handleInputChange = (field: keyof TradeFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const toggleSetup = (setupId: string) => {
    setFormData((prev) => ({
      ...prev,
      selectedSetups: prev.selectedSetups.includes(setupId)
        ? prev.selectedSetups.filter((id) => id !== setupId)
        : [...prev.selectedSetups, setupId],
    }))
  }

  const handleNext = () => {
    if (currentStage === 'planning') setCurrentStage('entry')
    else if (currentStage === 'entry') setCurrentStage('risk')
    else if (currentStage === 'risk') setCurrentStage('review')
  }

  const handleBack = () => {
    if (currentStage === 'review') setCurrentStage('risk')
    else if (currentStage === 'risk') setCurrentStage('entry')
    else if (currentStage === 'entry') setCurrentStage('planning')
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)

    // Log the data being sent for debugging
    console.log('Submitting trade data:', formData)

    if (!accountId) {
      toast({
        title: 'Error creating trade',
        description: 'No account found. Please create an account first.',
        variant: 'destructive',
      })
      setIsSubmitting(false)
      return
    }

    try {
      const result = await api.createTrade({
        ...formData,
        accountId,
      })
      console.log('Trade created successfully:', result)

      toast({
        title: 'Trade created successfully!',
        description: 'Your trade has been logged.',
      })

      // Close dialog and refresh after a short delay
      setTimeout(() => {
        onClose?.()
        window.location.reload()
      }, 500)
    } catch (error) {
      console.error('Error creating trade:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to create trade. Please try again.'

      toast({
        title: 'Error creating trade',
        description: errorMessage,
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const stages = ['planning', 'entry', 'risk', 'review']
  const stageLabels = ['Planning', 'Entry', 'Risk', 'Review']
  const currentStageIndex = stages.indexOf(currentStage)

  const isFormValid = () => {
    switch (currentStage) {
      case 'planning':
        return formData.strategyId && formData.instrumentId && formData.thesis
      case 'entry':
        return formData.plannedEntryPrice > 0 && formData.quantity > 0
      case 'risk':
        return formData.plannedRisk > 0 && formData.initialStopLoss > 0
      case 'review':
        return true
      default:
        return false
    }
  }

  return (
    <div className="flex flex-col bg-background">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b bg-muted/30 shrink-0">
        <div>
          <h2 className="text-lg font-semibold">Log New Trade</h2>
          <p className="text-sm text-muted-foreground">Fill in the details for your trade</p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="px-6 py-4 border-b bg-background shrink-0">
        <div className="flex items-center justify-between max-w-2xl mx-auto">
          {stages.map((stage, index) => (
            <div key={stage} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                    index <= currentStageIndex
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {index < currentStageIndex ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    index + 1
                  )}
                </div>
                <span className={`mt-1.5 text-xs font-medium capitalize hidden md:block ${
                  index === currentStageIndex ? 'text-foreground' : 'text-muted-foreground'
                }`}>
                  {stageLabels[index]}
                </span>
              </div>
              {index < stages.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 mt-[-18px] transition-colors ${
                    index < currentStageIndex ? 'bg-primary' : 'bg-muted'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Scrollable Form Content */}
      <ScrollArea className="px-6 py-6" style={{ maxHeight: 'calc(90vh - 280px)' }}>
        <div className="max-w-2xl mx-auto space-y-6 pb-4">
          {/* Planning Stage */}
          {currentStage === 'planning' && (
            <div className="space-y-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Strategy *</Label>
                  <Select
                    value={formData.strategyId}
                    onValueChange={(value) => handleInputChange('strategyId', value)}
                    disabled={isLoadingStrategies}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder={isLoadingStrategies ? 'Loading...' : 'Select strategy'} />
                    </SelectTrigger>
                    <SelectContent>
                      {strategies.map((strategy) => (
                        <SelectItem key={strategy.id} value={strategy.id}>
                          {strategy.name}
                        </SelectItem>
                      ))}
                      {strategies.length === 0 && !isLoadingStrategies && (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          No strategies found. Create one first!
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Instrument *</Label>
                  <Select
                    value={formData.instrumentId}
                    onValueChange={(value) => handleInputChange('instrumentId', value)}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select instrument" />
                    </SelectTrigger>
                    <SelectContent>
                      {instruments.map((instrument) => (
                        <SelectItem key={instrument.id} value={instrument.id}>
                          {instrument.symbol} ({instrument.exchange})
                        </SelectItem>
                      ))}
                      {instruments.length === 0 && (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          No instruments found. Seed them first!
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Direction *</Label>
                  <Select
                    value={formData.direction}
                    onValueChange={(value) => handleInputChange('direction', value)}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Long">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-green-500" />
                          Long
                        </div>
                      </SelectItem>
                      <SelectItem value="Short">
                        <div className="flex items-center gap-2">
                          <TrendingDown className="h-4 w-4 text-red-500" />
                          Short
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Market Bias</Label>
                  <Select
                    value={formData.bias}
                    onValueChange={(value) => handleInputChange('bias', value)}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue placeholder="Select bias" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Bullish">Bullish</SelectItem>
                      <SelectItem value="Bearish">Bearish</SelectItem>
                      <SelectItem value="Neutral">Neutral</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Trade Thesis *</Label>
                <Textarea
                  placeholder="Describe your trade thesis and reasoning..."
                  value={formData.thesis}
                  onChange={(e) => handleInputChange('thesis', e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Market Context</Label>
                <Textarea
                  placeholder="Describe the current market conditions..."
                  value={formData.marketContext}
                  onChange={(e) => handleInputChange('marketContext', e.target.value)}
                  rows={3}
                  className="resize-none"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Planned R:R Ratio</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={formData.plannedRR}
                    onChange={(e) => handleInputChange('plannedRR', parseFloat(e.target.value))}
                    className="h-10"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Invalidation Point</Label>
                  <Input
                    placeholder="When will this trade be invalid?"
                    value={formData.invalidationConditions}
                    onChange={(e) => handleInputChange('invalidationConditions', e.target.value)}
                    className="h-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Emotional State Plan</Label>
                <Textarea
                  placeholder="How will you manage emotions during this trade?"
                  value={formData.emotionalStatePlan}
                  onChange={(e) => handleInputChange('emotionalStatePlan', e.target.value)}
                  rows={3}
                  className="resize-none"
                />
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Setups / Patterns</Label>
                <div className="flex flex-wrap gap-2 p-4 rounded-lg border bg-muted/30">
                  {setups.length > 0 ? (
                    setups.map((setup) => (
                      <Badge
                        key={setup.id}
                        variant={formData.selectedSetups.includes(setup.id) ? 'default' : 'outline'}
                        className="cursor-pointer px-3 py-1 text-sm"
                        onClick={() => toggleSetup(setup.id)}
                      >
                        {setup.name}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No setups available</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Entry Stage */}
          {currentStage === 'entry' && (
            <div className="space-y-6">
              <div className="grid gap-5 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Planned Entry Price *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.plannedEntryPrice || ''}
                    onChange={(e) => handleInputChange('plannedEntryPrice', parseFloat(e.target.value) || 0)}
                    className="h-10"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Order Type</Label>
                  <Select
                    value={formData.orderType}
                    onValueChange={(value) => handleInputChange('orderType', value)}
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Market">Market</SelectItem>
                      <SelectItem value="Limit">Limit</SelectItem>
                      <SelectItem value="Stop">Stop</SelectItem>
                      <SelectItem value="StopLimit">Stop Limit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Quantity *</Label>
                  <Input
                    type="number"
                    step="1"
                    placeholder="0"
                    value={formData.quantity || ''}
                    onChange={(e) => handleInputChange('quantity', parseInt(e.target.value) || 0)}
                    className="h-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Entry Notes</Label>
                <Textarea
                  placeholder="Any additional notes about the entry..."
                  value={formData.entryNotes}
                  onChange={(e) => handleInputChange('entryNotes', e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>
            </div>
          )}

          {/* Risk Stage */}
          {currentStage === 'risk' && (
            <div className="space-y-6">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Planned Risk Amount (R) *</Label>
                  <Input
                    type="number"
                    step="100"
                    placeholder="1000"
                    value={formData.plannedRisk || ''}
                    onChange={(e) => handleInputChange('plannedRisk', parseFloat(e.target.value) || 0)}
                    className="h-10"
                  />
                  <p className="text-xs text-muted-foreground">
                    Total dollar amount you're willing to risk
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">% of Account at Risk *</Label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="1.0"
                    value={formData.accountRiskPercent || ''}
                    onChange={(e) => handleInputChange('accountRiskPercent', parseFloat(e.target.value) || 0)}
                    className="h-10"
                  />
                  <p className="text-xs text-muted-foreground">
                    Percentage of your total account capital
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Initial Stop Loss Price *</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.initialStopLoss || ''}
                  onChange={(e) => handleInputChange('initialStopLoss', parseFloat(e.target.value) || 0)}
                  className="h-10"
                />
              </div>

              <Card className="p-5 bg-muted/50 border-muted-foreground/20">
                <div className="flex items-center gap-2 mb-4">
                  <Target className="h-5 w-5 text-primary" />
                  <h4 className="text-base font-semibold">Risk Summary</h4>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">Risk Amount</span>
                    <span className="text-base font-semibold">${formData.plannedRisk.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-border/50">
                    <span className="text-sm text-muted-foreground">Potential Reward</span>
                    <span className="text-base font-semibold text-green-600">
                      +${(formData.plannedRisk * formData.plannedRR).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-muted-foreground">R:R Ratio</span>
                    <span className="text-base font-semibold">1:{formData.plannedRR}</span>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* Review Stage */}
          {currentStage === 'review' && (
            <div className="space-y-6">
              <Card className="p-6 bg-muted/50 border-muted-foreground/20">
                <div className="flex items-center gap-3 mb-6">
                  <CheckCircle className="h-6 w-6 text-green-500" />
                  <h3 className="text-lg font-semibold">Trade Review</h3>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 mb-6">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Strategy</p>
                    <p className="text-sm font-semibold">
                      {strategies.find((s) => s.id === formData.strategyId)?.name || '-'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Instrument</p>
                    <p className="text-sm font-semibold">
                      {instruments.find((i) => i.id === formData.instrumentId)?.symbol || '-'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Direction</p>
                    <div className="flex items-center gap-2">
                      {formData.direction === 'Long' ? (
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-500" />
                      )}
                      <span className="text-sm font-semibold">{formData.direction}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Entry Price</p>
                    <p className="text-sm font-semibold">${formData.plannedEntryPrice.toFixed(2)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Quantity</p>
                    <p className="text-sm font-semibold">{formData.quantity}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Stop Loss</p>
                    <p className="text-sm font-semibold">${formData.initialStopLoss.toFixed(2)}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Risk Amount</p>
                    <p className="text-sm font-semibold text-red-500">${formData.plannedRisk.toLocaleString()}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Potential Reward</p>
                    <p className="text-sm font-semibold text-green-600">
                      +${(formData.plannedRisk * formData.plannedRR).toLocaleString()}
                    </p>
                  </div>
                </div>

                {formData.selectedSetups.length > 0 && (
                  <>
                    <Separator className="my-4" />
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Setups</p>
                      <div className="flex flex-wrap gap-2">
                        {formData.selectedSetups.map((setupId) => (
                          <Badge key={setupId} variant="default" className="text-sm px-3 py-1">
                            {setups.find((s) => s.id === setupId)?.name || setupId}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {formData.thesis && (
                  <>
                    <Separator className="my-4" />
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">Trade Thesis</p>
                      <p className="text-sm leading-relaxed">{formData.thesis}</p>
                    </div>
                  </>
                )}
              </Card>

              <Card className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
                <div className="flex gap-3">
                  <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-200 mb-1">
                      Before submitting
                    </p>
                    <p className="text-sm text-yellow-700 dark:text-yellow-300">
                      Double-check all trade details before submitting. Make sure your risk parameters are appropriate.
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Footer with Navigation Buttons */}
      <div className="flex items-center justify-between px-6 py-4 border-t bg-muted/30 shrink-0">
        <Button
          variant="outline"
          onClick={handleBack}
          disabled={currentStage === 'planning'}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <div className="flex gap-3">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>

          {currentStage === 'review' ? (
            <Button onClick={handleSubmit} disabled={!isFormValid() || isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Submit Trade
                </>
              )}
            </Button>
          ) : (
            <Button onClick={handleNext} disabled={!isFormValid()}>
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
