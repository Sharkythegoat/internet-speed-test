interface ResultCardProps {
  label: string;
  value: string;
  supportingText?: string;
  accent: 'latency' | 'download' | 'upload';
}

export default function ResultCard({ label, value, supportingText, accent }: ResultCardProps) {
  return (
    <section className={`result-card result-card--${accent}`}>
      <p className="result-card__label">{label}</p>
      <p className="result-card__value">{value}</p>
      {supportingText ? <p className="result-card__supporting">{supportingText}</p> : null}
    </section>
  );
}
