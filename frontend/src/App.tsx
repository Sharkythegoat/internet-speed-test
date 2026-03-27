import ProgressBar from './components/ProgressBar';
import ResultCard from './components/ResultCard';
import { useSpeedTest } from './hooks/useSpeedTest';
import { formatMbps, formatMs } from './utils/format';

export default function App() {
  const { result, progress, error, isRunning, startTest } = useSpeedTest();

  return (
    <main className="app-shell">
      <div className="app-shell__glow" aria-hidden="true" />
      <section className="dashboard">
        <header className="dashboard__header">
          <p className="eyebrow">Production Internet Diagnostics</p>
          <h1>Internet Speed Test</h1>
          <p className="subtitle">
            Measure latency, download throughput, and upload throughput with a deployment-ready test workflow.
          </p>
        </header>

        <div className="controls">
          <button type="button" className="start-button" disabled={isRunning} onClick={startTest}>
            {isRunning ? 'Running test…' : 'Start Speed Test'}
          </button>
          <p className="status">{progress.statusText}</p>
          <ProgressBar value={progress.percentage} />
          {error ? <p className="error">{error}</p> : null}
        </div>

        <section className="results-grid" aria-live="polite">
          <ResultCard
            label="Ping / Latency"
            value={formatMs(result.ping?.averageMs ?? null)}
            supportingText={
              result.ping ? `min ${result.ping.minMs.toFixed(1)} ms · max ${result.ping.maxMs.toFixed(1)} ms` : 'No test run yet'
            }
            accent="latency"
          />
          <ResultCard
            label="Download"
            value={formatMbps(result.download?.mbps ?? null)}
            supportingText={
              result.download
                ? `${(result.download.bytesTransferred / 1_048_576).toFixed(1)} MB in ${result.download.durationSeconds.toFixed(2)} s`
                : 'No test run yet'
            }
            accent="download"
          />
          <ResultCard
            label="Upload"
            value={formatMbps(result.upload?.mbps ?? null)}
            supportingText={
              result.upload
                ? `${(result.upload.bytesTransferred / 1_048_576).toFixed(1)} MB in ${result.upload.durationSeconds.toFixed(2)} s`
                : 'No test run yet'
            }
            accent="upload"
          />
        </section>
      </section>
    </main>
  );
}
