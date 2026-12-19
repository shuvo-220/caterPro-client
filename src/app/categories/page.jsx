"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowRight,
  Loader2,
  FolderOpen,
  ChefHat,
} from "lucide-react";
import api from "@/lib/axios";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);

        const { data } = await api.get("/categories");

        setCategories(
          (data.categories || []).filter(
            (category) => category.isActive !== false
          )
        );
      } catch (error) {
        console.error("Category loading error:", error);
        toast.error(
          error.response?.data?.message || "Failed to load categories."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-slate-950 px-5 py-16 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-blue-400">
            Discover Our Services
          </p>

          <h1 className="text-3xl font-extrabold sm:text-5xl">
            Explore Catering Categories
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-slate-300">
            Find the perfect catering experience for your event.
            Explore our categories and discover packages made for
            your special moments.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14">
        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <Loader2 className="h-9 w-9 animate-spin text-blue-600" />
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center">
            <FolderOpen className="mx-auto mb-4 h-12 w-12 text-gray-300" />

            <h2 className="text-xl font-bold text-gray-800">
              No Categories Available
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Please check back later.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <article
                key={category._id}
                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative flex h-56 items-center justify-center overflow-hidden bg-gray-100">
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <ChefHat
                      size={55}
                      className="text-gray-300"
                    />
                  )}
                </div>

                <div className="p-6">
                  <h2 className="text-xl font-bold text-gray-900">
                    {category.name}
                  </h2>

                  <p className="mt-2 min-h-12 text-sm leading-6 text-gray-500">
                    {category.description ||
                      "Explore our catering packages in this category."}
                  </p>

                  <Link
                    href={`/packages?category=${encodeURIComponent(
                      category.name
                    )}`}
                    className="mt-5 inline-flex items-center gap-2 font-semibold text-blue-600 transition hover:gap-3"
                  >
                    Explore Packages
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
