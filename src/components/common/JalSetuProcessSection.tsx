import {
  BadgeCheck,
  CircleCheck,
  ClipboardPlus,
  MapPinned,
  Wrench,
} from 'lucide-react';

const jalSetuSteps = [
  {
    title: 'Report',
    description: 'Share the issue and add a photo.',
    detail: 'Report received',
    icon: <ClipboardPlus className="w-6 h-6" />,
    accent: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    number: 'text-emerald-200',
  },
  {
    title: 'Locate',
    description: 'Pinpoint the affected location.',
    detail: 'Location confirmed',
    icon: <MapPinned className="w-6 h-6" />,
    accent: 'bg-lime-50 text-lime-700 border-lime-100',
    number: 'text-lime-200',
  },
  {
    title: 'Verify',
    description: 'Municipal staff confirm the report.',
    detail: 'Verified by staff',
    icon: <BadgeCheck className="w-6 h-6" />,
    accent: 'bg-teal-50 text-teal-700 border-teal-100',
    number: 'text-teal-200',
  },
  {
    title: 'Assign & Repair',
    description: 'The right field team is dispatched.',
    detail: 'Repair underway',
    icon: <Wrench className="w-6 h-6" />,
    accent: 'bg-green-50 text-green-700 border-green-100',
    number: 'text-green-200',
  },
];

export function JalSetuProcessSection() {
  return (
    <section
      aria-labelledby="jalsetu-steps-title"
      className="block overflow-hidden rounded-2xl border border-emerald-100/90 bg-gradient-to-br from-white via-emerald-50 to-teal-50 px-4 py-5 shadow-sm sm:rounded-3xl sm:px-7 sm:py-8 sm:shadow-[0_22px_55px_rgba(15,23,42,0.06)] lg:px-9 lg:py-9"
    >
      <div className="mb-5 text-center sm:mb-8">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-emerald-700">
          Transparent Municipal Workflow
        </p>
        <h2
          id="jalsetu-steps-title"
          className="mt-2 text-xl font-extrabold text-slate-900 tracking-tight sm:text-3xl"
        >
          How JalSetu Works
        </h2>
        <p className="mt-1.5 text-xs text-slate-600 sm:mt-2 sm:text-sm">
          From your first report to a verified repair.
        </p>
      </div>

      <ol className="relative grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 lg:gap-5 lg:before:pointer-events-none lg:before:absolute lg:before:left-8 lg:before:right-8 lg:before:top-12 lg:before:h-0.5 lg:before:bg-gradient-to-r lg:before:from-emerald-300 lg:before:via-teal-300 lg:before:to-green-300 lg:before:content-['']">
        {jalSetuSteps.map((step, index) => (
          <li key={step.title} className="relative z-10 min-w-0">
            <article className="group relative isolate flex h-full min-h-[210px] sm:min-h-[240px] flex-col overflow-hidden rounded-2xl border border-white/90 bg-white/95 p-4 sm:p-5 shadow-[0_14px_34px_rgba(15,23,42,0.08)] ring-1 ring-emerald-100/80 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_20px_42px_rgba(5,150,105,0.14)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white via-white to-emerald-50 opacity-80 transition-opacity duration-300 group-hover:opacity-100"
              />
              <div className="relative z-10 flex h-12 sm:h-14 items-center justify-between">
                <span
                  className={`font-serif text-5xl sm:text-6xl font-black leading-none opacity-80 ${step.number}`}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span
                  className={`flex h-11 w-11 sm:h-13 sm:w-13 items-center justify-center rounded-2xl border shadow-sm ring-4 ring-white/70 transition-all duration-300 group-hover:scale-105 group-hover:shadow-md ${step.accent}`}
                >
                  {step.icon}
                </span>
              </div>
              <h3 className="relative z-10 mt-4 text-base font-extrabold text-slate-900 tracking-tight">
                {step.title}
              </h3>
              <p className="relative z-10 mt-1 flex-1 text-xs sm:text-sm leading-relaxed text-slate-600">
                {step.description}
              </p>
              <div className="relative z-10 mt-4 border-t border-emerald-100/90 pt-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                  <CircleCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>{step.detail}</span>
                </span>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}