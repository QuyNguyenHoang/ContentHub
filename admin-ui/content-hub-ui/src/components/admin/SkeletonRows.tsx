const WIDTHS = ["72%", "54%", "88%", "63%", "79%", "48%"];

export default function SkeletonRows({ count = 6 }: { count?: number }) {
  return (
    <div className="ad-skeleton-rows" role="status">
      <span className="ad-sr">Loading</span>
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className="ad-skeleton"
          style={{ width: WIDTHS[index % WIDTHS.length] }}
        />
      ))}
    </div>
  );
}
