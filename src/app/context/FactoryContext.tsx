import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import {
  useFactoriesByOwnerQuery,
  useFactoryQuery,
  type FactoryDTO,
} from "../../api";

interface FactoryContextValue {
  factoryId: number | null;
  factory: FactoryDTO | null;
  factories: FactoryDTO[];
  isLoading: boolean;
  setFactoryId: (id: number) => void;
}

const STORAGE_KEY = "qatra.activeFactoryId";

const FactoryContext = createContext<FactoryContextValue | undefined>(undefined);

export function FactoryProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [factoryId, setFactoryIdState] = useState<number | null>(() => {
    if (typeof window === "undefined") return null;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? Number(saved) : null;
  });

  // When the user is loaded for the first time, default to their factory.
  useEffect(() => {
    if (!isAuthenticated) {
      setFactoryIdState(null);
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(STORAGE_KEY);
      }
      return;
    }
    if (factoryId == null && user?.factoryId != null) {
      setFactoryIdState(user.factoryId);
    }
  }, [isAuthenticated, user, factoryId]);

  const setFactoryId = useCallback((id: number) => {
    setFactoryIdState(id);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, String(id));
    }
  }, []);

  const factoryQuery = useFactoryQuery(factoryId);
  const factoriesQuery = useFactoriesByOwnerQuery(user?.id ?? null);

  const value = useMemo<FactoryContextValue>(
    () => ({
      factoryId,
      factory: factoryQuery.data ?? null,
      factories: factoriesQuery.data ?? [],
      isLoading: factoryQuery.isLoading || factoriesQuery.isLoading,
      setFactoryId,
    }),
    [
      factoryId,
      factoryQuery.data,
      factoryQuery.isLoading,
      factoriesQuery.data,
      factoriesQuery.isLoading,
      setFactoryId,
    ],
  );

  return <FactoryContext.Provider value={value}>{children}</FactoryContext.Provider>;
}

export function useFactory(): FactoryContextValue {
  const ctx = useContext(FactoryContext);
  if (!ctx) throw new Error("useFactory must be used within FactoryProvider");
  return ctx;
}
