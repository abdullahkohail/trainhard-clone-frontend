export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6 md:p-10">
        <h1 className="text-2xl font-bold text-white">Privacy Policy</h1>
        <p className="mt-3 text-sm text-gray-300">
          We respect your privacy and handle your data responsibly.
        </p>

        <div className="mt-6 space-y-4 text-sm text-gray-300">
          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Information We Collect</h2>
            <ul className="mt-3 space-y-2">
              <li>• Contact details (name, phone, email).</li>
              <li>• Shipping address to deliver your order.</li>
              <li>• Order history to support your experience.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">How We Use Your Data</h2>
            <ul className="mt-3 space-y-2">
              <li>• To process and deliver your orders.</li>
              <li>• To provide support and resolve issues.</li>
              <li>• To improve the store experience (analytics, performance).</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Data Sharing</h2>
            <p className="mt-3">
              We only share what’s necessary with service providers (e.g., couriers,
              payment processors) to fulfill your order.
            </p>
          </section>

          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Security</h2>
            <p className="mt-3">
              We take reasonable steps to protect your data, but no method is 100% secure.
            </p>
          </section>
        </div>

        <div className="mt-6 text-xs text-gray-500">
          If you have privacy concerns, contact us through the Contact page.
        </div>
      </div>
    </main>
  );
}
