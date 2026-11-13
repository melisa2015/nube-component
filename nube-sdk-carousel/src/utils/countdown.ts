import type { SmartCountdown } from "../types";

export function calculateCountdown(config: SmartCountdown) {
  const end = new Date(config.DateEnd).getTime();
  const now = Date.now();

  // Fecha inválida: no debe devolver "NaNd NaNh NaNm NaNs" porque ese texto
  // nunca coincide con el estado de vencido y el timer quedaría prendido.
  if (Number.isNaN(end) || end <= now) {
    return "00d 00h 00m 00s";
  }

  const diff = end - now;

  const totalSeconds = Math.floor(diff / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => n.toString().padStart(2, "0");

  return `${pad(days)}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}