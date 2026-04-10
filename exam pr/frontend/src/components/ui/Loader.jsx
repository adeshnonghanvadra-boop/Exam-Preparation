const Loader = ({ label = "Loading..." }) => (
  <div className="card flex min-h-40 items-center justify-center text-sm text-slate-500 dark:text-slate-300">
    {label}
  </div>
);

export default Loader;
