-- Tabela interna de rate-limit (acesso só via service role / função SECURITY DEFINER)
CREATE TABLE IF NOT EXISTS public.rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  bucket text NOT NULL,
  window_start timestamptz NOT NULL DEFAULT now(),
  count integer NOT NULL DEFAULT 0,
  violations integer NOT NULL DEFAULT 0,
  blocked_until timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, bucket)
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_user_bucket ON public.rate_limits(user_id, bucket);
CREATE INDEX IF NOT EXISTS idx_rate_limits_blocked ON public.rate_limits(blocked_until) WHERE blocked_until IS NOT NULL;

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Nenhuma policy: tabela é privada, só acessível via service role ou função SECURITY DEFINER.
-- (RLS habilitada bloqueia tudo por defeito.)

CREATE OR REPLACE FUNCTION public.check_and_increment_rate_limit(
  _user_id uuid,
  _bucket text,
  _limit integer,
  _window_seconds integer
)
RETURNS TABLE(allowed boolean, retry_after_seconds integer, blocked boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  rec public.rate_limits;
  now_ts timestamptz := now();
  base_block_secs integer := 60;
  block_secs integer;
  decayed_violations integer;
BEGIN
  SELECT * INTO rec FROM public.rate_limits
    WHERE user_id = _user_id AND bucket = _bucket FOR UPDATE;

  -- Primeiro pedido deste bucket
  IF NOT FOUND THEN
    INSERT INTO public.rate_limits(user_id, bucket, window_start, count, updated_at)
      VALUES (_user_id, _bucket, now_ts, 1, now_ts);
    RETURN QUERY SELECT true, 0, false;
    RETURN;
  END IF;

  -- Bloqueio progressivo ainda ativo
  IF rec.blocked_until IS NOT NULL AND rec.blocked_until > now_ts THEN
    RETURN QUERY SELECT
      false,
      GREATEST(1, EXTRACT(EPOCH FROM (rec.blocked_until - now_ts))::integer),
      true;
    RETURN;
  END IF;

  -- Janela expirada → reinicia (e decai violações se passou > 1h limpa)
  IF rec.window_start + (_window_seconds || ' seconds')::interval < now_ts THEN
    decayed_violations := CASE
      WHEN rec.updated_at + interval '1 hour' < now_ts THEN GREATEST(0, rec.violations - 1)
      ELSE rec.violations
    END;
    UPDATE public.rate_limits
      SET window_start = now_ts,
          count = 1,
          blocked_until = NULL,
          violations = decayed_violations,
          updated_at = now_ts
      WHERE user_id = _user_id AND bucket = _bucket;
    RETURN QUERY SELECT true, 0, false;
    RETURN;
  END IF;

  -- Dentro da janela: excedeu o limite → aplica bloqueio progressivo
  IF rec.count >= _limit THEN
    block_secs := LEAST(base_block_secs * POWER(2, rec.violations)::integer, 3600);
    UPDATE public.rate_limits
      SET violations = rec.violations + 1,
          blocked_until = now_ts + (block_secs || ' seconds')::interval,
          updated_at = now_ts
      WHERE user_id = _user_id AND bucket = _bucket;
    RETURN QUERY SELECT false, block_secs, true;
    RETURN;
  END IF;

  -- Incrementa contador
  UPDATE public.rate_limits
    SET count = rec.count + 1, updated_at = now_ts
    WHERE user_id = _user_id AND bucket = _bucket;
  RETURN QUERY SELECT true, 0, false;
END;
$$;

REVOKE ALL ON FUNCTION public.check_and_increment_rate_limit(uuid, text, integer, integer) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_and_increment_rate_limit(uuid, text, integer, integer) TO service_role;