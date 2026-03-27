import { useMemo, useState } from 'react';
import { fetchJson, fetchStream, postBinary } from '../services/api';
import type { ProgressState, SpeedTestResult, TransferResult } from '../types/speed';
import { computeMbps } from '../utils/format';

const PING_ATTEMPTS = 5;
const DOWNLOAD_SIZE_MB = 25;
const UPLOAD_SIZE_MB = 10;

interface PingResponse {
  timestamp_utc: string;
  message: string;
}

export function useSpeedTest() {
  const [result, setResult] = useState<SpeedTestResult>({ ping: null, download: null, upload: null });
  const [progress, setProgress] = useState<ProgressState>({
    phase: 'idle',
    statusText: 'Ready to begin speed test',
    percentage: 0,
  });
  const [error, setError] = useState<string | null>(null);
  const isRunning = useMemo(
    () => ['ping', 'download', 'upload'].includes(progress.phase),
    [progress.phase],
  );

  const runPingTest = async () => {
    const samples: number[] = [];
    for (let index = 0; index < PING_ATTEMPTS; index += 1) {
      const start = performance.now();
      await fetchJson<PingResponse>('/ping');
      const duration = performance.now() - start;
      samples.push(duration);
      setProgress({
        phase: 'ping',
        statusText: `Measuring latency (${index + 1}/${PING_ATTEMPTS})`,
        percentage: Math.round(((index + 1) / PING_ATTEMPTS) * 30),
      });
    }

    const total = samples.reduce((sum, value) => sum + value, 0);
    const minMs = Math.min(...samples);
    const maxMs = Math.max(...samples);

    setResult((previous) => ({
      ...previous,
      ping: {
        averageMs: total / samples.length,
        minMs,
        maxMs,
        samples,
      },
    }));
  };

  const runDownloadTest = async () => {
    setProgress({ phase: 'download', statusText: 'Testing download throughput', percentage: 35 });
    const response = await fetchStream(`/download?size_mb=${DOWNLOAD_SIZE_MB}&chunk_kb=256`);
    const reader = response.body!.getReader();

    const totalBytes = Number(response.headers.get('x-test-bytes')) || DOWNLOAD_SIZE_MB * 1024 * 1024;
    let bytesReceived = 0;
    const start = performance.now();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytesReceived += value.byteLength;
      const phasePercent = 35 + Math.round((bytesReceived / totalBytes) * 35);
      setProgress({
        phase: 'download',
        statusText: 'Testing download throughput',
        percentage: Math.min(70, phasePercent),
      });
    }

    const durationSeconds = (performance.now() - start) / 1000;
    const downloadResult: TransferResult = {
      bytesTransferred: bytesReceived,
      durationSeconds,
      mbps: computeMbps(bytesReceived, durationSeconds),
    };

    setResult((previous) => ({ ...previous, download: downloadResult }));
  };

  const runUploadTest = async () => {
    setProgress({ phase: 'upload', statusText: 'Testing upload throughput', percentage: 75 });
    const bytesToUpload = UPLOAD_SIZE_MB * 1024 * 1024;
    const payload = new Uint8Array(bytesToUpload);
    crypto.getRandomValues(payload.subarray(0, Math.min(65536, payload.length)));

    const start = performance.now();
    await postBinary('/upload', payload.buffer);
    const durationSeconds = (performance.now() - start) / 1000;

    const uploadResult: TransferResult = {
      bytesTransferred: bytesToUpload,
      durationSeconds,
      mbps: computeMbps(bytesToUpload, durationSeconds),
    };

    setResult((previous) => ({ ...previous, upload: uploadResult }));
  };

  const startTest = async () => {
    setError(null);
    setResult({ ping: null, download: null, upload: null });

    try {
      await runPingTest();
      await runDownloadTest();
      await runUploadTest();
      setProgress({ phase: 'complete', statusText: 'Speed test complete', percentage: 100 });
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : 'Unexpected test failure';
      setError(message);
      setProgress({ phase: 'error', statusText: 'Speed test failed', percentage: 100 });
    }
  };

  return {
    result,
    progress,
    error,
    isRunning,
    startTest,
  };
}
