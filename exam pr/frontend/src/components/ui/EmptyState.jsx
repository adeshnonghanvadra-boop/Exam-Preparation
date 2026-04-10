const EmptyState = ({ title, description, action }) => (
  <div className="card text-center">
    <h3 className="font-display text-xl font-semibold">{title}</h3>
    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{description}</p>
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);

export default EmptyState;
