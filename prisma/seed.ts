import { db } from '@/lib/db'

async function main() {
  console.log('🌱 Starting database seed...')

  // Create sample user
  const user = await db.user.upsert({
    where: { email: 'trader@example.com' },
    update: {},
    create: {
      email: 'trader@example.com',
      name: 'Professional Trader',
      passwordHash: 'hashed_password_here',
      experienceLevel: 'advanced',
      baseCurrency: 'USD',
      timezone: 'America/New_York',
      riskPreference: 'moderate',
    },
  })
  console.log('✅ Created user:', user.email)

  // Create trading account
  const account = await db.account.create({
    data: {
      userId: user.id,
      name: 'Primary Trading Account',
      broker: 'Interactive Brokers',
      accountType: 'Margin',
      baseCurrency: 'USD',
      startingCapital: 100000,
      currentCapital: 105000,
    },
  })
  console.log('✅ Created account:', account.name)

  // Create instruments
  const aapl = await db.instrument.create({
    data: {
      symbol: 'AAPL',
      exchange: 'NASDAQ',
      instrumentType: 'Equity',
      tickSize: 0.01,
      lotSize: 1,
      currency: 'USD',
    },
  })

  const spy = await db.instrument.create({
    data: {
      symbol: 'SPY',
      exchange: 'NYSE',
      instrumentType: 'Equity',
      tickSize: 0.01,
      lotSize: 1,
      currency: 'USD',
    },
  })

  const es = await db.instrument.create({
    data: {
      symbol: 'ES',
      exchange: 'CME',
      instrumentType: 'Future',
      tickSize: 0.25,
      lotSize: 1,
      currency: 'USD',
      contractMultiplier: 50,
    },
  })

  console.log('✅ Created instruments:', aapl.symbol, spy.symbol, es.symbol)

  // Create strategies
  const momentumStrategy = await db.strategy.create({
    data: {
      userId: user.id,
      name: 'Momentum Breakout',
      market: 'Equities',
      timeframe: 'Daily',
      entryRules: 'Price breaks above 20-day high with volume confirmation',
      exitRules: 'Exit when price drops below 10-day EMA or after 2R profit',
      riskModel: 'Risk 1% per trade',
      validMarketConditions: 'Bullish trend with volume',
      isActive: true,
    },
  })

  const meanReversionStrategy = await db.strategy.create({
    data: {
      userId: user.id,
      name: 'Mean Reversion',
      market: 'Equities',
      timeframe: '4H',
      entryRules: 'RSI oversold (<30) with support level',
      exitRules: 'Exit at resistance or after mean reversion',
      riskModel: 'Risk 1.5% per trade',
      validMarketConditions: 'Range-bound market',
      isActive: true,
    },
  })

  console.log('✅ Created strategies:', momentumStrategy.name, meanReversionStrategy.name)

  // Create setups
  const breakoutSetup = await db.setup.create({
    data: {
      name: 'Breakout',
      description: 'Price breaks through key resistance level with volume',
    },
  })

  const pullbackSetup = await db.setup.create({
    data: {
      name: 'Pullback',
      description: 'Price pulls back to key support in an uptrend',
    },
  })

  const vcpSetup = await db.setup.create({
    data: {
      name: 'VCP',
      description: 'Volatility Contraction Pattern',
    },
  })

  console.log('✅ Created setups:', breakoutSetup.name, pullbackSetup.name, vcpSetup.name)

  // Create sample trades
  const now = new Date()

  // Trade 1: Winning trade (AAPL Long)
  const trade1 = await db.trade.create({
    data: {
      accountId: account.id,
      userId: user.id,
      strategyId: momentumStrategy.id,
      instrumentId: aapl.id,
      state: 'Closed',
      direction: 'Long',
      marketSession: 'Regular',
      thesis: 'Strong earnings beat with analyst upgrades',
      marketContext: 'Bullish market, tech sector leading',
      bias: 'Bullish',
      plannedRR: 2.5,
      plannedRisk: 1000,
      accountRiskPercent: 1,
      initialStopLoss: 175,
      plannedRMultiple: 2.5,
      realizedRMultiple: 2.3,
      ruleAdherenceScore: 9,
      executionQualityScore: 8,
      emotionalDiscipline: 9,
      whatWentRight: 'Followed entry rules perfectly, waited for confirmation',
      whatWentWrong: 'Exited slightly early, could have gotten more profit',
      improvementActions: 'Consider trailing stop more aggressively',
      plannedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      openedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      closedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      entries: {
        create: {
          plannedEntryPrice: 180,
          actualEntryPrice: 180.5,
          orderType: 'Limit',
          quantity: 100,
          entryTimestamp: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
          entryNotes: 'Clean break of $180 resistance',
        },
      },
      exits: {
        create: {
          exitPrice: 183.5,
          quantity: 100,
          exitReason: 'Target',
          timestamp: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
          notes: 'Hit 2R target as planned',
        },
      },
      setups: {
        create: [
          { setupId: breakoutSetup.id },
          { setupId: pullbackSetup.id },
        ],
      },
      notes: {
        create: {
          title: 'Pre-trade analysis',
          content: 'Market structure looks strong with clear levels',
          noteType: 'PreTrade',
        },
      },
    },
  })
  console.log('✅ Created winning trade (AAPL):', trade1.id)

  // Trade 2: Losing trade (SPY Short)
  const trade2 = await db.trade.create({
    data: {
      accountId: account.id,
      userId: user.id,
      strategyId: meanReversionStrategy.id,
      instrumentId: spy.id,
      state: 'Closed',
      direction: 'Short',
      marketSession: 'Regular',
      thesis: 'Market overextended, expecting pullback',
      marketContext: 'Overbought conditions',
      bias: 'Bearish',
      plannedRR: 2.0,
      plannedRisk: 1000,
      accountRiskPercent: 1,
      initialStopLoss: 450,
      plannedRMultiple: 2.0,
      realizedRMultiple: -1.0,
      ruleAdherenceScore: 7,
      executionQualityScore: 6,
      emotionalDiscipline: 5,
      whatWentRight: 'Entry timing was good',
      whatWentWrong: 'Held too long as market continued up',
      improvementActions: 'Be quicker to admit wrong, respect stop loss',
      plannedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      openedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      closedAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000),
      entries: {
        create: {
          plannedEntryPrice: 445,
          actualEntryPrice: 445.2,
          orderType: 'Limit',
          quantity: 25,
          entryTimestamp: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
          entryNotes: 'Shorting at resistance',
        },
      },
      exits: {
        create: {
          exitPrice: 450,
          quantity: 25,
          exitReason: 'StopLoss',
          timestamp: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000),
          notes: 'Stopped out at max loss',
        },
      },
      setups: {
        create: [
          { setupId: pullbackSetup.id },
        ],
      },
    },
  })
  console.log('✅ Created losing trade (SPY):', trade2.id)

  // Trade 3: Open trade (ES Future)
  const trade3 = await db.trade.create({
    data: {
      accountId: account.id,
      userId: user.id,
      strategyId: momentumStrategy.id,
      instrumentId: es.id,
      state: 'Open',
      direction: 'Long',
      marketSession: 'Regular',
      thesis: 'Strong momentum in ES with clear trend',
      marketContext: 'Strong uptrend, positive correlation with SPY',
      bias: 'Bullish',
      plannedRR: 3.0,
      plannedRisk: 1500,
      accountRiskPercent: 1.5,
      initialStopLoss: 4450,
      plannedRMultiple: 3.0,
      plannedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      openedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      entries: {
        create: {
          plannedEntryPrice: 4500,
          actualEntryPrice: 4500.5,
          orderType: 'Limit',
          quantity: 2,
          entryTimestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
          entryNotes: 'Breakout above consolidation',
        },
      },
      exits: {}, // No exits yet for open trade
      setups: {
        create: [
          { setupId: breakoutSetup.id },
          { setupId: vcpSetup.id },
        ],
      },
    },
  })
  console.log('✅ Created open trade (ES):', trade3.id)

  // Trade 4: Partial exit trade (AAPL)
  const trade4 = await db.trade.create({
    data: {
      accountId: account.id,
      userId: user.id,
      strategyId: momentumStrategy.id,
      instrumentId: aapl.id,
      state: 'PartiallyClosed',
      direction: 'Long',
      marketSession: 'Regular',
      thesis: 'Momentum continuation after consolidation',
      marketContext: 'Trending market',
      bias: 'Bullish',
      plannedRR: 3.0,
      plannedRisk: 800,
      accountRiskPercent: 0.8,
      initialStopLoss: 178,
      plannedRMultiple: 3.0,
      realizedRMultiple: 1.5, // Partial profit taken
      ruleAdherenceScore: 10,
      executionQualityScore: 9,
      emotionalDiscipline: 8,
      plannedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      openedAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      entries: {
        create: {
          plannedEntryPrice: 182,
          actualEntryPrice: 182,
          orderType: 'Limit',
          quantity: 80,
          entryTimestamp: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
          entryNotes: 'Break of $182 with volume',
        },
      },
      exits: {
        create: [
          {
            exitPrice: 185,
            quantity: 40,
            exitReason: 'Target',
            timestamp: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
            notes: 'Partial exit at 1.5R',
          },
        ],
      },
      setups: {
        create: [
          { setupId: breakoutSetup.id },
        ],
      },
    },
  })
  console.log('✅ Created partial exit trade (AAPL):', trade4.id)

  console.log('\n🎉 Database seed completed successfully!')
  console.log('\nSample data created:')
  console.log('- 1 User')
  console.log('- 1 Account')
  console.log('- 3 Instruments')
  console.log('- 2 Strategies')
  console.log('- 3 Setups')
  console.log('- 4 Trades (1 winning, 1 losing, 1 open, 1 partial exit)')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
