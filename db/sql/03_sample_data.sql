-- =====================================================
-- Sample Data Insert Script
-- =====================================================
-- This script inserts sample data for testing
-- =====================================================

-- =====================================================
-- USERS
-- =====================================================
INSERT INTO users (email, name, password_hash, experience_level, base_currency, timezone, brokers, risk_preference)
VALUES
    ('trader@example.com', 'Professional Trader', '$2a$10$rOzJzvJZV9wK3QZ8vJdO4l0eYQv4ZJ5Z2pK4m9G9lN5j7v3mK6mK2lN5j8v3mK', 'advanced', 'USD', 'America/New_York', '["Interactive Brokers", "TD Ameritrade"]', 'moderate'),
    ('swingtrader@example.com', 'Swing Trader', '$2a$10$rOzJzvJZV9wK3QZ8vJdO4l0eYQv4ZJ5Z2pK4m9G9lN5j7v3mK6mK2lN5j8v3mK', 'intermediate', 'USD', 'America/Chicago', '["E*TRADE"]', 'moderate'),
    ('daytrader@example.com', 'Day Trader', '$2a$10$rOzJzvJZV9wK3QZ8vJdO4l0eYQv4ZJ5Z2pK4m9G9lN5j7v3mK6mK2lN5j8v3mK', 'advanced', 'USD', 'America/New_York', '["Interactive Brokers"]', 'aggressive')
ON CONFLICT (email) DO NOTHING;

-- =====================================================
-- USER PREFERENCES
-- =====================================================
INSERT INTO user_preferences (user_id, theme, language, notifications_enabled, trade_alerts_enabled)
SELECT id, 'dark', 'en', true, true FROM users
ON CONFLICT (user_id) DO NOTHING;

-- =====================================================
-- ACCOUNTS
-- =====================================================
INSERT INTO accounts (user_id, name, broker, account_type, base_currency, starting_capital, current_capital)
SELECT
    id,
    'Primary Trading Account',
    'Interactive Brokers',
    'Margin',
    'USD',
    100000.00,
    105000.00
FROM users
WHERE email = 'trader@example.com'
ON CONFLICT DO NOTHING;

INSERT INTO accounts (user_id, name, broker, account_type, base_currency, starting_capital, current_capital)
SELECT
    id,
    'Swing Account',
    'E*TRADE',
    'Margin',
    'USD',
    50000.00,
    52000.00
FROM users
WHERE email = 'swingtrader@example.com'
ON CONFLICT DO NOTHING;

INSERT INTO accounts (user_id, name, broker, account_type, base_currency, starting_capital, current_capital)
SELECT
    id,
    'Day Trading Account',
    'Interactive Brokers',
    'Cash',
    'USD',
    25000.00,
    24800.00
FROM users
WHERE email = 'daytrader@example.com'
ON CONFLICT DO NOTHING;

-- =====================================================
-- INSTRUMENTS
-- =====================================================
INSERT INTO instruments (symbol, exchange, instrument_type, tick_size, lot_size, currency, contract_multiplier)
VALUES
    ('AAPL', 'NASDAQ', 'Equity', 0.01, 1.0, 'USD', NULL),
    ('SPY', 'NYSE', 'Equity', 0.01, 1.0, 'USD', NULL),
    ('QQQ', 'NASDAQ', 'Equity', 0.01, 1.0, 'USD', NULL),
    ('IWM', 'NYSE', 'Equity', 0.01, 1.0, 'USD', NULL),
    ('ES', 'CME', 'Future', 0.25, 1.0, 'USD', 50.0),
    ('NQ', 'CME', 'Future', 0.25, 1.0, 'USD', 20.0),
    ('CL', 'NYMEX', 'Future', 0.01, 1.0, 'USD', 1000.0),
    ('GC', 'COMEX', 'Future', 0.10, 1.0, 'USD', 100.0),
    ('EUR/USD', 'FOREX', 'Forex', 0.0001, 100000.0, 'USD', NULL),
    ('GBP/USD', 'FOREX', 'Forex', 0.0001, 100000.0, 'USD', NULL),
    ('BTC/USD', 'BINANCE', 'Crypto', 0.01, 1.0, 'USD', NULL),
    ('ETH/USD', 'COINBASE', 'Crypto', 0.01, 1.0, 'USD', NULL),
    ('AAPL 210120C', 'CBOE', 'Option', 0.01, 1.0, 'USD', 100.0),
    ('SPY 210120P', 'CBOE', 'Option', 0.01, 1.0, 'USD', 100.0)
