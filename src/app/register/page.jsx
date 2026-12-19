"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  UtensilsCrossed,
  User,
  Mail,
  Lock,
  Phone,
  UserPlus,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (formData.password.length < 8) {
      return toast.error("Password must be at least 8 characters.");
    }

    try {
      setLoading(true);

      const { error } = await authClient.signUp.email({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
      });

      if (error) {
        toast.error(error.message || "Registration failed.");
        return;
      }

      toast.success("Account created successfully!");
      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    {
      name: "name",
      label: "Full Name",
      placeholder: "Enter your full name",
      icon: User,
      type: "text",
    },
    {
      name: "email",
      label: "Email Address",
      placeholder: "you@example.com",
      icon: Mail,
      type: "email",
    },
    {
      name: "phone",
      label: "Phone Number",
      placeholder: "01XXXXXXXXX",
      icon: Phone,
      type: "tel",
    },
    {
      name: "password",
      label: "Password",
      placeholder: "Minimum 8 characters",
      icon: Lock,
      type: "password",
    },
  ];

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-gray-50 px-5 py-16">
      <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 shadow-xl sm:p-10">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <UtensilsCrossed size={28} />
          </div>

          <h1 className="text-3xl font-extrabold text-slate-900">
            Create Account
          </h1>

          <p className="mt-2 text-gray-500">
            Join CaterPro and explore our services
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          {fields.map((field) => {
            const Icon = field.icon;

            return (
              <div key={field.name}>
                <label className="mb-2 block font-semibold text-slate-700">
                  {field.label}
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 focus-within:border-blue-500">
                  <Icon size={19} className="shrink-0 text-gray-400" />

                  <input
                    type={field.type}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    className="w-full bg-transparent py-3.5 text-slate-900 outline-none"
                    required
                  />
                </div>
              </div>
            );
          })}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            <UserPlus size={19} />
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-bold text-blue-600 hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
