export function SectionWordmark({ pageName }: { pageName: string }) {
  return (
    <div className="section-wordmark">
      <svg className="section-wordmark-logo" viewBox="20 75 410 410" aria-hidden="true">
        <image href="/assets/ssn-acmw-logo.png" width="447" height="559" />
      </svg>
      <span className="section-wordmark-chapter">SSN ACM-W</span>
      <span className="section-wordmark-divider" aria-hidden="true">/</span>
      <span className="section-wordmark-page">{pageName}</span>
    </div>
  );
}
