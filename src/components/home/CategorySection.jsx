import Link from "next/link";
import { ArrowRight, Utensils } from "lucide-react";

const CategorySection = async () => {
  let categories = [];

  try {
    const API_URL = process.env.NEXT_PUBLIC_API_URL;

    const response = await fetch(`${API_URL}/categories`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();

    categories = data.categories || [];
  } catch (error) {
    console.error("Home Category Loading Error:", error);
  }

  const activeCategories = categories
    .filter((category) => category.isActive)
    .slice(0, 6);

  return (
    <section className="bg-gray-50 py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">

        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 font-bold uppercase tracking-widest text-blue-600">
              Explore Categories
            </p>

            <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Catering For Every Occasion
            </h2>

            <p className="mt-3 text-gray-500">
              Find the perfect catering service for your event.
            </p>
          </div>

          <Link
            href="/categories"
            className="flex items-center gap-2 font-bold text-blue-600 hover:text-blue-700"
          >
            View All <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {activeCategories.map((category) => (
            <Link
              href={`/categories/${category._id}`}
              key={category._id}
              className="group overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative h-52 overflow-hidden">
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="flex items-center justify-between p-5">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {category.name}
                  </h3>

                  <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                    {category.description}
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 p-3 text-blue-600">
                  <Utensils size={19} />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {activeCategories.length === 0 && (
          <p className="py-10 text-center text-gray-500">
            No categories available right now.
          </p>
        )}

      </div>
    </section>
  );
};

export default CategorySection;
