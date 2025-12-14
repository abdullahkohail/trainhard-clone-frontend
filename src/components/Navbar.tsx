"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingCart, Heart, Store, Search, User } from "lucide-react";

import { useCart } from "@/store/cart";

import SearchOverlay from "@/components/SearchOverlay";

export default function Navbar() {
  const items = useCart((s) => s.items);
  
  const count = items.reduce((a, b) => a + b.qty, 0);

  // 🔐 Auth (مؤقت)
  const [isLoggedIn] = useState(false);

  const [openSearch, setOpenSearch] = useState(false);

  return (
    <>
      <div className="sticky top-0 z-50 border-b border-gray-800 bg-black/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl min-w-0 items-center justify-between px-4 py-3 text-white">
          {/* LEFT */}
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/" className="flex min-w-0 items-center gap-2 font-semibold">
              <Store className="h-5 w-5 shrink-0" />
              <span className="truncate">VitaCore</span>
            </Link>
          </div>

          {/* CENTER – Search (Desktop فقط) */}
          <button
            type="button"
            onClick={() => setOpenSearch(true)}
            className="mx-6 hidden flex-1 items-center gap-2 rounded-2xl border border-gray-800 bg-gray-950 px-3 py-2 text-sm text-gray-300 hover:bg-gray-900 md:flex"
          >
            <Search className="h-4 w-4 text-gray-400" />
            <span className="text-gray-400">Search products...</span>
          </button>

          {/* RIGHT */}
          <div className="flex shrink-0 items-center gap-2 md:gap-3">
            {/* Search Icon (Mobile) */}
            <button
              type="button"
              onClick={() => setOpenSearch(true)}
              className="rounded-xl border border-gray-800 bg-gray-950 p-2 hover:bg-gray-900 md:hidden"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* ✅ Shop (قبل الكارت) */}
            <Link
              href="/shop"
              className="inline-flex items-center rounded-xl border border-gray-800 bg-gray-950 px-3 py-2 text-sm hover:bg-gray-900"
            >
              Shop
            </Link>

            {/* Cart */}
            <Link href="/cart" className="relative inline-flex">
              <ShoppingCart className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -right-2 -top-2 rounded-full bg-white px-1.5 text-xs text-black">
                  {count}
                </span>
              )}
            </Link>
            
            {/* Login / Account */}
            {isLoggedIn ? (
              <Link
                href="/account"
                className="hidden items-center gap-2 rounded-xl border border-gray-800 bg-gray-950 px-3 py-2 text-sm hover:bg-gray-900 md:inline-flex"
              >
                <User className="h-4 w-4" />
                Account
              </Link>
            ) : (
              <Link
                href="/login"
                className="hidden rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-gray-200 md:inline-flex"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Search Overlay */}
      <SearchOverlay open={openSearch} onClose={() => setOpenSearch(false)} />
    </>
  );
}
