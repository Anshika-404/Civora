import {
  MapPin,
  UsersRound,
  MapPinned,
  ClipboardCheck,
  ArrowUpRight,
} from "lucide-react";


interface Feature {
  id: number;
  title: string;
  description: string;
  icon: React.ElementType;
}
const features: Feature[] = [
  {
    id: 1,
    title: "Smart Issue Reporting",
    description:
      "Report civic problems with photos, descriptions and precise location.",
    icon: MapPin,
  },
  {
    id: 2,
    title: "Community Support",
    description:
      "Support existing complaints and help important issues get noticed.",
    icon: UsersRound,
  },
  {
    id: 3,
    title: "Neighbourhood Insights",
    description:
      "Discover civic issues and explore what's happening around your area.",
    icon: MapPinned,
  },
  {
    id: 4,
    title: "Transparent Tracking",
    description:
      "Follow every complaint from initial reporting to final resolution.",
    icon: ClipboardCheck,
  },
];

function CoreFeatures() {
  return (
    <section id="features" className="bg-[#f7f8f4] px-6 py-24 md:px-12 lg:px-20">

      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-14 max-w-2xl">
          <span className="mb-4 inline-block rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800">
            WHAT MAKES CIVORA DIFFERENT
          </span>

          <h2 className="text-3xl font-bold leading-tight tracking-tight text-[#183b2b] md:text-4xl lg:text-5xl">
            Everything Your Community Needs
            <span className="text-emerald-700"> to Make a Difference.</span>
          </h2>

          <p className="mt-5 text-base leading-7 text-gray-600 md:text-lg">
            From reporting everyday problems to tracking real progress,
            Civora brings citizens and communities together to create
            better neighbourhoods.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.id}
                className="group relative rounded-2xl border border-[#e5eae3] bg-white p-7 transition-all duration-300 hover:-translate-y-2 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-900/5"
              >
                {/* Icon */}
                <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 transition-colors duration-300 group-hover:bg-[#183b2b] group-hover:text-white">
                  <Icon size={27} strokeWidth={1.8} />
                </div>

                {/* Content */}
                <h3 className="mb-3 text-xl font-semibold text-[#183b2b]">
                  {feature.title}
                </h3>

                <p className="text-sm leading-7 text-gray-600">
                  {feature.description}
                </p>

                {/* Decorative Arrow */}
                <div className="mt-6 flex items-center justify-end text-emerald-800 transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowUpRight size={21} />
                </div>

              </div>
            );
          })}

        </div>
      </div>
    </section>
  );
}

export default CoreFeatures;