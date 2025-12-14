export default function ShippingPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6 md:p-10">
        <h1 className="text-2xl font-bold text-white">Shipping & Delivery</h1>

        <p className="mt-4 text-sm text-gray-300">
          We aim to deliver your order quickly, safely, and with clear communication.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Order Processing</h2>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              <li>• Orders are processed within 24–48 business hours.</li>
              <li>• Processing time may vary during peak periods.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Delivery Time</h2>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              <li>• Cairo & Giza: 1–2 business days.</li>
              <li>• Other governorates: 2–5 business days.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Shipping Fees</h2>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              <li>• Shipping fees are displayed clearly at checkout.</li>
              <li>• Free shipping offers appear automatically when available.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Important Notes</h2>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              <li>• Please ensure your contact details are accurate.</li>
              <li>• Couriers will attempt contact before delivery.</li>
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
