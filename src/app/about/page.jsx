"use client";

import Link from "next/link";
import {
  UtensilsCrossed,
  Target,
  Eye,
  Heart,
  ShieldCheck,
  CalendarCheck,
  Users,
  ChefHat,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Handshake,
  Clock,
} from "lucide-react";

const values = [
  {
    icon: ShieldCheck,
    title: "Trusted Service",
    description:
      "We connect customers with reliable catering managers and help ensure a smooth booking experience.",
  },
  {
    icon: Heart,
    title: "Customer First",
    description:
      "Your satisfaction matters. We focus on making every event planning experience simple and enjoyable.",
  },
  {
    icon: Sparkles,
    title: "Quality & Excellence",
    description:
      "We believe every event deserves quality food, professional service, and attention to detail.",
  },
  {
    icon: Handshake,
    title: "Strong Partnerships",
    description:
      "We help customers and catering professionals connect, collaborate, and grow together.",
  },
];

const steps = [
  {
    number: "01",
    icon: UtensilsCrossed,
    title: "Explore Packages",
    description:
      "Browse our catering packages and discover services that match your event and budget.",
  },
  {
    number: "02",
    icon: CalendarCheck,
    title: "Book Your Event",
    description:
      "Choose a package and submit your event date, location, and guest information.",
  },
  {
    number: "03",
    icon: CheckCircle2,
    title: "Get Confirmation",
    description:
      "Our catering managers review your request and confirm the booking details.",
  },
  {
    number: "04",
    icon: ChefHat,
    title: "Enjoy Your Event",
    description:
      "Let the professionals handle the catering while you enjoy your special occasion.",
  },
];

