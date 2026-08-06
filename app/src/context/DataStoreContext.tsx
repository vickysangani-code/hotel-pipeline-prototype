import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { AppState } from '../data/types';
import { loadState, resetState, saveState } from '../services/storage';

interface DataStoreContextValue {
  state: AppState;
  setState: (updater: AppState | ((prev: AppState) => AppState)) => void;
  resetPrototypeData: () => void;
}

const DataStoreContext = createContext<DataStoreContextValue | undefined>(undefined);

export function DataStoreProvider({ children }: { children: ReactNode }) {
  const [state, setStateInternal] = useState<AppState>(() => loadState());

  const setState = useCallback((updater: AppState | ((prev: AppState) => AppState)) => {
    setStateInternal((prev) => {
      const next = typeof updater === 'function' ? (updater as (p: AppState) => AppState)(prev) : updater;
      saveState(next);
      return next;
    });
  }, []);

  const resetPrototypeData = useCallback(() => {
    const fresh = resetState();
    setStateInternal(fresh);
  }, []);

  const value = useMemo(() => ({ state, setState, resetPrototypeData }), [state, setState, resetPrototypeData]);

  return <DataStoreContext.Provider value={value}>{children}</DataStoreContext.Provider>;
}

export function useDataStore(): DataStoreContextValue {
  const ctx = useContext(DataStoreContext);
  if (!ctx) throw new Error('useDataStore must be used within a DataStoreProvider');
  return ctx;
}
