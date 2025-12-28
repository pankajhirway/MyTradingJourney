-- =====================================================
-- Trading Journal Database Schema
-- PostgreSQL Version
-- =====================================================
-- This script creates all tables for the Trading Journal application
-- =====================================================

-- Enable UUID extension for generating UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- USERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    password_hash VARCHAR(255) NOT NULL,
    experience_level VARCHAR(50),
    preferred_markets TEXT,
    base_currency VARCHAR(3) DEFAULT 'USD',
    timezone VARCHAR(100) DEFAULT 'UTC',
    brokers TEXT,
    risk_preference VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster email lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);

-- =====================================================
-- ACCOUNTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    broker VARCHAR(255),
    account_type VARCHAR(50) NOT NULL,
    base_currency VARCHAR(3) NOT NULL,
    starting_capital DECIMAL(15, 2) NOT NULL,
    current_capital DECIMAL(15, 2) NOT NULL,
    margin_rules TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_accounts_user_id ON accounts(user_id);
CREATE INDEX idx_accounts_created_at ON accounts(created_at);

-- =====================================================
-- CAPITAL_EVENTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS capital_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    description TEXT,
    event_date TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_capital_events_account_id ON capital_events(account_id);
CREATE INDEX idx_capital_events_event_date ON capital_events(event_date);
CREATE INDEX idx_capital_events_event_type ON capital_events(event_type);

-- =====================================================
-- INSTRUMENTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS instruments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    symbol VARCHAR(50) NOT NULL,
    exchange VARCHAR(100),
    instrument_type VARCHAR(50) NOT NULL,
    tick_size DECIMAL(10, 6) NOT NULL,
    lot_size DECIMAL(10, 6) DEFAULT 1.0,
    currency VARCHAR(3) NOT NULL,
    contract_multiplier DECIMAL(15, 2),
    trading_hours TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_instruments_symbol ON instruments(symbol);
CREATE INDEX idx_instruments_type ON instruments(instrument_type);
CREATE INDEX idx_instruments_exchange ON instruments(exchange);

-- =====================================================
-- STRATEGIES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS strategies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    market VARCHAR(50) NOT NULL,
    timeframe VARCHAR(50) NOT NULL,
    entry_rules TEXT NOT NULL,
    exit_rules TEXT NOT NULL,
    risk_model TEXT,
    valid_market_conditions TEXT,
    rule_checklist TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_strategies_user_id ON strategies(user_id);
CREATE INDEX idx_strategies_is_active ON strategies(is_active);
CREATE INDEX idx_strategies_market ON strategies(market);
CREATE INDEX idx_strategies_timeframe ON strategies(timeframe);

-- =====================================================
-- TRADES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS trades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    strategy_id UUID REFERENCES strategies(id) ON DELETE SET NULL,
    instrument_id UUID NOT NULL REFERENCES instruments(id),
    user_id UUID,

    -- Trade Identity & State
    state VARCHAR(50) NOT NULL,
    market_session VARCHAR(50),
    direction VARCHAR(10) NOT NULL,

    -- Pre-Trade Planning
    thesis TEXT,
    market_context TEXT,
    bias VARCHAR(50),
    planned_rr DECIMAL(10, 2),
    invalidation_conditions TEXT,
    emotional_state_plan TEXT,

    -- Risk Definition
    planned_risk DECIMAL(15, 2),
    account_risk_percent DECIMAL(10, 4),
    initial_stop_loss DECIMAL(15, 2),
    position_sizing_logic TEXT,

    -- Risk Metrics (Computed)
    planned_r_multiple DECIMAL(10, 2),
    realized_r_multiple DECIMAL(10, 2),
    mae DECIMAL(15, 2),
    mfe DECIMAL(15, 2),

    -- Trade Review
    outcome_vs_plan TEXT,
    rule_adherence_score INTEGER,
    execution_quality_score INTEGER,
    emotional_discipline INTEGER,
    what_went_right TEXT,
    what_went_wrong TEXT,
    improvement_actions TEXT,

    -- Timestamps
    planned_at TIMESTAMP WITH TIME ZONE,
    opened_at TIMESTAMP WITH TIME ZONE,
    closed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Check constraint for score ranges
    CONSTRAINT chk_rule_adherence_score CHECK (rule_adherence_score IS NULL OR (rule_adherence_score >= 1 AND rule_adherence_score <= 10)),
    CONSTRAINT chk_execution_quality_score CHECK (execution_quality_score IS NULL OR (execution_quality_score >= 1 AND execution_quality_score <= 10)),
    CONSTRAINT chk_emotional_discipline CHECK (emotional_discipline IS NULL OR (emotional_discipline >= 1 AND emotional_discipline <= 10))
);

