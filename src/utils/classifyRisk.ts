import type { RiskLevel } from "../types/mosquito";

export function classifyRisk(agi: number | null | undefined): RiskLevel {
  if (agi == null || Number.isNaN(agi)) {
    return "low";
  }

  if (agi >= 20) {
    return "high";
  }

  if (agi >= 5) {
    return "moderate";
  }

  return "low";
}

export function getRiskLabel(risk: RiskLevel): string {
  const labels: Record<RiskLevel, string> = {
    low: "Low",
    moderate: "Moderate",
    high: "High",
  };

  return labels[risk];
}

export function getRiskColor(risk: RiskLevel): string {
  const colors: Record<RiskLevel, string> = {
    low: "#56c45f",
    moderate: "#f2c230",
    high: "#ef3f3f",
  };

  return colors[risk];
}
