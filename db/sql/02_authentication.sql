-- =====================================================
-- Authentication & User Management SQL
-- =====================================================
-- This script handles user authentication, sessions, and
-- security-related functionality
-- =====================================================

-- =====================================================
-- PASSWORD RESET TABLE (Future use)
-- =====================================================
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);
CREATE INDEX idx_password_reset_tokens_token ON password_reset_tokens(token);
CREATE INDEX idx_password_reset_tokens_expires_at ON password_reset_tokens(expires_at);

-- =====================================================
-- EMAIL VERIFICATION TOKENS (Future use)
-- =====================================================
CREATE TABLE IF NOT EXISTS email_verification_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    verified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_email_verification_tokens_user_id ON email_verification_tokens(user_id);
CREATE INDEX idx_email_verification_tokens_token ON email_verification_tokens(token);
CREATE INDEX idx_email_verification_tokens_expires_at ON email_verification_tokens(expires_at);

-- =====================================================
-- REFRESH TOKENS (For JWT refresh)
-- =====================================================
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP WITH TIME ZONE,
    ip_address VARCHAR(45),
    user_agent TEXT
);

CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);
CREATE INDEX idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);

-- =====================================================
-- USER SESSIONS (For session management)
-- =====================================================
CREATE TABLE IF NOT EXISTS user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    device_type VARCHAR(50),
    browser VARCHAR(100),
    os VARCHAR(100),
    location_country VARCHAR(100),
    location_city VARCHAR(100),
    last_activity_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_session_token ON user_sessions(session_token);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at);
CREATE INDEX idx_user_sessions_last_activity ON user_sessions(last_activity_at DESC);

-- =====================================================
-- AUDIT LOG (Track user actions)
-- =====================================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    details TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    success BOOLEAN DEFAULT true,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- =====================================================
-- USER PREFERENCES (Additional settings)
-- =====================================================
CREATE TABLE IF NOT EXISTS user_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    theme VARCHAR(20) DEFAULT 'light',
    language VARCHAR(10) DEFAULT 'en',
    currency VARCHAR(3) DEFAULT 'USD',
    date_format VARCHAR(20) DEFAULT 'MM/DD/YYYY',
    time_format VARCHAR(10) DEFAULT '12h',
    notifications_enabled BOOLEAN DEFAULT true,
    email_notifications BOOLEAN DEFAULT true,
    trade_alerts_enabled BOOLEAN DEFAULT true,
    daily_digest BOOLEAN DEFAULT false,
    weekly_review_reminder BOOLEAN DEFAULT true,
    timezone VARCHAR(100) DEFAULT 'UTC',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_preferences_user_id ON user_preferences(user_id);

-- =====================================================
-- UPDATE UPDATED_AT TRIGGER FOR USER_PREFERENCES
-- =====================================================
CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- UTILITY FUNCTIONS
-- =====================================================

-- Function to check if email exists
CREATE OR REPLACE FUNCTION email_exists(email_param VARCHAR(255))
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS(SELECT 1 FROM users WHERE email = email_param);
END;
$$ LANGUAGE plpgsql;

-- Function to get user by email
CREATE OR REPLACE FUNCTION get_user_by_email(email_param VARCHAR(255))
RETURNS TABLE (
    id UUID,
    email VARCHAR(255),
    name VARCHAR(255),
    password_hash VARCHAR(255)
) AS $$
BEGIN
    RETURN QUERY
    SELECT id, email, name, password_hash
    FROM users
    WHERE email = email_param
    LIMIT 1;
END;
$$ LANGUAGE plpgsql;

