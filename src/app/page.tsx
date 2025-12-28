'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, Shield, BarChart3, Clock } from 'lucide-react'

export default function LandingPage() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // Check if user has a valid auth token
    const checkAuth = () => {
      const token = localStorage.getItem('auth_token')
      const cookieToken = document.cookie
        .split('; ')
        .find((row) => row.startsWith('auth_token='))
        ?.split('=')[1]

      if (token || cookieToken) {
        setIsAuthenticated(true)
      }
    }
    checkAuth()
  }, [])

  const handleGetStarted = () => {
    if (isAuthenticated) {
      router.push('/dashboard')
    } else {
      // Reload the page - the dashboard will show the auth form if not authenticated
      router.push('/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted">
      <header className="border-b bg-background/80 backdrop-blur">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <TrendingUp className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight">Trading Journal</p>
              <p className="text-xs text-muted-foreground leading-tight">
                Built for serious traders
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard')}>
              {isAuthenticated ? 'Dashboard' : 'Sign In'}
            </Button>
            {!isAuthenticated && (
              <Button size="sm" onClick={() => router.push('/dashboard')}>
                Sign Up
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 md:py-20">
        <section className="grid gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-center">
          <div className="space-y-6">
            <Badge className="rounded-full px-3 py-1 text-xs font-medium">
              Reduce mistakes • Improve consistency • Track performance
            </Badge>
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
              Turn every trade into a lesson.
              <span className="block text-primary">Build a professional trading journal.</span>
            </h1>
            <p className="max-w-xl text-muted-foreground text-sm md:text-base">
              Capture your trades, analyze performance, and refine your edge with a journal
              designed specifically for active traders. Stop guessing. Start measuring.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg" className="px-6" onClick={handleGetStarted}>
                {isAuthenticated ? 'Go to Dashboard' : 'Get Started Free'}
              </Button>
              <span className="text-xs md:text-sm text-muted-foreground">
                No credit card required • Works with any market or timeframe
              </span>
            </div>
            <div className="grid gap-3 text-xs md:text-sm text-muted-foreground md:grid-cols-3">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <span>Risk-focused journaling</span>
              </div>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" />
                <span>Advanced performance metrics</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                <span>Designed for daily review</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-primary/10 blur-3xl" />
            <Card className="relative border-primary/20 shadow-lg">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Account Balance</p>
                    <p className="text-xl font-semibold">$52,430.25</p>
                    <p className="flex items-center gap-1 text-xs text-green-500">
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-green-500" />
                      +$4,320.50 this month
                    </p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Live Equity Curve
                  </Badge>
                </div>
                <div className="grid gap-3 text-xs md:text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Win Rate</span>
                    <span className="font-medium">57.3%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Expectancy</span>
                    <span className="font-medium text-green-500">+1.42R</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Best Strategy</span>
                    <span className="font-medium">London Breakout</span>
                  </div>
                </div>
                <div className="rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground space-y-1">
                  <p className="font-medium text-foreground">"My execution improved 3x."</p>
                  <p>
                    Reviewing my trades with a structured journal made my mistakes obvious.
                    Now I know exactly what to work on each week.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mt-16 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border bg-card p-4 space-y-2">
            <p className="text-sm font-semibold">Plan every trade</p>
            <p className="text-xs text-muted-foreground">
              Capture thesis, risk, and context before you click the button. Build discipline
              around your process.
            </p>
          </div>
          <div className="rounded-xl border bg-card p-4 space-y-2">
            <p className="text-sm font-semibold">Review like a pro</p>
            <p className="text-xs text-muted-foreground">
              Daily and weekly review workflows help you spot patterns, mistakes, and edge
              erosion early.
            </p>
          </div>
          <div className="rounded-xl border bg-card p-4 space-y-2">
            <p className="text-sm font-semibold">Trade your edge</p>
            <p className="text-xs text-muted-foreground">
              Understand which setups, markets, and conditions actually make you money over
              time.
            </p>
          </div>
        </section>
      </main>
    </div>
  )
}
