
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Home,
  ArrowLeft,
  SearchX,
  UtensilsCrossed,
} from "lucide-react";

export default function NotFound() {
  const router = useRouter();

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-gradient-to-b from-white to-orange-50 px-5 py-16">
      <div className="mx-auto w-full max-w-2xl text-center">
        <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-100 text-orange-600">
          <UtensilsCrossed size={38} />
        </div>

        <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-orange-600">
          CaterPro
        </p>

        <h1 className="text-8xl font-black tracking-tight text-slate-900 sm:text-9xl">
          404
        </h1>

        <div className="mx-auto mt-5 flex items-center justify-center gap-2 text-slate-700">
          <SearchX size={23} />
          <h2 className="text-xl font-bold sm:text-2xl">
            Page Not Found
          </h2>
        </div>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-500 sm:text-base">
          Oops! The page you are looking for may have been moved,
          deleted, or is temporarily unavailable. Let's get you
          back to something delicious!
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 hover:bg-orange-700"
          >
            <Home size={18} />
            Back to Home
          </Link>

          <button
            onClick={() => router.back()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3.5 font-semibold text-slate-700 transition hover:border-orange-300 hover:bg-orange-50"
          >
            <ArrowLeft size={18} />
            Go Back
          </button>
        </div>

        <div className="mt-12 border-t border-orange-100 pt-6">
          <p className="text-sm text-gray-400">
            Need assistance? Explore our catering services.
          </p>

          <Link
            href="/services"
            className="mt-2 inline-block text-sm font-bold text-orange-600 transition hover:text-orange-700 hover:underline"
          >
            Explore Catering Packages →
          </Link>
        </div>
      </div>
    </main>
  );
}
