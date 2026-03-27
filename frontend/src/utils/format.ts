export const formatMs = (value: number | null): string => {
  if (value === null) return '--';
  return `${value.toFixed(1)} ms`;
};

export const formatMbps = (value: number | null): string => {
  if (value === null) return '--';
  return `${value.toFixed(2)} Mbps`;
};

export const computeMbps = (bytes: number, durationSeconds: number): number => {
  if (durationSeconds <= 0) return 0;
  return (bytes * 8) / durationSeconds / 1_000_000;
};
