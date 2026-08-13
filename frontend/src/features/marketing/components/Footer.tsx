import Link from "next/link";

// TODO(Absaad): swap the placeholder hrefs below (mailto / #) for real
// destinations once About, Careers, Help Center, Status, and a WhatsApp
// number exist. Nothing here should stay pointed at "#" once you're
// onboarding real shops — a dead footer link is a small trust hit.
const footerLinks: {
  title: string;
  links: { label: string; href: string }[];
}[] = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "Pricing", href: "/#pricing" },
      { label: "Dashboard", href: "/login" },
      { label: "Invoicing", href: "/#features" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/contact" },
      { label: "Contact", href: "/contact" },
      { label: "Careers", href: "/contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "/contact" },
      { label: "WhatsApp", href: "mailto:hello@tijari.app" },
      { label: "Status", href: "/contact" },
    ],
  },
];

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
          {footerLinks.map((group) => (
            <div key={group.title} className="min-w-0">
              <h3 className="font-black">{group.title}</h3>
              <ul className="mt-4 space-y-3">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-slate-400 transition hover:text-white"
                    >
                      {link.label}
                    </Link>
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
