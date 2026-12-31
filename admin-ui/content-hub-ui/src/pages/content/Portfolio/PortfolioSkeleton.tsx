/** Khung chờ có cùng bố cục với trang thật để nội dung không bị nhảy khi tải xong. */
export default function PortfolioSkeleton() {
  return (
    <div className="pf-page" role="status">
      <span className="visually-hidden">Loading your portfolio...</span>
      <div className="placeholder-glow" aria-hidden="true">
        <div className="pf-header">
          <div className="container">
            <span className="placeholder pf-bone-avatar" />
            <div className="pf-identity">
              <span className="placeholder pf-bone-title" />
              <span className="placeholder pf-bone-line" />
            </div>
          </div>
        </div>
        <div className="container pf-body">
          <div className="pf-aside">
            <div className="pf-card pf-bone-nav" />
            <div className="pf-card pf-bone-progress" />
          </div>
          <div className="pf-main">
            {[1, 2, 3].map((card) => (
              <div key={card} className="pf-card pf-bone-card">
                <span className="placeholder pf-bone-title" />
                <span className="placeholder pf-bone-line" />
                <span className="placeholder pf-bone-box" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
