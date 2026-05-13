import './SkeletonLoader.css';

export default function SkeletonLoader({ count = 3 }) {
  return (
    <div className="skeleton-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton-type" />
          <div className="skeleton-title" />
          <div className="skeleton-meta" />
          <div className="skeleton-divider" />
          <div className="skeleton-content" />
          <div className="skeleton-footer" />
        </div>
      ))}
    </div>
  );
}