const audiences = [
  {
    icon: Users,
    title: "For Customers",
    description:
      "Discover catering packages, compare options, book events, manage reservations, and share your experience through reviews.",
  },
  {
    icon: ChefHat,
    title: "For Catering Managers",
    description:
      "Manage catering packages, handle booking requests, organize event progress, and grow your catering business.",
  },
  {
    icon: ShieldCheck,
    title: "For Administrators",
    description:
      "Manage users, oversee platform activities, maintain service quality, and keep the platform running smoothly.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white text-slate-800">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#0B1739] px-5 py-24 text-white md:py-32">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-300/30 bg-blue-400/10 px-4 py-2 text-sm font-medium text-blue-200">
              <Sparkles size={16} />
              Get to Know CaterPro
            </span>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
              Making Every Event
              <span className="block text-blue-400">
                Special & Memorable
              </span>
            </h1>

            <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 md:text-lg">
              CaterPro is a catering service management platform that brings
              customers and professional catering managers together. We make
              discovering catering services and organizing events easier,
              smarter, and more convenient.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/packages"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 font-semibold text-white transition hover:bg-blue-700"
              >
                Explore Packages
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/contact"
                className="rounded-xl border border-white/30 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="px-5 py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-2">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
              Who We Are
            </span>

            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#0B1739] md:text-4xl">
              Your Trusted Partner for Every Occasion
            </h2>

            <p className="mt-6 leading-8 text-slate-600">
              Planning an event should be exciting, not stressful. At CaterPro,
              our goal is to simplify the catering experience by bringing
              everything together in one convenient platform.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              Whether you are planning a wedding, birthday party, corporate
              event, or private gathering, CaterPro helps you explore catering
              options, submit bookings, and stay connected with catering
              professionals.
            </p>

            <div className="mt-8 space-y-4">
              {[
                "Easy-to-explore catering packages",
                "Convenient online event booking",
                "Transparent package information",
                "Organized booking and payment management",
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-3">
                  <CheckCircle2
                    size={21}
                    className="shrink-0 text-blue-600"
                  />
                  <span className="font-medium text-slate-700">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-blue-100/70 blur-2xl" />
            <div className="relative rounded-3xl bg-gradient-to-br from-[#0B1739] to-blue-800 p-8 text-white shadow-2xl md:p-12">
              <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
                <UtensilsCrossed size={34} />
              </div>

              <h3 className="text-3xl font-bold">
                Great Events Start with Great Planning.
              </h3>

              <p className="mt-5 leading-8 text-blue-100">
                From discovering the right catering package to managing your
                booking, CaterPro helps bring your event plans together.
              </p>

              <div className="mt-10 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/10 bg-white/10 p-5">
                  <Users size={26} className="mb-3 text-blue-300" />
                  <p className="font-bold">Customers</p>
                  <p className="mt-1 text-sm text-blue-100">
                    Easy booking
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/10 p-5">
                  <ChefHat size={26} className="mb-3 text-blue-300" />
                  <p className="font-bold">Professionals</p>
                  <p className="mt-1 text-sm text-blue-100">
                    Better management
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-slate-50 px-5 py-20 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
              Our Purpose
            </span>
            <h2 className="mt-4 text-3xl font-extrabold text-[#0B1739] md:text-4xl">
              Our Mission & Vision
            </h2>
            <p className="mt-4 leading-7 text-slate-500">
              Everything we do is driven by our commitment to making catering
              services more accessible and manageable.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-xl md:p-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                <Target size={29} />
              </div>
              <h3 className="mt-7 text-2xl font-bold text-[#0B1739]">
                Our Mission
              </h3>
              <p className="mt-4 leading-8 text-slate-600">
                To simplify event catering by providing a reliable platform
                where customers can discover services, make bookings, and
                communicate with catering professionals with confidence.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-xl md:p-10">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
                <Eye size={29} />
              </div>
              <h3 className="mt-7 text-2xl font-bold text-[#0B1739]">
                Our Vision
              </h3>
              <p className="mt-4 leading-8 text-slate-600">
                To become a trusted destination for catering service
                management, helping customers plan memorable events and
                empowering catering professionals to grow their businesses.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="px-5 py-20 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
              What Matters to Us
            </span>
            <h2 className="mt-4 text-3xl font-extrabold text-[#0B1739] md:text-4xl">
              Our Core Values
            </h2>
            <p className="mt-4 leading-7 text-slate-500">
              The principles that guide our platform and shape the experience
              we aim to deliver.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => {
              const Icon = value.icon;

              return (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                    <Icon size={28} />
                  </div>

                  <h3 className="mt-6 text-xl font-bold text-[#0B1739]">
                    {value.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Who We Serve */}
      <section className="bg-[#0B1739] px-5 py-20 text-white md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-blue-300">
              Our Community
            </span>
            <h2 className="mt-4 text-3xl font-extrabold md:text-4xl">
              Built for Everyone
            </h2>
            <p className="mt-4 leading-7 text-slate-300">
              CaterPro brings three important parts of the catering experience
              together in one platform.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {audiences.map((audience, index) => {
              const Icon = audience.icon;

              return (
                <div
                  key={index}
                  className="rounded-2xl border border-white/10 bg-white/5 p-8 transition hover:bg-white/10"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/20 text-blue-300">
                    <Icon size={29} />
                  </div>

                  <h3 className="mt-6 text-xl font-bold">
                    {audience.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-slate-300">
                    {audience.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-5 py-20 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
              Simple Process
            </span>
            <h2 className="mt-4 text-3xl font-extrabold text-[#0B1739] md:text-4xl">
              How CaterPro Works
            </h2>
            <p className="mt-4 leading-7 text-slate-500">
              Planning your next event is easier with a simple and organized
              booking process.
            </p>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={index} className="relative text-center">
                  <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-blue-700">
                    <Icon size={34} />
                    <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-7 text-xl font-bold text-[#0B1739]">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-20 md:pb-28">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 to-[#0B1739] px-7 py-14 text-center text-white md:px-16 md:py-20">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <Clock size={29} />
          </div>

          <h2 className="mt-7 text-3xl font-extrabold md:text-4xl">
            Ready to Plan Your Next Event?
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-blue-100">
            Discover the right catering package for your special occasion and
            let CaterPro make your event planning experience easier.
          </p>

          <Link
            href="/packages"
            className="mt-9 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 font-bold text-blue-800 transition hover:bg-blue-50"
          >
            Explore Catering Packages
            <ArrowRight size={19} />
          </Link>
        </div>
      </section>
    </main>
  );
}
