import { useEffect, useState } from "react";

/**
 * Stands in for a real data request. Returns true while `key` is loading,
 * then false after `ms` milliseconds. Change `key` to start another load.
 */
export function useSimulatedLoading(key: unknown, ms = 400): boolean {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(timer);
  }, [key, ms]);

  return loading;
}
