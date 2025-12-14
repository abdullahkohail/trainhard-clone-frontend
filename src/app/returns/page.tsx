export default function ReturnsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6 md:p-10">
        <h1 className="text-2xl font-bold text-white">Returns & Refund Policy</h1>

        <p className="mt-4 text-sm text-gray-300">
          Customer satisfaction is important to us. If there is an issue with your order,
          we will work with you to resolve it fairly.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Eligible Cases</h2>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              <li>• Incorrect item received.</li>
              <li>• Damaged product upon delivery.</li>
              <li>• Missing items from the order.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Non-Returnable Items</h2>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              <li>• Opened or used supplements.</li>
              <li>• Products with broken seals after delivery.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Request Process</h2>
            <ol className="mt-3 space-y-2 text-sm text-gray-300">
              <li>1) Contact us within 48 hours of delivery.</li>
              <li>2) Provide order number and photos if applicable.</li>
              <li>3) We will confirm the next steps.</li>
            </ol>
          </section>

          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Authenticity Guarantee</h2>
            <p className="mt-3 text-sm text-gray-300">
              All products are original. Customers may request official purchase
              invoices to verify product sources.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
