export default function Brand() {
  return (
    <a href="/" className="brand">
      <svg width="38" height="38" viewBox="0 0 40 40" fill="none">
        <path
          d="M13 3h14v10h10v14H27v10H13V27H3V13h10z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M1 21h12l4-9 6 16 4-7h12"
          stroke="#061520"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        EAZ<b>internship</b>
      </span>
    </a>
  );
}
