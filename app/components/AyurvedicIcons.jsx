export function LeafIcon({ className = "", size = 24 }) {
  return <SparkleIcon className={className} size={size} />;
}

export function WindIcon({ className = "", size = 24 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9h10.5a2.5 2.5 0 1 0-2.5-2.5" />
      <path d="M3 13h15a2.5 2.5 0 1 1-2.5 2.5" />
      <path d="M5 17h6.5a2 2 0 1 1-2 2" />
    </svg>
  );
}

export function ToothIcon({ className = "", size = 24 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7.5 4C5.4 4 4 5.8 4 8.2c0 2.8 1.2 4.7 1.7 7.6.4 2.2 1 4.2 2.2 4.2 1 0 1.5-1.7 2.1-3.5.4-1.2 1-1.7 2-1.7s1.6.5 2 1.7c.6 1.8 1.1 3.5 2.1 3.5 1.2 0 1.8-2 2.2-4.2.5-2.9 1.7-4.8 1.7-7.6C20 5.8 18.6 4 16.5 4c-1.4 0-2.4.7-3.2 1.2a2.3 2.3 0 0 1-2.6 0C9.9 4.7 8.9 4 7.5 4Z" />
      <path d="M8 7.5c.6-.7 1.4-1 2.2-1" />
    </svg>
  );
}

export function SparkleIcon({ className = "", size = 24 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
      <circle cx="17.5" cy="17.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TruckBadgeIcon({ className = "", size = 22 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 7h11v8H2z" />
      <path d="M13 10h4.5l3 3v2H13v-5Z" />
      <circle cx="6.5" cy="17.5" r="1.8" />
      <circle cx="16.5" cy="17.5" r="1.8" />
    </svg>
  );
}

export function ShieldCheckBadgeIcon({ className = "", size = 22 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l7 3v5.5c0 4.5-3 8.2-7 9.5-4-1.3-7-5-7-9.5V6l7-3Z" />
      <path d="M9.2 12.2l2 2 3.8-4" />
    </svg>
  );
}

export function MortarIcon({ className = "", size = 20 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 11h16a8 8 0 0 1-16 0Z" />
      <path d="M9 19h6" />
      <path d="M14.5 11l3.5-6" />
    </svg>
  );
}

export function DocCheckIcon({ className = "", size = 20 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
      <path d="M14 3v5h5" />
      <path d="M8.5 13h4" />
      <path d="M8.5 16.5h3" />
      <circle cx="16.5" cy="16.5" r="2.2" />
    </svg>
  );
}

export function CouponIcon({ className = "", size = 20 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4V8Z" />
      <path d="M9 15l6-6" />
      <circle cx="9.5" cy="9.5" r=".7" fill="currentColor" />
      <circle cx="14.5" cy="14.5" r=".7" fill="currentColor" />
    </svg>
  );
}

export function InstagramColorIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#feda75" />
          <stop offset="30%" stopColor="#fa7e1e" />
          <stop offset="65%" stopColor="#d62976" />
          <stop offset="100%" stopColor="#4f5bd5" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#ig-grad)" />
      <rect x="6" y="6" width="12" height="12" rx="3.5" fill="none" stroke="#fff" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="2.8" fill="none" stroke="#fff" strokeWidth="1.7" />
      <circle cx="16.2" cy="7.8" r="1" fill="#fff" />
    </svg>
  );
}

export function BrandBadgeEmblem({ size = 54 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="27" stroke="#c49a45" strokeWidth="2.4" fill="#fbf7f0" />
      <text x="32" y="25" textAnchor="middle" fill="#8b6423" fontSize="10.5" fontWeight="700" fontFamily="Inter, sans-serif">Doctor</text>
      <text x="32" y="42" textAnchor="middle" fill="#b4832b" fontSize="16" fontWeight="700" fontFamily="serif">नून</text>
      <path d="M16 49c6 4 21 5 30-5" stroke="#c49a45" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="56" cy="12" r="4" stroke="#c49a45" strokeWidth="1.2" />
      <text x="56" y="14.2" textAnchor="middle" fill="#8b6423" fontSize="5.5" fontWeight="700">R</text>
    </svg>
  );
}
