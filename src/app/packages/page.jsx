"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Search,
  Package,
  Users,
  ArrowRight,
  Loader2,
  ChefHat,
} from "lucide-react";
import api from "@/lib/axios";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);

export default function PackagesPage() {
  const [packages, setPackages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  // Read category from URL safely on the client
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const categoryFromUrl = params.get("category");

    setSelectedCategory(categoryFromUrl || "All");
  }, []);

  // Fetch packages and categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [packageResponse, categoryResponse] = await Promise.all([
          api.get("/packages"),
          api.get("/categories"),
        ]);

        setPackages(
          (packageResponse.data.packages || []).filter(
            (item) => item.isAvailable !== false
          )
        );

        setCategories(
          (categoryResponse.data.categories || []).filter(
            (category) => category.isActive !== false
          )
        );
      } catch (error) {
        console.error("Failed to fetch packages:", error);
        toast.error("Failed to load packages.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredPackages = useMemo(() => {
    return packages.filter((item) => {
      const matchesSearch = item.name
        ?.toLowerCase()
        .includes(search.toLowerCase());

      const categoryName = item.category?.name || "";

      const matchesCategory =
        selectedCategory === "All" ||
        categoryName.toLowerCase() === selectedCategory.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [packages, search, selectedCategory]);

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-slate-950 px-5 py-16 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-blue-400">
            Our Catering Collection
          </p>

          <h1 className="text-3xl font-extrabold sm:text-5xl">
            Explore Our Catering Packages
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-slate-300">
            Discover delicious catering packages designed for your special
            events, celebrations, and gatherings.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="mb-8 space-y-5">
          <div className="relative max-w-md">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search catering packages..."
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory("All")}
              className={`rounded-full px-5 py-2 text-sm font-semibold ${
                selectedCategory === "All"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-600 hover:bg-blue-50"
              }`}
            >
              All Packages
            </button>

            {categories.map((category) => (
              <button
                key={category._id}
                onClick={() => setSelectedCategory(category.name)}
                className={`rounded-full px-5 py-2 text-sm font-semibold ${
                  selectedCategory === category.name
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-600 hover:bg-blue-50"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {!loading && (
          <p className="mb-5 text-sm text-gray-500">
            Showing {filteredPackages.length} of {packages.length} packages
          </p>
        )}

        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center">
            <Package className="mx-auto mb-4 h-12 w-12 text-gray-300" />

            <h2 className="text-xl font-bold text-gray-800">
              No Packages Found
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              No packages available in this category.
            </p>

            <button
              onClick={() => {
                setSelectedCategory("All");
                setSearch("");
              }}
              className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white"
            >
              Show All Packages
            </button>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPackages.map((item) => (
              <article
                key={item._id}
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="h-56 overflow-hidden bg-gray-100">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <ChefHat size={48} className="text-gray-300" />
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                    {item.category?.name || "Catering"}
                  </span>

                  <h2 className="mt-3 text-xl font-bold text-gray-900">
                    {item.name}
                  </h2>

                  <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-gray-500">
                    {item.description || "Discover this catering package."}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-gray-400">
                        Price per person
                      </p>
                      <p className="mt-1 text-lg font-extrabold text-blue-600">
                        {formatCurrency(item.pricePerPerson)}
                      </p>
                    </div>

                    <div className="text-right text-sm text-gray-500">
                      <Users size={17} className="ml-auto mb-1 text-blue-600" />
                      <p>
                        {item.minGuests || 0} - {item.maxGuests || "Any"}
                      </p>
                      <p className="text-xs">Guests</p>
                    </div>
                  </div>

                  <Link
                    href={`/packages/${item._id}`}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-600"
                  >
                    View Details
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
