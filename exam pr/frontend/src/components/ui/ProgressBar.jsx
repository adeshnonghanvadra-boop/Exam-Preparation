const ProgressBar = ({ value, color = "bg-cyan-500" }) => (
  <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800">
    <div className={`h-3 rounded-full ${color} transition-all duration-500`} style={{ width: `${value}%` }} />
  </div>
);

export default ProgressBar;