-- Function to create audit log
CREATE OR REPLACE FUNCTION create_audit_log(
    user_id_param UUID,
    action_param VARCHAR(100),
    entity_type_param VARCHAR(50),
    entity_id_param UUID,
    details_param TEXT,
    ip_param VARCHAR(45),
    user_agent_param TEXT,
    success_param BOOLEAN DEFAULT true,
    error_message_param TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    log_id UUID;
BEGIN
    INSERT INTO audit_logs (
        user_id, action, entity_type, entity_id,
        details, ip_address, user_agent, success, error_message
    )
    VALUES (
        user_id_param, action_param, entity_type_param, entity_id_param,
        details_param, ip_param, user_agent_param, success_param, error_message_param
    )
    RETURNING id INTO log_id;

    RETURN log_id;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- VIEWS FOR COMMON QUERIES
-- =====================================================

-- View for active user sessions
CREATE OR REPLACE VIEW active_sessions AS
SELECT
    s.id,
    s.user_id,
    u.email,
    u.name,
    s.ip_address,
    s.device_type,
    s.browser,
    s.location_country,
    s.location_city,
    s.last_activity_at,
    s.expires_at
FROM user_sessions s
JOIN users u ON s.user_id = u.id
WHERE s.expires_at > CURRENT_TIMESTAMP;

-- View for user with preferences
CREATE OR REPLACE VIEW users_with_preferences AS
SELECT
    u.id,
    u.email,
    u.name,
    u.experience_level,
    u.base_currency,
    u.timezone,
    u.risk_preference,
    u.created_at,
    p.theme,
    p.language,
    p.notifications_enabled,
    p.trade_alerts_enabled
FROM users u
LEFT JOIN user_preferences p ON u.id = p.user_id;

-- View for trading account summary
CREATE OR REPLACE VIEW account_summary AS
SELECT
    a.id,
    a.user_id,
    u.email as user_email,
    a.name as account_name,
    a.broker,
    a.account_type,
    a.base_currency,
    a.starting_capital,
    a.current_capital,
    (a.current_capital - a.starting_capital) as total_pnl,
    ((a.current_capital - a.starting_capital) / NULLIF(a.starting_capital, 0) * 100) as return_percentage,
    (SELECT COUNT(*) FROM trades t WHERE t.account_id = a.id) as total_trades,
    (SELECT COUNT(*) FROM trades t WHERE t.account_id = a.id AND t.state = 'Open') as open_trades,
    (SELECT COUNT(*) FROM trades t WHERE t.account_id = a.id AND t.state = 'Closed') as closed_trades,
    a.created_at
FROM accounts a
JOIN users u ON a.user_id = u.id;

COMMENT ON TABLE password_reset_tokens IS 'Tokens for password reset functionality';
COMMENT ON TABLE email_verification_tokens IS 'Tokens for email verification';
COMMENT ON TABLE refresh_tokens IS 'JWT refresh tokens for authentication';
COMMENT ON TABLE user_sessions IS 'Active user sessions with device/location info';
COMMENT ON TABLE audit_logs IS 'Audit trail for security and compliance';
COMMENT ON TABLE user_preferences IS 'User-specific application settings';
COMMENT ON VIEW active_sessions IS 'Currently active user sessions';
COMMENT ON VIEW users_with_preferences IS 'Users combined with their preferences';
COMMENT ON VIEW account_summary IS 'Trading accounts with performance summary';

-- =====================================================
-- CLEANUP JOBS (Optional)
-- =====================================================

-- Function to clean expired tokens
CREATE OR REPLACE FUNCTION cleanup_expired_tokens()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    -- Clean expired password reset tokens
    DELETE FROM password_reset_tokens
    WHERE expires_at < CURRENT_TIMESTAMP;

    -- Clean expired email verification tokens
    DELETE FROM email_verification_tokens
    WHERE expires_at < CURRENT_TIMESTAMP;

    -- Clean expired refresh tokens
    DELETE FROM refresh_tokens
    WHERE expires_at < CURRENT_TIMESTAMP OR revoked_at IS NOT NULL;

    -- Clean expired sessions
    DELETE FROM user_sessions
    WHERE expires_at < CURRENT_TIMESTAMP;

    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;
