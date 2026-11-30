CREATE TABLE plans (
    session_hash TEXT PRIMARY KEY,
    working_days INTEGER NOT NULL CHECK (working_days BETWEEN 0 AND 366),
    certificate TEXT NOT NULL CHECK (certificate IN ('unknown','absent','unverified','accepted','unusable')),
    college TEXT NOT NULL CHECK (college IN ('unknown','pending','ready')),
    checked_on TEXT NOT NULL CHECK (length(checked_on) = 10),
    version TEXT NOT NULL,
    expires_at INTEGER NOT NULL
);
CREATE INDEX plans_expiry ON plans(expires_at);
