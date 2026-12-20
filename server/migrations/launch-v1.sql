ALTER TABLE members ADD COLUMN IF NOT EXISTS email_verified_at timestamptz;
ALTER TABLE members ADD COLUMN IF NOT EXISTS disabled_at timestamptz;
ALTER TABLE members ADD COLUMN IF NOT EXISTS access_level text NOT NULL DEFAULT 'owner' CHECK(access_level IN ('owner','operator'));
CREATE TABLE IF NOT EXISTS auth_action_tokens (
 token_hash text PRIMARY KEY,
 purpose text NOT NULL CHECK(purpose IN ('registration','reset','invite')),
 email text NOT NULL,
 company_id text REFERENCES companies(id) ON DELETE CASCADE,
 member_id text REFERENCES members(id) ON DELETE CASCADE,
 payload jsonb NOT NULL DEFAULT '{}',
 expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_action_expiry ON auth_action_tokens(expires_at);
CREATE INDEX IF NOT EXISTS auth_action_member ON auth_action_tokens(member_id);
CREATE INDEX IF NOT EXISTS auth_action_company ON auth_action_tokens(company_id);
CREATE TABLE IF NOT EXISTS auth_throttle (
 key_hash text PRIMARY KEY,
 count integer NOT NULL CHECK(count>0),
 expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_throttle_expiry ON auth_throttle(expires_at);
