export default function Brand() {
  return (
    <span className="brand" aria-label="ticke8s">
      ticke
      <svg className="ball" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="29" fill="#161616" stroke="#f4f0e6" strokeWidth="3" />
        <circle cx="32" cy="32" r="15" fill="#fbf9f3" />
        <text x="32" y="40" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="23" fill="#161616">8</text>
        <ellipse cx="21" cy="17" rx="7" ry="3.5" fill="#fff" opacity="0.22" transform="rotate(-35 21 17)" />
      </svg>
      s
    </span>
  );
}
