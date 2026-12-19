import Link from "next/link";
import {
  UtensilsCrossed,
  Mail,
  Phone,
  MapPin,
  Globe,
} from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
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

          <div className="mt-6 flex gap-3">
            <a
              href="https://www.facebook.com/"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="rounded-lg bg-slate-800 p-2.5 hover:bg-blue-600 hover:text-white"
            >
              <Globe size={19} />
            </a>
          </div>
        </div>

        <div>
          <h3 className="mb-5 text-lg font-bold text-white">Quick Links</h3>
          <ul className="space-y-3 text-sm text-gray-400">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/packages">Packages</Link></li>
            <li><Link href="/categories">Categories</Link></li>
            <li><Link href="/about">About Us</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-5 text-lg font-bold text-white">Our Services</h3>
          <ul className="space-y-3 text-sm text-gray-400">
            <li>Wedding Catering</li>
            <li>Birthday Catering</li>
            <li>Corporate Events</li>
            <li>Private Party Catering</li>
          </ul>
        </div>

        <div>
          <h3 className="mb-5 text-lg font-bold text-white">Contact Us</h3>
          <ul className="space-y-4 text-sm text-gray-400">
            <li className="flex items-center gap-3">
              <Mail size={18} className="text-blue-400" />
              support@caterpro.com
            </li>
            <li className="flex items-center gap-3">
              <Phone size={18} className="text-blue-400" />
              +880 1700-000000
            </li>
            <li className="flex items-center gap-3">
              <MapPin size={18} className="shrink-0 text-blue-400" />
              Dhaka, Bangladesh
            </li>
          </ul>
        </div>
      </div>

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
