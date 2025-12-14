// src/components/Footer.tsx
import Link from "next/link";
import PaymentMethods from "@/components/PaymentMethods";
import { BRAND, contactQuick, whatsappLink } from "@/lib/trust";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-black/30">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="text-lg font-bold">{BRAND.name}</div>
            <p className="mt-2 text-sm text-gray-300">
              Premium supplements focused on quality, transparency, and results.
            </p>

            <a
              href={whatsappLink("Hi VitaCore 👋 I want to place an order.")}
              className="mt-4 inline-flex items-center justify-center rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-500"
            >
              Order via WhatsApp
            </a>
          </div>

          {/* Links */}
          <div>
            <div className="text-sm font-semibold">Info</div>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              <li><Link className="hover:text-white" href="/about">About Us</Link></li>
              <li><Link className="hover:text-white" href="/shipping">Shipping & Delivery</Link></li>
              <li><Link className="hover:text-white" href="/returns">Returns & Refunds</Link></li>
            </ul>
          </div>

          <div>
            <div className="text-sm font-semibold">Legal</div>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              <li><Link className="hover:text-white" href="/privacy">Privacy Policy</Link></li>
              <li><Link className="hover:text-white" href="/terms">Terms & Conditions</Link></li>
              <li><Link className="hover:text-white" href="/contact">Contact Us</Link></li>
            </ul>
          </div>

          {/* Contact + Payments */}
          <div>
            <div className="text-sm font-semibold">Support</div>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              {contactQuick.map((c) => (
                <li key={c.key}>
                  <a className="inline-flex items-center gap-2 hover:text-white" href={c.href}>
                    <c.Icon className="h-4 w-4" /> {c.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-5">
              <PaymentMethods variant="mini" />
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-gray-400 md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</span>
          <span>Built for trust & performance.</span>
        </div>
      </div>
    </footer>
  );
}
