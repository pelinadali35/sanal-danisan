import { BrainCircuit } from 'lucide-react';

export default function BrandLogo({ size = 'md', showSubtitle = true }) {
  const isLarge = size === 'lg';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: isLarge ? 14 : 10 }}>
      <div className={`brand-icon-box ${isLarge ? 'lg' : ''}`}>
        <BrainCircuit size={isLarge ? 30 : 22} strokeWidth={2.2} />
      </div>
      <div>
        <div
          className="brand-title"
          style={{ fontSize: isLarge ? '1.45rem' : '1.05rem' }}
        >
          Sanal Danışan
        </div>
        {showSubtitle && (
          <div className="brand-sub">Psikolojik Danışmanlık Simülasyonu</div>
        )}
      </div>
    </div>
  );
}
