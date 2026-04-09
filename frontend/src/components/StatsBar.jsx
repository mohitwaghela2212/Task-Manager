function StatsBar({ total, active, completed }) {
  return (
    <div className="stats-bar">
      <div className="stat-card">
        <div className="stat-number total">{total}</div>
        <div className="stat-label">Total</div>
      </div>
      <div className="stat-card">
        <div className="stat-number active">{active}</div>
        <div className="stat-label">Active</div>
      </div>
      <div className="stat-card">
        <div className="stat-number done">{completed}</div>
        <div className="stat-label">Done</div>
      </div>
    </div>
  );
}

export default StatsBar;
