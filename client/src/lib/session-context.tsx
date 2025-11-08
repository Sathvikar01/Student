import { createContext, useContext, useState, useCallback } from "react";

interface SessionContextValue {
  sessionId: string | null;
  userId: string;
  topicTitle: string | null;
  learningMode: "visual" | "explainer" | null;
  setSessionData: (data: { sessionId: string; topicTitle: string; learningMode: "visual" | "explainer" }) => void;
  clearSession: () => void;
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [topicTitle, setTopicTitle] = useState<string | null>(null);
  const [learningMode, setLearningMode] = useState<"visual" | "explainer" | null>(null);
  const userId = "demo-user-001";

  const setSessionData = useCallback((data: { sessionId: string; topicTitle: string; learningMode: "visual" | "explainer" }) => {
    setSessionId(data.sessionId);
    setTopicTitle(data.topicTitle);
    setLearningMode(data.learningMode);
  }, []);

  const clearSession = useCallback(() => {
    setSessionId(null);
    setTopicTitle(null);
    setLearningMode(null);
  }, []);

  return (
    <SessionContext.Provider value={{ sessionId, userId, topicTitle, learningMode, setSessionData, clearSession }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within SessionProvider");
  }
  return context;
}
