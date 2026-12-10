import {
  MapPinned,
  UsersRound,
  Eye,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react'

const benefits = [
  {
    icon: MapPinned,
    title: 'Location-Based Reporting',
    description:
      'Report civic problems with photographs and precise locations so issues can be identified and addressed.',
  },
  {
    icon: UsersRound,
    title: 'Community Participation',
    description:
      'Bring residents together to support existing complaints and highlight problems affecting their neighbourhood.',
  },
  {
    icon: Eye,
    title: 'Transparent Resolution',
    description:
      'Follow every stage of a complaint and see how authorities respond to reported problems.',
  },
]

function AboutSection() {
  return (
    <section
      id="about"
      className="bg-white py-24 px-6 md:px-16"
    >
      <div className="max-w-7xl mx-auto">

        {/* Section Heading */}
        <div className="grid md:grid-cols-2 gap-12 items-end mb-16">

          <div>
            <span className="text-emerald-700 font-semibold text-sm uppercase tracking-[0.2em]">
              About Civora
            </span>

            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 leading-tight mt-5">
              Better neighbourhoods
              <br />
              start with <span className="text-emerald-700">us.</span>
            </h2>
          </div>

          <p className="text-slate-500 text-lg leading-8 max-w-xl">
            Every neighbourhood has problems that deserve attention.
            But reporting an issue should be more than submitting a
            complaint. Civora makes it easier for communities to
            come together, raise their voices, and follow progress
            towards meaningful change.
          </p>

        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8">

          {/* Left Feature Card */}
          <div className="bg-[#EAF3EC] rounded-[2rem] p-8 md:p-12 relative overflow-hidden">

            <div className="absolute -right-20 -top-20 w-64 h-64 bg-emerald-200/40 rounded-full blur-3xl" />

            <div className="relative z-10">

              <div className="bg-white w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm">
                <UsersRound
                  size={27}
                  className="text-emerald-700"
                />
              </div>

              <h3 className="text-3xl font-bold text-slate-900 mt-8 max-w-sm">
                Your neighbourhood deserves a better tomorrow.
              </h3>

              <p className="text-slate-600 leading-7 mt-5 max-w-md">
                From a damaged road to an overflowing garbage bin,
                every reported issue matters. Civora gives citizens
                a shared space to make local problems visible.
              </p>

              <div className="mt-9 space-y-4">

                {[
                  'Make local problems visible',
                  'Bring community voices together',
                  'Track progress transparently',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle2
                      size={20}
                      className="text-emerald-700 shrink-0"
                    />

                    <span className="text-slate-700 font-medium">
                      {item}
                    </span>
                  </div>
                ))}

              </div>

            </div>
          </div>

          {/* Right Feature Cards */}
          <div className="flex flex-col gap-5">

            {benefits.map((benefit, index) => {
              const Icon = benefit.icon

              return (
                <div
                  key={benefit.title}
                  className="group flex gap-5 items-start p-7 rounded-[1.5rem] border border-slate-100 hover:border-emerald-200 hover:shadow-lg hover:-translate-y-1 transition duration-300"
                >

                  <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl shrink-0 group-hover:bg-emerald-700 group-hover:text-white transition">
                    <Icon size={25} />
                  </div>

                  <div className="flex-1">

                    <div className="flex justify-between items-center gap-3">
                      <h3 className="text-xl font-bold text-slate-900">
                        {benefit.title}
                      </h3>

                      <ArrowUpRight
                        size={20}
                        className="text-slate-300 group-hover:text-emerald-700 transition shrink-0"
                      />
                    </div>

                    <p className="text-slate-500 leading-7 mt-3">
                      {benefit.description}
                    </p>

                  </div>

                  <span className="hidden sm:block text-sm font-semibold text-emerald-700">
                    0{index + 1}
                  </span>

                </div>
              )
            })}

          </div>

        </div>

      </div>
    </section>
  )
}

export default AboutSection