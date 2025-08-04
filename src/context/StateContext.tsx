"use client";

import type { EyeMovementRiskOutput } from "@/ai/flows/eye-movement-risk-analysis";
import type { VoicePatternRiskAssessmentOutput } from "@/ai/flows/voice-pattern-risk-assessment";
import type { ReactNode } from "react";
import { createContext, useContext, useState } from "react";

interface AppState {
  eyeResult: EyeMovementRiskOutput | null;
  setEyeResult: (result: EyeMovementRiskOutput | null) => void;
  voiceResult: VoicePatternRiskAssessmentOutput | null;
  setVoiceResult: (result: VoicePatternRiskAssessmentOutput | null) => void;
  clearResults: () => void;
}

const AppStateContext = createContext<AppState | undefined>(undefined);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [eyeResult, setEyeResult] = useState<EyeMovementRiskOutput | null>(null);
  const [voiceResult, setVoiceResult] = useState<VoicePatternRiskAssessmentOutput | null>(null);

  const clearResults = () => {
    setEyeResult(null);
    setVoiceResult(null);
  };

  return (
    <AppStateContext.Provider value={{ eyeResult, setEyeResult, voiceResult, setVoiceResult, clearResults }}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error("useAppState must be used within an AppStateProvider");
  }
  return context;
}
