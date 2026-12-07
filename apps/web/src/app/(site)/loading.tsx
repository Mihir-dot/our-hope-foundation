export default function Loading() {
  return (
    <div className="route-skeleton" aria-busy="true" aria-label="Loading page">
      <div className="route-skeleton-hero" />
      <div className="container route-skeleton-body">
        <div className="route-skeleton-line wide" />
        <div className="route-skeleton-line" />
        <div className="route-skeleton-line mid" />
        <div className="route-skeleton-cards">
          <div className="route-skeleton-card" />
          <div className="route-skeleton-card" />
          <div className="route-skeleton-card" />
        </div>
      </div>
    </div>
  );
}