ON CONFLICT (symbol) DO NOTHING;

-- =====================================================
-- STRATEGIES
-- =====================================================
INSERT INTO strategies (user_id, name, market, timeframe, entry_rules, exit_rules, risk_model, valid_market_conditions, rule_checklist, is_active)
SELECT
    id,
    'Momentum Breakout',
    'Equities',
    'Daily',
    'Price breaks above 20-day high with volume confirmation. Volume must be 50% above average.',
    'Exit when price drops below 10-day EMA, hits 2R profit target, or after 5 trading days.',
    'Risk 1% per trade, position size based on distance to stop loss.',
    'Bullish trend with volume expansion, no major earnings within 2 weeks.',
    'Market in uptrend (50MA > 200MA), Volume confirmation, Clean breakout above resistance',
    true
FROM users
WHERE email = 'trader@example.com'
ON CONFLICT DO NOTHING;

INSERT INTO strategies (user_id, name, market, timeframe, entry_rules, exit_rules, risk_model, valid_market_conditions, rule_checklist, is_active)
SELECT
    id,
    'Mean Reversion',
    'Equities',
    '4H',
    'RSI oversold (<30) at key support level with bullish divergence.',
    'Exit at resistance level, after mean reversion to VWAP, or 2R profit.',
    'Risk 1.5% per trade, smaller size for mean reversion plays.',
    'Range-bound market, clear support/resistance levels.',
    'Support level confirmed, RSI < 30, Bullish divergence on momentum',
    true
FROM users
WHERE email = 'trader@example.com'
ON CONFLICT DO NOTHING;

INSERT INTO strategies (user_id, name, market, timeframe, entry_rules, exit_rules, risk_model, valid_market_conditions, rule_checklist, is_active)
SELECT
    id,
    'Gap and Go',
    'Equities',
    '5m',
    'Gap up with no fill, volume confirmation in first 15 mins.',
    'Exit if gap fills, at first resistance level, or after 1R profit.',
    'Risk 0.5% per trade, tight stops for scalping.',
    'Strong gap up (3%+), high volume in pre-market.',
    'Gap > 3%, Volume spike, Hold above VWAP',
    true
FROM users
WHERE email = 'daytrader@example.com'
ON CONFLICT DO NOTHING;

