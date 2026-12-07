export default function AdminLoading() {
  return (
    <div className="admin-route-skeleton" aria-busy="true" aria-label="Loading">
      <div className="admin-route-skeleton-head">
        <div className="route-skeleton-line mid" />
        <div className="route-skeleton-line wide" />
      </div>
      <div className="admin-route-skeleton-grid">
        <div className="route-skeleton-card" />
        <div className="route-skeleton-card" />
        <div className="route-skeleton-card" />
        <div className="route-skeleton-card" />
      </div>
      <div className="route-skeleton-line" />
      <div className="route-skeleton-line mid" />
    </div>
  );
}
