const SPECS = {
  movies: { a: "#ff7a59", b: "#7a3cff", shape: "stack" },
  restaurants: { a: "#ffb020", b: "#ff5d73", shape: "circles" },
  grocery: { a: "#3ddc97", b: "#1aa37a", shape: "bag" },
  doctor: { a: "#5cc8ff", b: "#3a6dff", shape: "cross" },
  todo: { a: "#c084fc", b: "#6d28d9", shape: "pen" },
  reservations: { a: "#67e8f9", b: "#2563eb", shape: "plane" },
  clothing: { a: "#fb7185", b: "#be185d", shape: "hanger" },
  calc: { a: "#fbbf24", b: "#f97316", shape: "blocks" },
  periodcal: { a: "#fb7185", b: "#9d174d", shape: "heart" },
  contacts: { a: "#93c5fd", b: "#4f46e5", shape: "people" },
  securefolder: { a: "#fde68a", b: "#d97706", shape: "lock" },
  finance: { a: "#86efac", b: "#059669", shape: "coins" },
};

function Gloss({ id, children }) {
  const spec = SPECS[id] || SPECS.movies;
  return (
    <svg viewBox="0 0 64 64" width="58" height="58" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-fill`} x1="8" y1="4" x2="56" y2="60">
          <stop offset="0" stopColor={spec.a} />
          <stop offset="1" stopColor={spec.b} />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="16" y1="8" x2="30" y2="32">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="54" rx="16" ry="4" fill="#22264a" opacity="0.18" />
      {children(spec)}
      <ellipse cx="24" cy="18" rx="12" ry="7" fill={`url(#${id}-shine)`} />
    </svg>
  );
}

function body(id, d, extra) {
  return (
    <Gloss id={id}>
      {() => (
        <>
          <path d={d} fill={`url(#${id}-fill)`} />
          {extra}
        </>
      )}
    </Gloss>
  );
}

export function HomeIcon({ id }) {
  if (id === "restaurants") {
    return (
      <Gloss id={id}>
        {() => (
          <>
            <circle cx="22" cy="28" r="12" fill={`url(#${id}-fill)`} />
            <circle cx="40" cy="24" r="10" fill="#ffe08a" />
            <circle cx="36" cy="40" r="9" fill="#ff8fab" />
          </>
        )}
      </Gloss>
    );
  }
  if (id === "movies") {
    return (
      <Gloss id={id}>
        {() => (
          <>
            <rect x="14" y="16" width="36" height="26" rx="6" fill={`url(#${id}-fill)`} />
            <rect x="18" y="12" width="22" height="8" rx="3" fill="#fff" opacity="0.45" />
            <path d="M28 24h10l-5 8z" fill="#fff" />
          </>
        )}
      </Gloss>
    );
  }
  if (id === "grocery") {
    return body(id, "M18 22h28l-3 26a6 6 0 0 1-6 5H24a6 6 0 0 1-6-5z M24 22a8 8 0 0 1 16 0");
  }
  if (id === "doctor") {
    return body(id, "M28 12h8v12h12v8H36v12h-8V32H16v-8h12z");
  }
  if (id === "todo") {
    return body(id, "M18 12h22a6 6 0 0 1 6 6v30l-8-5-8 5-8-5-8 5V18a6 6 0 0 1 6-6z", (
      <path d="M24 28h16M24 36h10" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    ));
  }
  if (id === "reservations") {
    return body(id, "M10 36 L32 16 L54 32 L46 32 L46 48 L18 48 L18 36 Z");
  }
  if (id === "clothing") {
    return body(id, "M32 10c4 0 6 4 6 4l10 6-6 6-4-3v23H26V23l-4 3-6-6 10-6s2-4 6-4z");
  }
  if (id === "calc") {
    return (
      <Gloss id={id}>
        {() => (
          <>
            <rect x="16" y="12" width="14" height="14" rx="4" fill={`url(#${id}-fill)`} />
            <rect x="34" y="12" width="14" height="14" rx="4" fill="#fde68a" />
            <rect x="16" y="30" width="14" height="18" rx="4" fill="#fdba74" />
            <rect x="34" y="30" width="14" height="18" rx="4" fill={`url(#${id}-fill)`} />
          </>
        )}
      </Gloss>
    );
  }
  if (id === "contacts") {
    return (
      <Gloss id={id}>
        {() => (
          <>
            <circle cx="24" cy="24" r="9" fill={`url(#${id}-fill)`} />
            <circle cx="40" cy="26" r="8" fill="#c4b5fd" />
            <path d="M10 48c2-8 8-12 14-12s12 4 14 12" fill={`url(#${id}-fill)`} />
            <path d="M34 48c1-6 5-9 9-9 4 0 7 2 9 9" fill="#c4b5fd" />
          </>
        )}
      </Gloss>
    );
  }
  if (id === "securefolder") {
    return body(id, "M16 28h32v22a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4z M24 28v-6a8 8 0 0 1 16 0v6", (
      <circle cx="32" cy="40" r="3" fill="#fff" />
    ));
  }
  if (id === "finance") {
    return (
      <Gloss id={id}>
        {() => (
          <>
            <ellipse cx="32" cy="40" rx="16" ry="10" fill={`url(#${id}-fill)`} />
            <ellipse cx="32" cy="32" rx="16" ry="10" fill="#bbf7d0" />
            <ellipse cx="32" cy="24" rx="16" ry="10" fill={`url(#${id}-fill)`} />
          </>
        )}
      </Gloss>
    );
  }
  if (id === "periodcal") {
    return body(id, "M32 50s-14-9-14-18a8 8 0 0 1 14-5 8 8 0 0 1 14 5c0 9-14 18-14 18z");
  }
  return body(id, "M16 16h32v32H16z");
}
