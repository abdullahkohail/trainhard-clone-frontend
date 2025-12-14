"use client";

import Link from "next/link";

export default function AnnouncementBar() {
  return (
    <div className="sticky top-0 z-[60] border-b border-gray-800 bg-black">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-gray-200">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-gray-800 bg-gray-950 px-3 py-1">
            🚚 شحن سريع (24–48 ساعة)
          </span>
          <span className="rounded-full border border-gray-800 bg-gray-950 px-3 py-1">
            💳 فيزا / ماستر / دفع عند الاستلام
          </span>
          <span className="rounded-full border border-gray-800 bg-gray-950 px-3 py-1">
            🔥 خصم أول طلب: <b className="text-white">WELCOME10</b>
          </span>
        </div>

        <Link
          href="/shop"
          className="text-gray-300 hover:text-white underline underline-offset-4"
        >
          تسوّق الآن →
        </Link>
      </div>
    </div>
  );
}
