"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { categories } from "@/lib/data";

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function SideMenu({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[999]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur"
        onClick={onClose}
      />

      {/* Drawer – LEFT */}
      <div className="absolute left-0 top-0 h-full w-[280px] border-r border-gray-800 bg-gray-950 shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-800 px-4 py-4">
          <div className="text-lg font-bold text-white">Menu</div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 hover:bg-gray-800"
            aria-label="Close menu"
          >
            <X className="h-5 w-5 text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="flex h-full flex-col overflow-y-auto px-4 py-4 text-sm text-gray-200">
          {/* Account */}
          <div className="mb-6">
            <div className="mb-2 text-xs font-semibold uppercase text-gray-400">
              Account
            </div>
            <div className="space-y-2">
              <Link
                href="/login"
                onClick={onClose}
                className="block rounded-xl px-3 py-2 hover:bg-gray-800"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={onClose}
                className="block rounded-xl px-3 py-2 hover:bg-gray-800"
              >
                Create Account
              </Link>
            </div>
          </div>

          {/* Categories */}
          <div className="mb-6">
            <div className="mb-2 text-xs font-semibold uppercase text-gray-400">
              Shop
            </div>
            <div className="space-y-2">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/shop?category=${c.slug}`}
                  onClick={onClose}
                  className="block rounded-xl px-3 py-2 hover:bg-gray-800"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="my-4 border-t border-gray-800" />

          {/* Info */}
            {/* Info */}
            <div className="mb-6">
            <div className="mb-2 text-xs font-semibold uppercase text-gray-400">
                Information
            </div>
            <div className="space-y-2">
                <Link href="/about" onClick={onClose} className="block rounded-xl px-3 py-2 hover:bg-gray-800">
                About Us
                </Link>
                <Link href="/contact" onClick={onClose} className="block rounded-xl px-3 py-2 hover:bg-gray-800">
                Contact Us
                </Link>
                <Link href="/shipping" onClick={onClose} className="block rounded-xl px-3 py-2 hover:bg-gray-800">
                Shipping & Delivery
                </Link>
                <Link href="/returns" onClick={onClose} className="block rounded-xl px-3 py-2 hover:bg-gray-800">
                Returns & Refunds
                </Link>
                <Link href="/privacy" onClick={onClose} className="block rounded-xl px-3 py-2 hover:bg-gray-800">
                Privacy Policy
                </Link>
                <Link href="/terms" onClick={onClose} className="block rounded-xl px-3 py-2 hover:bg-gray-800">
                Terms & Conditions
                </Link>
            </div>
            </div>

          {/* Footer */}
          <div className="mt-auto pb-6 text-xs text-gray-500">
            © {new Date().getFullYear()} VitaCore
          </div>
        </div>
      </div>
    </div>
  );
}
