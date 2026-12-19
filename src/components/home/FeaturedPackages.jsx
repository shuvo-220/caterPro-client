import Link from "next/link";
import api from "@/lib/axios";
import { ArrowRight, Users, Tag } from "lucide-react";

const FeaturedPackages = async () => {
  let packages = [];

  try {
    const response = await api.get("/packages");
    packages = response.data.packages || [];
  } catch (error) {
    console.error("Package loading error:", error.message);
  }

  const availablePackages = packages
    .filter((item) => item.isAvailable)
    .slice(0, 6);

  return (
    <section className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 font-bold uppercase tracking-widest text-blue-600">
              Our Packages
            </p>
            <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Explore Our Catering Packages
            </h2>
            <p className="mt-3 text-gray-500">
              Delicious menus designed for every celebration.
            </p>
          </div>

          <Link
            href="/packages"
            className="flex items-center gap-2 font-bold text-blue-600 hover:text-blue-700"
          >
            View All <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {availablePackages.map((item) => (
            <div
              key={item._id}
              className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="h-56 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold text-slate-900">
                  {item.name}
                </h3>

                <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-500">
                  {item.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-2">
                    <Users size={17} className="text-blue-600" />
                    {item.minGuests} - {item.maxGuests} Guests
                  </span>
                  <span className="flex items-center gap-2">
                    <Tag size={17} className="text-blue-600" />
                    Per Person
                  </span>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5">
                  <div>
                    <p className="text-xs text-gray-500">Starting from</p>
                    <p className="text-xl font-extrabold text-blue-600">
                      ৳{Number(item.pricePerPerson).toLocaleString("en-BD")}
                    </p>
                  </div>

                  <Link
                    href={`/packages/${item._id}`}
                    className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
                  >
                    Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {availablePackages.length === 0 && (
          <p className="py-10 text-center text-gray-500">
            No packages available right now.
          </p>
        )}
      </div>
    </section>
  );
};

export default FeaturedPackages;
