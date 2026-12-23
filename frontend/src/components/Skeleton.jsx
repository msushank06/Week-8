export default function Skeleton() {
  return <div className="task-grid" aria-label="Loading tasks" aria-busy="true">
    {[1, 2, 3].map((item) => <div className="task-card skeleton-card" key={item}><div className="skeleton-line short" /><div className="skeleton-line title" /><div className="skeleton-line" /><div className="skeleton-line medium" /></div>)}
  </div>;
}
