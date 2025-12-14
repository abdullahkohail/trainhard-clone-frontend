export default function TermsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6 md:p-10">
        <h1 className="text-2xl font-bold text-white">Terms & Conditions</h1>
        <p className="mt-3 text-sm text-gray-300">
          By using VitaCore, you agree to the terms below.
        </p>

        <div className="mt-6 space-y-4 text-sm text-gray-300">
          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Orders</h2>
            <ul className="mt-3 space-y-2">
              <li>• Prices and availability may change without notice.</li>
              <li>• We may cancel an order if information is incorrect or stock is unavailable.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Product Use</h2>
            <ul className="mt-3 space-y-2">
              <li>• Supplements are not a substitute for a balanced diet.</li>
              <li>• Follow label instructions. Consult a professional if needed.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Returns</h2>
            <p className="mt-3">
              Returns/refunds follow the Returns & Refunds policy page.
            </p>
          </section>

          <section className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Limitation of Liability</h2>
            <p className="mt-3">
              VitaCore is not responsible for indirect losses related to product misuse
              or courier delays beyond our control.
            </p>
          </section>
        </div>

        <div className="mt-6 text-xs text-gray-500">
          These terms may be updated. Continued use means you accept updates.
        </div>
      </div>
    </main>
  );
}
