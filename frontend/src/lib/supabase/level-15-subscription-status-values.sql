-- =========================================================
-- TIJARI LEVEL 15: MISSING SUBSCRIPTION STATUS VALUES
-- =========================================================
-- The frontend (subscription.service.ts, onboarding.service.ts,
-- DashboardShell.tsx) has always expected status values 'trialing'
-- and 'past_due', but the actual subscription_status enum only ever
-- had ('active', 'suspended', 'cancelled') — 'trialing' was never
-- added. This is why new signups could never legitimately be set to
-- 'trialing': the database would reject it.
--
-- RUN THIS FILE ALONE, BY ITSELF, BEFORE level-16.
-- Postgres will not let a newly-added enum value be used in the same
-- transaction/script it was added in — if this runs together with
-- level-16 in one paste, level-16 will fail with something like
-- "unsafe use of new value of enum type" even though the value now
-- exists.

alter type public.subscription_status add value if not exists 'trialing';
alter type public.subscription_status add value if not exists 'past_due';
