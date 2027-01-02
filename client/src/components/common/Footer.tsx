import {
  MapPin,
  Mail,
  ArrowUpRight,
} from "lucide-react";

const footerLinks = {
  Platform: ["Report an Issue", "Explore Issues", "Community"],
  Company: ["About Civora", "Our Mission", "Contact Us"],
};

function Footer() {
  return (
    <footer className="bg-[#102b20] px-6 pt-16 text-white md:px-12 lg:px-20">

      <div className="mx-auto max-w-7xl">

        <div className="grid grid-cols-1 gap-12 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              Civora<span className="text-emerald-400">.</span>
            </h2>

            <p className="mt-5 max-w-xs text-sm leading-7 text-gray-300">
              Making Communities Better, Together.
              Empowering citizens to create cleaner,
              safer and better neighbourhoods.
            </p>
          </div>

          {/* Nav. Links */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="mb-5 font-semibold text-emerald-300">
                {heading}
              </h3>

              <ul className="space-y-4">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-gray-300 transition-colors hover:text-white"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div>
            <h3 className="mb-5 font-semibold text-emerald-300">
              Get in Touch
            </h3>

            <div className="space-y-4 text-sm text-gray-300">
              <p className="flex items-start gap-3">
                <MapPin size={18} className="shrink-0 mt-0.5" />
                <span>Building Better Communities</span>
              </p>

              <p className="flex items-start gap-3">
                <Mail size={18} className="shrink-0 mt-0.5" />
                <span>Connect with Civora</span>
              </p>
            </div>

            <a
              href="#"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-3 text-sm font-semibold text-[#102b20] transition-all hover:bg-emerald-300"
            >
              Join the Community
              <ArrowUpRight size={17} />
            </a>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col gap-4 py-7 text-sm text-gray-400 md:flex-row md:items-center md:justify-between">
          <p>© 2026 Civora. All rights reserved.</p>
          <p>Built for better communities. 💚</p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;