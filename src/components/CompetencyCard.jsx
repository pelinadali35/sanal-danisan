export default function CompetencyCard({ competency }) {
  const score = competency.score;
  let barColor = '#7652A8';
  let badgeBg = '#F1ECF8';
  let badgeColor = '#5A3B86';

  if (score >= 80) {
    barColor = '#1E8E68';
    badgeBg = '#E8F7F1';
    badgeColor = '#1E8E68';
  } else if (score < 60) {
    barColor = '#C97A24';
    badgeBg = '#FFF5E8';
    badgeColor = '#C97A24';
  }

  return (
    <div
      style={{
        background: '#FFFFFF',
        border: '1px solid #E5DCF2',
        borderRadius: 16,
        padding: 16,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <span style={{ fontWeight: 700, fontSize: '0.94rem', color: '#30283B' }}>
          {competency.title}
        </span>
        <span
          style={{
            padding: '4px 10px',
            borderRadius: 999,
            fontSize: '0.8rem',
            fontWeight: 800,
            backgroundColor: badgeBg,
            color: badgeColor,
          }}
        >
          {score}/100
        </span>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${score}%`, backgroundColor: barColor }}
        />
      </div>

      <p style={{ fontSize: '0.82rem', color: '#6E6280', lineHeight: 1.45 }}>
        {competency.comment}
      </p>
    </div>
  );
}
