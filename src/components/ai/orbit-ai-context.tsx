'use client';

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type AgentKey = 'dispatch-fit' | 'maintenance-brief' | 'delivery-status';

export interface DispatchApplyPayload {
  vehicleId: string;
  driverId: string | null;
  vehicleName: string;
  driverName: string | null;
}

export interface AgentTriggerRequest {
  agent: AgentKey;
  shipmentIds?: string[];
  shipmentId?: string;
  nonce: number;
}

interface OrbitAiContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  tab: 'agents' | 'ask';
  setTab: (tab: 'agents' | 'ask') => void;
  trigger: AgentTriggerRequest | null;
  clearTrigger: () => void;
  openAgent: (params: {
    agent: AgentKey;
    shipmentIds?: string[];
    shipmentId?: string;
  }) => void;
  registerDispatchApplier: (handler: ((match: DispatchApplyPayload) => void) | null) => void;
  applyDispatchMatch: (match: DispatchApplyPayload) => boolean;
}

const OrbitAiContext = createContext<OrbitAiContextValue | null>(null);

export function OrbitAiProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'agents' | 'ask'>('agents');
  const [trigger, setTrigger] = useState<AgentTriggerRequest | null>(null);
  const applierRef = useRef<((match: DispatchApplyPayload) => void) | null>(null);

  const openAgent = useCallback(
    (params: { agent: AgentKey; shipmentIds?: string[]; shipmentId?: string }) => {
      setTab('agents');
      setOpen(true);
      setTrigger({
        agent: params.agent,
        shipmentIds: params.shipmentIds,
        shipmentId: params.shipmentId,
        nonce: Date.now(),
      });
    },
    [],
  );

  const clearTrigger = useCallback(() => {
    setTrigger(null);
  }, []);

  const registerDispatchApplier = useCallback(
    (handler: ((match: DispatchApplyPayload) => void) | null) => {
      applierRef.current = handler;
    },
    [],
  );

  const applyDispatchMatch = useCallback((match: DispatchApplyPayload) => {
    if (!applierRef.current) return false;
    applierRef.current(match);
    return true;
  }, []);

  return (
    <OrbitAiContext.Provider
      value={{
        open,
        setOpen,
        tab,
        setTab,
        trigger,
        clearTrigger,
        openAgent,
        registerDispatchApplier,
        applyDispatchMatch,
      }}
    >
      {children}
    </OrbitAiContext.Provider>
  );
}

export function useOrbitAi() {
  const ctx = useContext(OrbitAiContext);
  if (!ctx) {
    throw new Error('useOrbitAi must be used inside OrbitAiProvider.');
  }
  return ctx;
}
