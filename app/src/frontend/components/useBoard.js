import { useCallback, useEffect, useState } from 'react';
import { invoke } from '@forge/bridge';

const POLL_MS = 5000;
const POLL_LIMIT_MS = 60000;
const GENERIC_ERROR = 'Cutover could not reach Jira. Try again in a moment.';

/**
 * Loads the board and exposes `run(name, payload)` for resolver calls.
 * While approved tasks still lack Jira issue keys it refreshes status every
 * 5 seconds, for up to 60 seconds.
 */
export function useBoard() {
  const [board, setBoard] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState('getBoard');
  const [stalled, setStalled] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const call = useCallback(async (name, payload) => {
    try {
      const result = await invoke(name, payload);
      if (result?.error) {
        setError(result.error.message || GENERIC_ERROR);
        return null;
      }
      setError(null);
      if (result?.state) setBoard(result);
      return result;
    } catch {
      setError(GENERIC_ERROR);
      return null;
    }
  }, []);

  const run = useCallback(
    async (name, payload) => {
      setBusy(name);
      setError(null);
      if (name === 'approvePlan') setAttempt((n) => n + 1); // restart the creation poll after a (re)try
      const result = await call(name, payload);
      setBusy(null);
      return result;
    },
    [call],
  );

  useEffect(() => {
    run('getBoard');
  }, [run]);

  const items = board?.state === 'approved' ? board.planItems ?? [] : [];
  const created = items.filter((item) => item.issueKey).length;
  const pending = items.length > 0 && created < items.length;

  useEffect(() => {
    setStalled(false);
    if (!pending) return undefined;
    // Chained timeouts, not setInterval: the next refresh is scheduled only after the previous one answers,
    // so slow responses while the queue is creating issues never pile up.
    const startedAt = Date.now();
    let stopped = false;
    let timer;
    const tick = async () => {
      if (stopped) return;
      if (Date.now() - startedAt >= POLL_LIMIT_MS) {
        setStalled(true);
        return;
      }
      await call('refreshStatus');
      if (!stopped) timer = setTimeout(tick, POLL_MS);
    };
    timer = setTimeout(tick, POLL_MS);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [pending, call, attempt]);

  return { board, error, busy, run, creating: { pending, created, total: items.length, stalled } };
}
