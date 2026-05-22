import Link from "next/link";

const footerLinks = {
  Product: ["Features", "Pricing", "Dashboard", "Invoicing"],
  Company: ["About", "Contact", "Careers"],
  Support: ["Help Center", "WhatsApp", "Status"],
};

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#020617] px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.4fr_2fr]">
        <div>
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#10B981] text-sm font-black text-[#020617]">
              TJ
            </div>
            <span className="text-xl font-bold tracking-tight">Tijari</span>
          </Link>

          <p className="mt-5 max-w-md leading-7 text-slate-400">
            Modern inventory, sales, and invoicing software for African
            businesses.
          </p>

          <p className="mt-6 text-sm text-slate-500">
            © 2026 Tijari. Built for African commerce.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-3">
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-black">{title}</h3>
              <ul className="mt-4 space-y-3">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-slate-400 transition hover:text-white"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
