import {
  FileText,
  CheckCircle2,
  Users,
  MapPinned,
} from "lucide-react";

const stats = [
  {
    id: 1,
    label: "Issues Reported",
    value: "1,240+",
    icon: FileText,
  },
  {
    id: 2,
    label: "Issues Resolved",
    value: "860+",
    icon: CheckCircle2,
  },
  {
    id: 3,
    label: "Active Citizens",
    value: "2,500+",
    icon: Users,
  },
  {
    id: 4,
    label: "Communities Connected",
    value: "35+",
    icon: MapPinned,
  },
];


function ImpactStats() {
  return (
    <section className="bg-[#183b2b] px-6 py-20 md:px-12 lg:px-20">
      <div className="mx-auto max-w-7xl">

        {/* Sec. Heading */}
        <div className="mb-14 text-center">
          <span className="text-sm font-semibold uppercase tracking-widest text-emerald-300">
            Our Growing Impact
          </span>

          <h2 className="mt-4 text-3xl font-bold text-white md:text-4xl">
            Small Actions. Meaningful Change.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-gray-300">
            Every report, every contribution and every resolved issue
            brings us closer to better neighbourhoods.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-7 text-center transition-all duration-300 hover:-translate-y-2 hover:bg-white/10"
              >
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                  <Icon size={27} />
                </div>

                <h3 className="text-3xl font-bold text-white md:text-4xl">
                  {stat.value}
                </h3>

                <p className="mt-3 text-sm font-medium text-gray-300">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

export default ImpactStats;