import { ArrowRight, CalendarRange, CheckCircle2, Sparkles, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  {
    title: "Dynamic Intelligence",
    description: "Algorithmic scheduling engine that maps exam dates and topics into perfectly balanced sprint cycles.",
    icon: <Sparkles size={24} className="text-blue-400" />
  },
  {
    title: "Adaptive Remediation",
    description: "Focus tracking identifies conceptual weaknesses and automatically reallocates prime study hours to catch up.",
    icon: <BookOpen size={24} className="text-blue-400" />
  },
  {
    title: "Precision Metrics",
    description: "Real-time telemetry on chapter coverage, streak adherence, and cumulative revision blocks.",
    icon: <CalendarRange size={24} className="text-blue-400" />
  }
];

const HomePage = () => (
  <div className="space-y-24 pb-20 pt-10">
    <section className="relative overflow-hidden rounded-[32px] bg-hero-mesh px-6 py-24 sm:px-16 shadow-[0_0_80px_rgba(59,130,246,0.15)] ring-1 ring-white/10">
      <div className="grid gap-16 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
        <div className="relative z-10">
          <div className="badge-premium mb-8">
            <Sparkles size={16} />
            Smart scheduling for elite performance
          </div>
          <h1 className="max-w-4xl font-display text-5xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-7xl">
            Command your study <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">architectures.</span>
          </h1>
          <p className="mt-8 max-w-xl text-lg text-slate-400 leading-relaxed">
            SmartPrep orchestrates personalized learning blueprints, dynamically prioritizing weak modules and safeguarding revision hours to ensure uncompromising exam readiness.
          </p>
          <div className="mt-12 flex flex-wrap items-center gap-4">
            <Link to="/signup" className="btn-primary group">
              Deploy Your Plan
              <ArrowRight size={18} className="ml-2 inline-block transition-transform group-hover:translate-x-1" />
            </Link>
            <Link to="/login" className="btn-secondary">
              Access Portal
            </Link>
          </div>
        </div>

        <div className="relative z-10 grid gap-6">
          <div className="premium-card relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Exam Horizon</p>
                <p className="mt-2 font-display text-5xl font-bold text-white">18 d</p>
              </div>
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 border border-white/10 shadow-inner">
                <CalendarRange size={32} className="text-blue-400" />
              </div>
            </div>
            <div className="mt-8">
               <div className="mb-2 flex justify-between text-xs text-slate-400">
                  <span>Sprint Progress</span>
                  <span className="text-blue-400">75%</span>
               </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                <div className="h-full w-3/4 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
              </div>
            </div>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="premium-card group relative">
               <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Yield Risk</p>
              <p className="mt-3 font-display text-3xl font-bold text-white">5 items</p>
            </div>
            <div className="premium-card group relative">
               <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Safety Buffer</p>
              <p className="mt-3 font-display text-3xl font-bold text-white">4 slots</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="px-4">
      <div className="mb-16 text-center">
        <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">Platform Capabilities</h2>
        <p className="mt-4 text-slate-400">Built for predictability and supreme leverage over academic material.</p>
      </div>
      <div className="grid gap-8 md:grid-cols-3">
        {features.map((feature, i) => (
          <div key={feature.title} className="premium-card group relative overflow-hidden" style={{ transitionDelay: `${i * 50}ms` }}>
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-blue-500/5 blur-[50px] transition-all group-hover:bg-blue-500/20" />
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 border border-white/10 ring-1 ring-inset ring-white/5 transition-transform group-hover:scale-110">
              {feature.icon}
            </div>
            <h3 className="font-display text-xl font-semibold text-white">{feature.title}</h3>
            <p className="mt-4 text-sm leading-7 text-slate-400">{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  </div>
);

export default HomePage;
