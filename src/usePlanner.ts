import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import { dateKey, initialPlanner, type Planner } from './planner';

const storageKey = 'derslik.planner.v1';

export function usePlanner() {
  const [planner, setPlanner] = useState<Planner>();
  const [error, setError] = useState<'read' | 'write'>();
  const current = useRef<Planner | undefined>(undefined);
  const pending = useRef(Promise.resolve());

  async function load() {
    try {
      const stored = await AsyncStorage.getItem(storageKey);
      const next: Planner = stored ? JSON.parse(stored) : initialPlanner(dateKey());
      if (!Array.isArray(next.tasks) || !Array.isArray(next.courses)) {
        throw new Error('Invalid planner data');
      }
      current.current = next;
      setPlanner(next);
      setError(undefined);
    } catch {
      setError('read');
    }
  }

  useEffect(() => { void load(); }, []);

  function save(next: Planner) {
    pending.current = pending.current.then(async () => {
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(next));
        setError(undefined);
      } catch {
        setError('write');
      }
    });
  }

  function update(change: (previous: Planner) => Planner) {
    if (!current.current) return;
    const next = change(current.current);
    current.current = next;
    setPlanner(next);
    save(next);
  }

  function retry() {
    if (error === 'write' && current.current) save(current.current);
    if (error === 'read') void load();
  }

  return { planner, error, update, retry };
}