-- =====================================================
-- SETUPS
-- =====================================================
INSERT INTO setups (name, description)
VALUES
    ('Breakout', 'Price breaks through key resistance level with volume'),
    ('Pullback', 'Price pulls back to key support in an established trend'),
    ('VCP', 'Volatility Contraction Pattern - tight consolidation before breakout'),
    ('Flag', 'Consolidation pattern after strong move, continuation pattern'),
    ('Pennant', 'Short-lived consolidation with converging trend lines'),
    ('Cup and Handle', 'U-shaped consolidation with handle before breakout'),
    ('Double Bottom', 'W-shaped pattern with neckline breakout'),
    ('Head and Shoulders', 'Reversal pattern with neckline breakdown'),
    ('RSI Divergence', 'Price makes new high/low but RSI does not confirm'),
    ('Volume Spike', 'Unusual volume activity indicating potential move'),
    ('Moving Average Cross', 'Fast MA crosses above/below slow MA'),
    ('Gap Fill', 'Price fills morning gap',
('Gap and Go', 'Strong gap with volume continuation'),
    ('Support Bounce', 'Price bounces off established support level'),
    ('Resistance Test', 'Price tests resistance level with potential breakout')
ON CONFLICT (name) DO NOTHING;

-- =====================================================
-- TRADES
-- =====================================================
-- Get IDs for insertion
WITH trader_user AS (
    SELECT id FROM users WHERE email = 'trader@example.com' LIMIT 1
),
primary_account AS (
    SELECT a.id FROM accounts a JOIN trader_user u ON a.user_id = u.id WHERE a.name = 'Primary Trading Account' LIMIT 1
),
aapl_instrument AS (
    SELECT id FROM instruments WHERE symbol = 'AAPL' LIMIT 1
),
spy_instrument AS (
    SELECT id FROM instruments WHERE symbol = 'SPY' LIMIT 1
),
es_instrument AS (
    SELECT id FROM instruments WHERE symbol = 'ES' LIMIT 1
),
momentum_strategy AS (
    SELECT s.id FROM strategies s JOIN trader_user u ON s.user_id = u.id WHERE s.name = 'Momentum Breakout' LIMIT 1
),
mean_reversion_strategy AS (
    SELECT s.id FROM strategies s JOIN trader_user u ON s.user_id = u.id WHERE s.name = 'Mean Reversion' LIMIT 1
),
breakout_setup AS (
    SELECT id FROM setups WHERE name = 'Breakout' LIMIT 1
),
pullback_setup AS (
    SELECT id FROM setups WHERE name = 'Pullback' LIMIT 1
),
vcp_setup AS (
    SELECT id FROM setups WHERE name = 'VCP' LIMIT 1
)

-- Insert sample trades
INSERT INTO trades (
    account_id, strategy_id, instrument_id, user_id,
    state, market_session, direction,
    thesis, market_context, bias, planned_rr,
    planned_risk, account_risk_percent, initial_stop_loss,
    planned_r_multiple, realized_r_multiple,
    rule_adherence_score, execution_quality_score, emotional_discipline,
    what_went_right, what_went_wrong, improvement_actions,
    planned_at, opened_at, closed_at
)
SELECT
    (SELECT id FROM primary_account),
    (SELECT id FROM momentum_strategy),
    (SELECT id FROM aapl_instrument),
    (SELECT id FROM trader_user),
    'Closed', 'Regular', 'Long',
    'Strong earnings beat with analyst upgrades',
    'Bullish market, tech sector leading',
    'Bullish', 2.5,
    1000.00, 1.00, 175.00,
    2.5, 2.3,
    9, 8, 9,
    'Followed entry rules perfectly, waited for confirmation',
    'Exited slightly early, could have gotten more profit',
    'Consider trailing stop more aggressively',
    CURRENT_TIMESTAMP - INTERVAL '7 days',
    CURRENT_TIMESTAMP - INTERVAL '7 days',
    CURRENT_TIMESTAMP - INTERVAL '5 days'
UNION ALL
SELECT
    (SELECT id FROM primary_account),
    (SELECT id FROM mean_reversion_strategy),
    (SELECT id FROM spy_instrument),
    (SELECT id FROM trader_user),
    'Closed', 'Regular', 'Short',
    'Market overextended, expecting pullback',
    'Overbought conditions',
    'Bearish', 2.0,
    1000.00, 1.00, 450.00,
    2.0, -1.0,
    7, 6, 5,
    'Entry timing was good',
    'Held too long as market continued up',
    'Be quicker to admit wrong, respect stop loss',
    CURRENT_TIMESTAMP - INTERVAL '5 days',
    CURRENT_TIMESTAMP - INTERVAL '5 days',
    CURRENT_TIMESTAMP - INTERVAL '4 days'
UNION ALL
SELECT
    (SELECT id FROM primary_account),
    (SELECT id FROM momentum_strategy),
    (SELECT id FROM es_instrument),
    (SELECT id FROM trader_user),
    'Open', 'Regular', 'Long',
    'Strong momentum in ES with clear trend',
    'Strong uptrend, positive correlation with SPY',
    'Bullish', 3.0,
    1500.00, 1.50, 4450.00,
    3.0, NULL,
    NULL, NULL, NULL,
    NULL, NULL, NULL,
    NULL, NULL, NULL,
    CURRENT_TIMESTAMP - INTERVAL '2 days',
    CURRENT_TIMESTAMP - INTERVAL '2 days',
    NULL;

-- =====================================================
-- TRADE ENTRIES
-- =====================================================
INSERT INTO trade_entries (trade_id, planned_entry_price, actual_entry_price, order_type, quantity, entry_timestamp, entry_notes)
SELECT
    t.id,
    180.00, 180.50, 'Limit', 100.00,
    t.opened_at, 'Clean break of $180 resistance'
FROM trades t
JOIN instruments i ON t.instrument_id = i.id
WHERE i.symbol = 'AAPL' AND t.state = 'Closed'
UNION ALL
SELECT
    t.id,
    445.00, 445.20, 'Limit', 25.00,
    t.opened_at, 'Shorting at resistance'
FROM trades t
JOIN instruments i ON t.instrument_id = i.id
WHERE i.symbol = 'SPY'
UNION ALL
SELECT
    t.id,
    4500.00, 4500.50, 'Limit', 2.00,
    t.opened_at, 'Breakout above consolidation'
FROM trades t
JOIN instruments i ON t.instrument_id = i.id
WHERE i.symbol = 'ES';

-- =====================================================
-- TRADE EXITS
-- =====================================================
INSERT INTO trade_exits (trade_id, exit_price, quantity, exit_reason, timestamp, notes)
SELECT
    t.id,
    183.50, 100.00, 'Target',
    t.closed_at, 'Hit 2R target as planned'
FROM trades t
JOIN instruments i ON t.instrument_id = i.id
WHERE i.symbol = 'AAPL' AND t.closed_at IS NOT NULL
UNION ALL
SELECT
    t.id,
    450.00, 25.00, 'StopLoss',
    t.closed_at, 'Stopped out at max loss'
FROM trades t
JOIN instruments i ON t.instrument_id = i.id
WHERE i.symbol = 'SPY' AND t.closed_at IS NOT NULL;

-- =====================================================
-- TRADE SETUPS
-- =====================================================
INSERT INTO trade_setups (trade_id, setup_id)
SELECT
    t.id, s.id
FROM trades t
JOIN instruments i ON t.instrument_id = i.id
CROSS JOIN setups s
WHERE s.name IN ('Breakout', 'Pullback', 'VCP')
AND (
    (i.symbol = 'AAPL' AND s.name IN ('Breakout', 'Pullback'))
    OR (i.symbol = 'SPY' AND s.name = 'Pullback')
    OR (i.symbol = 'ES' AND s.name IN ('Breakout', 'VCP'))
)
ON CONFLICT (trade_id, setup_id) DO NOTHING;

-- =====================================================
-- CAPITAL EVENTS
-- =====================================================
INSERT INTO capital_events (account_id, event_type, amount, description, event_date)
SELECT
    a.id, 'Deposit', 100000.00,
    'Initial deposit to fund account',
    a.created_at
FROM accounts a
WHERE a.name = 'Primary Trading Account'
UNION ALL
SELECT
    a.id, 'Withdrawal', 5000.00,
    'Monthly withdrawal for expenses',
    a.created_at + INTERVAL '30 days'
FROM accounts a
WHERE a.name = 'Primary Trading Account'
ON CONFLICT DO NOTHING;

-- =====================================================
-- NOTES
-- =====================================================
INSERT INTO notes (user_id, trade_id, title, content, note_type)
SELECT
    t.user_id, t.id,
    'Pre-trade analysis',
    'Market structure looks strong with clear levels. Volume is confirming the move.',
    'PreTrade'
FROM trades t
JOIN instruments i ON t.instrument_id = i.id
WHERE i.symbol = 'AAPL' AND t.state = 'Closed'
ON CONFLICT DO NOTHING;

INSERT INTO notes (user_id, trade_id, title, content, note_type)
SELECT
    t.user_id, t.id,
    'Post-trade review',
    'Good execution overall. Need to work on letting winners run longer.',
    'PostTrade'
FROM trades t
JOIN instruments i ON t.instrument_id = i.id
WHERE i.symbol = 'SPY' AND t.state = 'Closed'
ON CONFLICT DO NOTHING;

COMMENT ON THIS SCHEMA IS 'Sample data for testing the Trading Journal application';