CREATE INDEX idx_trades_account_id ON trades(account_id);
CREATE INDEX idx_trades_strategy_id ON trades(strategy_id);
CREATE INDEX idx_trades_instrument_id ON trades(instrument_id);
CREATE INDEX idx_trades_user_id ON trades(user_id);
CREATE INDEX idx_trades_state ON trades(state);
CREATE INDEX idx_trades_opened_at ON trades(opened_at DESC);
CREATE INDEX idx_trades_direction ON trades(direction);

-- =====================================================
-- TRADE_ENTRIES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS trade_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trade_id UUID NOT NULL REFERENCES trades(id) ON DELETE CASCADE,
    planned_entry_price DECIMAL(15, 4),
    actual_entry_price DECIMAL(15, 4) NOT NULL,
    order_type VARCHAR(50) NOT NULL,
    quantity DECIMAL(15, 6) NOT NULL,
    slippage DECIMAL(15, 4),
    entry_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    entry_notes TEXT
);

CREATE INDEX idx_trade_entries_trade_id ON trade_entries(trade_id);
CREATE INDEX idx_trade_entries_timestamp ON trade_entries(entry_timestamp);

-- =====================================================
-- TRADE_EXITS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS trade_exits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trade_id UUID NOT NULL REFERENCES trades(id) ON DELETE CASCADE,
    exit_price DECIMAL(15, 4) NOT NULL,
    quantity DECIMAL(15, 6) NOT NULL,
    exit_reason VARCHAR(50) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    notes TEXT
);

CREATE INDEX idx_trade_exits_trade_id ON trade_exits(trade_id);
CREATE INDEX idx_trade_exits_timestamp ON trade_exits(timestamp);
CREATE INDEX idx_trade_exits_reason ON trade_exits(exit_reason);

-- =====================================================
-- SETUPS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS setups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_setups_name ON setups(name);

-- =====================================================
-- TRADE_SETUPS TABLE (Many-to-Many)
-- =====================================================
CREATE TABLE IF NOT EXISTS trade_setups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trade_id UUID NOT NULL REFERENCES trades(id) ON DELETE CASCADE,
    setup_id UUID NOT NULL REFERENCES setups(id) ON DELETE CASCADE,
    UNIQUE(trade_id, setup_id)
);

CREATE INDEX idx_trade_setups_trade_id ON trade_setups(trade_id);
CREATE INDEX idx_trade_setups_setup_id ON trade_setups(setup_id);

-- =====================================================
-- NOTES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    trade_id UUID REFERENCES trades(id) ON DELETE CASCADE,
    review_id UUID REFERENCES reviews(id) ON DELETE CASCADE,
    title VARCHAR(500),
    content TEXT NOT NULL,
    note_type VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notes_user_id ON notes(user_id);
CREATE INDEX idx_notes_trade_id ON notes(trade_id);
CREATE INDEX idx_notes_review_id ON notes(review_id);
CREATE INDEX idx_notes_note_type ON notes(note_type);
CREATE INDEX idx_notes_created_at ON notes(created_at DESC);

-- =====================================================
-- ATTACHMENTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    trade_id UUID REFERENCES trades(id) ON DELETE CASCADE,
    note_id UUID REFERENCES notes(id) ON DELETE CASCADE,
    file_type VARCHAR(50) NOT NULL,
    file_name VARCHAR(500) NOT NULL,
    file_path TEXT NOT NULL,
    file_size BIGINT,
    phase VARCHAR(50),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_attachments_trade_id ON attachments(trade_id);
CREATE INDEX idx_attachments_note_id ON attachments(note_id);
CREATE INDEX idx_attachments_file_type ON attachments(file_type);
CREATE INDEX idx_attachments_phase ON attachments(phase);

