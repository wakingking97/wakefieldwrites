"use client";

// Small line-style tree for the header center: pine green tiers, gold star.
export default function WinterTree() {
  return (
    <svg width="26" height="30" viewBox="0 0 26 30" fill="none">
      <path d="M13 3.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" fill="#c9a15a" />
      <path
        d="M13 9l-5 6h3l-5 6h3.5l-5 5.5h17L16 21h3.5l-5-6h3z"
        stroke="#3f7a59"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path d="M13 26.5v2.6" stroke="#c9a15a" strokeWidth="1.2" />
      <circle cx="11" cy="17" r=".9" fill="#c9a15a" />
      <circle cx="15.5" cy="22.5" r=".9" fill="#a33a3f" />
      <circle cx="10" cy="23.5" r=".9" fill="#c9a15a" />
    </svg>
  );
}
