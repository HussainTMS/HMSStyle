/** HMS Style logo — the Gold Leaf design. */
export function LeafMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-20 -36 40 74" aria-hidden="true">
      <g transform="rotate(20)">
        <path d="M0 -30 C13 -18 14 10 0 30 C-14 10 -13 -18 0 -30 Z" fill="currentColor" />
        <path d="M0 -24 L0 34" stroke="currentColor" strokeWidth="1.4" />
        <path d="M0 -12 L-6 -18 M0 -4 L-8 -11 M0 4 L-8 -3 M0 12 L-7 5 M0 -12 L6 -18 M0 -4 L8 -11 M0 4 L8 -3 M0 12 L7 5" stroke="rgba(255,255,255,.55)" strokeWidth="1" />
      </g>
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="logo">
      <LeafMark className="logo-leaf" />
      <span className="logo-words">
        <span className="logo-name">HMS <em>Style</em></span>
        <span className="logo-line" />
        <span className="logo-slogan">Every Piece Has a Story.<br />Every Creation Has a Soul.</span>
      </span>
    </span>
  );
}
