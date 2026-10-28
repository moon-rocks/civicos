import { useEffect, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

let subscriptionCounter = 0;

export function useRealtimeSubscription(
  table: string,
  onEvent: (payload: any) => void,
  filter?: string
) {
  const callbackRef = useRef(onEvent);
  callbackRef.current = onEvent;

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    subscriptionCounter += 1;
    const channelName = `public:${table}:${subscriptionCounter}`;

    try {
      const channel = supabase
        .channel(channelName)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table,
            filter,
          },
          (payload: any) => {
            callbackRef.current(payload);
          }
        )
        .subscribe();

      return () => {
        try {
          supabase.removeChannel(channel);
        } catch {
          // ignore cleanup errors
        }
      };
    } catch (err) {
      console.warn('[JalSetu Realtime] Subscription warning:', err);
      return undefined;
    }
  }, [table, filter]);
}

