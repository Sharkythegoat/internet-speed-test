export type TestPhase = 'idle' | 'ping' | 'download' | 'upload' | 'complete' | 'error';

export interface PingResult {
  averageMs: number;
  minMs: number;
  maxMs: number;
  samples: number[];
}

export interface TransferResult {
  mbps: number;
  bytesTransferred: number;
  durationSeconds: number;
}

export interface SpeedTestResult {
  ping: PingResult | null;
  download: TransferResult | null;
  upload: TransferResult | null;
}

export interface ProgressState {
  phase: TestPhase;
  statusText: string;
  percentage: number;
}