-- =====================================================
-- REVIEWS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    review_type VARCHAR(50) NOT NULL,
    trade_id UUID REFERENCES trades(id) ON DELETE CASCADE,

    -- Auto-generated content
    key_statistics TEXT,
    best_trades TEXT,
    worst_trades TEXT,
    mistake_summary TEXT,
    process_plan TEXT,

    -- Manual content
    insights TEXT,
    decisions TEXT,
    emotional_state TEXT,

    -- Period
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_trade_id ON reviews(trade_id);
CREATE INDEX idx_reviews_review_type ON reviews(review_type);
CREATE INDEX idx_reviews_period_start ON reviews(period_start);
CREATE INDEX idx_reviews_period_end ON reviews(period_end);

-- =====================================================
-- METRICS_SNAPSHOTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS metrics_snapshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID REFERENCES accounts(id) ON DELETE CASCADE,
    snapshot_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,

    -- Performance Metrics
    win_rate DECIMAL(10, 4),
    expectancy DECIMAL(10, 4),
    profit_factor DECIMAL(15, 6),
    average_win DECIMAL(15, 4),
    average_loss DECIMAL(15, 4),
    max_drawdown DECIMAL(15, 4),
    drawdown_duration INTEGER,
    total_trades INTEGER,
    winning_trades INTEGER,
    losing_trades INTEGER,

    -- Risk Metrics
    average_r DECIMAL(10, 4),
    capital_utilization DECIMAL(10, 4),
    volatility_adjusted_return DECIMAL(15, 6),

    -- Behavioral Metrics
    rule_violation_frequency DECIMAL(10, 4),
    overtrading_score DECIMAL(10, 4),

    -- Segmentation filters (stored for reference)
    filters TEXT,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_metrics_snapshots_account_id ON metrics_snapshots(account_id);
CREATE INDEX idx_metrics_snapshots_snapshot_date ON metrics_snapshots(snapshot_date DESC);

-- =====================================================
-- TRIGGERS FOR UPDATED_AT
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers to tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_accounts_updated_at BEFORE UPDATE ON accounts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_instruments_updated_at BEFORE UPDATE ON instruments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_strategies_updated_at BEFORE UPDATE ON strategies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_trades_updated_at BEFORE UPDATE ON trades
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_setups_updated_at BEFORE UPDATE ON setups
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notes_updated_at BEFORE UPDATE ON notes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SAMPLE DATA (Optional)
-- =====================================================

-- Insert default user for testing (password: 'password123')
-- In production, this should be removed or secured
INSERT INTO users (email, name, password_hash, experience_level, base_currency, timezone, risk_preference)
VALUES (
    'trader@example.com',
    'Demo Trader',
    '$2a$10$rOzJzvJZV9wK3QZ8vJdO4l0eYQv4ZJ5Z2pK4m9G9lN5j7v3mK6mK2lN5j8v3mK',
    'advanced',
    'USD',
    'America/New_York',
    'moderate'
) ON CONFLICT (email) DO NOTHING;

COMMENT ON TABLE users IS 'Stores user account information and preferences';
COMMENT ON TABLE accounts IS 'Trading accounts with capital tracking';
COMMENT ON TABLE capital_events IS 'Deposits, withdrawals, and capital adjustments';
COMMENT ON TABLE instruments IS 'Market instruments (stocks, futures, forex, crypto, options)';
COMMENT ON TABLE strategies IS 'Trading strategies with entry/exit rules';
COMMENT ON TABLE trades IS 'Trade records with full lifecycle tracking';
COMMENT ON TABLE trade_entries IS 'Trade entry executions';
COMMENT ON TABLE trade_exits IS 'Trade exit executions (supports partial exits)';
COMMENT ON TABLE setups IS 'Pattern/setup tags for trade categorization';
COMMENT ON TABLE trade_setups IS 'Many-to-many relationship between trades and setups';
COMMENT ON TABLE notes IS 'Notes for trades and reviews';
COMMENT ON TABLE attachments IS 'Chart screenshots and document attachments';
COMMENT ON TABLE reviews IS 'Periodic and post-trade reviews';
COMMENT ON TABLE metrics_snapshots IS 'Performance metrics snapshots for analytics';
