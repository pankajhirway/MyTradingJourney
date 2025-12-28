'use client'

import { api } from '@/lib/api'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  TrendingUp,
  TrendingDown,
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
} from 'lucide-react'

interface Trade {
  id: string
  instrument: { symbol: string }
  strategy?: { name: string }
  direction: string
  state: string
  realizedRMultiple: number | null
  plannedRMultiple: number | null
  plannedRisk: number | null
  openedAt: string
  closedAt: string | null
  marketSession: string | null
  setups?: Array<{ setup: { name: string } }>
}

type SortField = 'openedAt' | 'realizedRMultiple' | 'plannedRisk' | 'instrument'
type SortOrder = 'asc' | 'desc'

export function TradeList() {
  const [trades, setTrades] = useState<Trade[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterState, setFilterState] = useState<string>('all')
  const [filterDirection, setFilterDirection] = useState<string>('all')
  const [sortField, setSortField] = useState<SortField>('openedAt')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')
  const [page, setPage] = useState(1)
  const itemsPerPage = 10

  useEffect(() => {
    fetchTrades()
  }, [])

  const fetchTrades = async () => {
    try {
      setLoading(true)
      const data = await api.getTrades(100, 0)
        setTrades(data.trades || [])
    } catch (error) {
      console.error('Error fetching trades:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredTrades = trades
    .filter((trade) => {
      const matchesSearch =
        search === '' ||
        trade.instrument.symbol.toLowerCase().includes(search.toLowerCase()) ||
        trade.strategy?.name.toLowerCase().includes(search.toLowerCase())

      const matchesState =
        filterState === 'all' || trade.state === filterState

      const matchesDirection =
        filterDirection === 'all' || trade.direction === filterDirection

      return matchesSearch && matchesState && matchesDirection
    })
    .sort((a, b) => {
      let comparison = 0

      switch (sortField) {
        case 'openedAt':
          comparison = new Date(a.openedAt).getTime() - new Date(b.openedAt).getTime()
          break
        case 'realizedRMultiple':
          const aRMultiple = a.realizedRMultiple ?? 0
          const bRMultiple = b.realizedRMultiple ?? 0
          comparison = aRMultiple - bRMultiple
          break
        case 'plannedRisk':
          const aRisk = a.plannedRisk ?? 0
          const bRisk = b.plannedRisk ?? 0
          comparison = aRisk - bRisk
          break
        case 'instrument':
          comparison = a.instrument.symbol.localeCompare(b.instrument.symbol)
          break
      }

      return sortOrder === 'asc' ? comparison : -comparison
    })

  const paginatedTrades = filteredTrades.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  )

  const totalPages = Math.ceil(filteredTrades.length / itemsPerPage)

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortOrder('desc')
    }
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading trades...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filter Trades
          </CardTitle>
          <CardDescription>Search and filter your trading history</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by symbol or strategy..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <Select value={filterState} onValueChange={setFilterState}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Open">Open</SelectItem>
                <SelectItem value="Closed">Closed</SelectItem>
                <SelectItem value="PartiallyClosed">Partially Closed</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterDirection} onValueChange={setFilterDirection}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by direction" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Directions</SelectItem>
                <SelectItem value="Long">Long</SelectItem>
                <SelectItem value="Short">Short</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Button
                variant={sortField === 'openedAt' ? 'default' : 'outline'}
                size="sm"
                className="flex-1"
                onClick={() => handleSort('openedAt')}
              >
                <ArrowUpDown className="h-4 w-4 mr-2" />
                Date
              </Button>
              <Button
                variant={sortField === 'realizedRMultiple' ? 'default' : 'outline'}
                size="sm"
                className="flex-1"
                onClick={() => handleSort('realizedRMultiple')}
              >
                <ArrowUpDown className="h-4 w-4 mr-2" />
                P&L
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trade Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Trade History</CardTitle>
            <CardDescription>
              Showing {filteredTrades.length} trade(s)
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[600px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Symbol</TableHead>
                  <TableHead>Direction</TableHead>
                  <TableHead>Strategy</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Entry Date</TableHead>
                  <TableHead>R-Multiple</TableHead>
                  <TableHead>Setups</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedTrades.length > 0 ? (
                  paginatedTrades.map((trade) => (
                    <TableRow key={trade.id}>
                      <TableCell className="font-medium">
                        {trade.instrument.symbol}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {trade.direction === 'Long' ? (
                            <TrendingUp className={`h-4 w-4 ${getDirectionColor(trade.direction)}`} />
                          ) : (
                            <TrendingDown className={`h-4 w-4 ${getDirectionColor(trade.direction)}`} />
                          )}
                          <span className={getDirectionColor(trade.direction)}>
                            {trade.direction}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {trade.strategy?.name || '-'}
                      </TableCell>
                      <TableCell>{getStateBadge(trade.state)}</TableCell>
                      <TableCell className="text-sm">
                        {formatDate(trade.openedAt)}
                      </TableCell>
                      <TableCell>
                        {trade.realizedRMultiple !== null ? (
                          <span className={`font-semibold ${getRMultipleColor(trade.realizedRMultiple)}`}>
                            {trade.realizedRMultiple >= 0 ? '+' : ''}
                            {trade.realizedRMultiple.toFixed(2)}R
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {trade.setups && trade.setups.length > 0 ? (
                          <div className="flex gap-1 flex-wrap">
                            {trade.setups.map((ts, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {ts.setup.name}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <div className="text-center text-muted-foreground">
                        <Filter className="mx-auto h-12 w-12 mb-4 opacity-50" />
                        <p className="font-medium mb-2">No trades found</p>
                        <p className="text-sm">
                          Try adjusting your filters or add a new trade
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </ScrollArea>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Showing {(page - 1) * itemsPerPage + 1} to{' '}
                {Math.min(page * itemsPerPage, filteredTrades.length)} of{' '}
                {filteredTrades.length} trades
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
