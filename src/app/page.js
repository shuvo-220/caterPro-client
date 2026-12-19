import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  ChefHat,
  Star,
  Utensils,
} from "lucide-react";
import CategorySection from "@/components/home/CategorySection";
import FeaturedPackages from "@/components/home/FeaturedPackages";
import ReviewSection from "@/components/home/ReviewSection";
import ReviewForm from "@/components/home/ReviewForm";

const HomePage = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-300">
              <Star size={15} fill="currentColor" />
              Premium Catering Experience
            </span>

            <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
              Make Every
              <span className="block text-blue-400">Celebration</span>
              Deliciously Special.
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-gray-400">
              From intimate gatherings to grand celebrations, enjoy exceptional
              food and professional catering services tailored to your special
              moments.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/packages"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-4 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
              >
                Explore Packages
                <ArrowRight size={19} />
              </Link>

              <Link
                href="/about"
                className="rounded-xl border border-slate-600 px-7 py-4 font-bold text-white transition hover:bg-slate-800"
              >
                Learn More
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap gap-8 border-t border-slate-800 pt-8">
              <div>
                <h3 className="text-3xl font-extrabold text-white">100+</h3>
                <p className="mt-1 text-sm text-gray-400">Events Served</p>
              </div>
              <div>
                <h3 className="text-3xl font-extrabold text-white">50+</h3>
                <p className="mt-1 text-sm text-gray-400">Menu Options</p>
              </div>
              <div>
                <h3 className="text-3xl font-extrabold text-white">4.9/5</h3>
                <p className="mt-1 text-sm text-gray-400">Customer Rating</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-blue-600/20 blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-800 p-3 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1000"
                alt="Elegant catering event setup"
                className="h-[350px] w-full rounded-2xl object-cover sm:h-[450px]"
              />

              <div className="absolute bottom-7 left-7 right-7 rounded-2xl border border-white/20 bg-white/95 p-5 shadow-xl backdrop-blur">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                    <ChefHat size={25} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Exceptional Food & Service
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Perfect for your special occasions
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto grid max-w-7xl gap-6 px-5 py-16 md:grid-cols-3 lg:px-8">
        {[
          {
            icon: Utensils,
            title: "Delicious Food",
            description:
              "Enjoy carefully prepared menus made for memorable occasions.",
          },
          {
            icon: ChefHat,
            title: "Professional Team",
            description:
              "Experienced catering professionals ready to serve your event.",
          },
          {
            icon: CalendarCheck,
            title: "Easy Booking",
            description:
              "Find your ideal catering package and book with ease.",
          },
        ].map((feature) => (
          <div
            key={feature.title}
            className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="mb-5 inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">
              <feature.icon size={27} />
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              {feature.title}
            </h3>
            <p className="mt-3 leading-7 text-gray-500">
              {feature.description}
            </p>
          </div>
        ))}
      </section>
      <CategorySection />
      <FeaturedPackages />
      <ReviewSection />
      <ReviewForm />
    </div>
  );
};

export default HomePage;
