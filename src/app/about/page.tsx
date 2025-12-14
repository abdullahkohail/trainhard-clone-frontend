import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6 md:p-10">
        <h1 className="text-2xl font-bold text-white">About VitaCore</h1>

        <p className="mt-4 text-sm leading-7 text-gray-300">
          VitaCore is an online store specialized in original supplements and vitamins.
          We focus on providing trusted products sourced exclusively from verified
          and reputable suppliers.
        </p>

        <p className="mt-3 text-sm leading-7 text-gray-300">
          Transparency and trust are at the core of what we do. Every product listed
          on VitaCore is carefully selected, and customers can request a purchase
          invoice to verify the product source at any time.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <div className="text-sm font-semibold text-white">Original Products</div>
            <p className="mt-2 text-sm text-gray-300">
              All products are 100% original and obtained from trusted suppliers.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <div className="text-sm font-semibold text-white">Verified Sources</div>
            <p className="mt-2 text-sm text-gray-300">
              Customers may request official purchase invoices to verify authenticity.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <div className="text-sm font-semibold text-white">Fast & Direct Support</div>
            <p className="mt-2 text-sm text-gray-300">
              Quick support through WhatsApp for orders and inquiries.
            </p>
          </div>
        </div>

        {/* Trust block */}
        <div className="mt-6 rounded-2xl border border-gray-800 bg-black/40 p-5">
          <div className="text-sm font-semibold text-white">Business Information</div>
          <p className="mt-2 text-sm text-gray-300">
            Unique Business Identifier:
            <span className="ml-2 font-mono text-white">
              601853725672ffd837e445s4TGmtale7f36aac5
            </span>
          </p>
        </div>

        <div className="mt-6 text-sm text-gray-300">
          Need help?{" "}
          <Link href="/contact" className="font-semibold text-white hover:underline">
            Contact us
          </Link>
          .
        </div>
      </div>
    </main>
  );
}
