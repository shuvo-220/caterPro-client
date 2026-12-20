import Link from "next/link";
import {
  UtensilsCrossed,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 lg:grid-cols-4 lg:px-8">

        {/* Brand */}
        <div>
          <Link href="/" className="mb-5 flex items-center gap-2">
            <div className="rounded-xl bg-blue-600 p-2 text-white">
              <UtensilsCrossed size={23} />
            </div>
            <span className="text-2xl font-extrabold text-white">
              Cater<span className="text-blue-500">Pro</span>
            </span>
          </Link>

          <p className="max-w-xs text-sm leading-7 text-gray-400">
            Making every celebration memorable with exceptional catering
            services, delicious food, and professional event experiences.
          </p>

          {/* Social Icons */}
          <div className="mt-6 flex items-center gap-3">
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 transition hover:-translate-y-1 hover:bg-blue-600"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.5 1.6-1.5h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4Z" />
              </svg>
            </a>

            <a
              href="https://www.instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 transition hover:-translate-y-1 hover:bg-pink-600"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.8" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>

            <a
              href="https://www.linkedin.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 transition hover:-translate-y-1 hover:bg-blue-700"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                <path d="M5.2 3.5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM3.6 9h3.2v11H3.6V9Zm5.2 0h3.1v1.5h.1c.4-.8 1.5-1.8 3.1-1.8 3.3 0 3.9 2.2 3.9 5V20h-3.2v-5.6c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8V20H8.8V9Z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-5 text-lg font-bold text-white">Quick Links</h3>
          <ul className="space-y-3 text-sm text-gray-400">
            <li><Link href="/" className="transition hover:text-blue-400">Home</Link></li>
            <li><Link href="/packages" className="transition hover:text-blue-400">Packages</Link></li>
            <li><Link href="/categories" className="transition hover:text-blue-400">Categories</Link></li>
            <li><Link href="/about" className="transition hover:text-blue-400">About Us</Link></li>
          </ul>
        </div>

        {/* Services */}
        <div>
          <h3 className="mb-5 text-lg font-bold text-white">Our Services</h3>
          <ul className="space-y-3 text-sm text-gray-400">
            <li>Wedding Catering</li>
            <li>Birthday Catering</li>
            <li>Corporate Events</li>
            <li>Private Party Catering</li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-5 text-lg font-bold text-white">Contact Us</h3>
          <ul className="space-y-4 text-sm text-gray-400">
            <li className="flex items-center gap-3">
              <Mail size={18} className="shrink-0 text-blue-400" />
              <a href="mailto:support@caterpro.com" className="hover:text-blue-400">
                support@caterpro.com
              </a>
            </li>

            <li className="flex items-center gap-3">
              <Phone size={18} className="shrink-0 text-blue-400" />
              <a href="tel:+8801700000000" className="hover:text-blue-400">
                +880 1700-000000
              </a>
            </li>

            <li className="flex items-center gap-3">
              <MapPin size={18} className="shrink-0 text-blue-400" />
              Dhaka, Bangladesh
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-center text-sm text-gray-500 md:flex-row lg:px-8">
          <p>© {new Date().getFullYear()} CaterPro. All rights reserved.</p>
          <p>Made with care for memorable celebrations.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
