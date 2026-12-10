export function AttendanceChart({
  attended,
  total,
  label = "Recorded attendance",
}: {
  attended: number;
  total: number;
  label?: string;
}) {
  const percent = total ? (attended / total) * 100 : null;
  return (
    <svg
      className="attendance-donut"
      viewBox="0 0 80 80"
      role="img"
      aria-label={`${label}: ${attended} of ${total}, ${percent === null ? "no marked records" : Math.round(percent) + " percent"}`}
    >
      <circle className="donut-track" cx="40" cy="40" r="31" />
      {percent !== null && (
        <circle
          className="donut-value"
          cx="40"
          cy="40"
          r="31"
          pathLength="100"
          strokeDasharray={`${percent} ${100 - percent}`}
          transform="rotate(-90 40 40)"
        />
      )}
      <text x="40" y="44" textAnchor="middle">
        {percent === null ? "?" : `${Math.round(percent)}%`}
      </text>
    </svg>
  );
}
