import { Activity, CloudRain, Flame, Lock, Shield, User } from 'lucide-react';

const ICON_MAP = {
  activity: Activity,
  flame: Flame,
  'cloud-rain': CloudRain,
  shield: Shield,
  lock: Lock,
};

export default function ClientAvatar({ client, size = 46 }) {
  const IconComponent = ICON_MAP[client?.iconName] || User;

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.34),
        backgroundColor: client?.avatarBg || '#F1ECF8',
        color: client?.avatarColor || '#7652A8',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        border: '1px solid rgba(118, 82, 168, 0.14)',
      }}
      aria-label={client?.name || 'Danışan'}
    >
      <IconComponent size={Math.round(size * 0.48)} strokeWidth={2.1} />
    </div>
  );
}
