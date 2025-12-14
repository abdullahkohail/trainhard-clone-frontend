import { contactQuick, whatsappLink } from "@/lib/trust";

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="rounded-3xl border border-gray-800 bg-gray-950 p-6 md:p-10">
        <h1 className="text-2xl font-bold text-white">Contact Us</h1>
        <p className="mt-3 text-sm text-gray-300">
          We’re here to help with orders, delivery, and product questions.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Quick Contact</h2>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              {contactQuick.map((c) => (
                <li key={c.key}>
                  <a className="inline-flex items-center gap-2 hover:text-white" href={c.href}>
                    <c.Icon className="h-4 w-4" />
                    {c.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-gray-800 bg-black/30 p-5">
            <h2 className="text-sm font-semibold text-white">Order via WhatsApp</h2>
            <p className="mt-3 text-sm text-gray-300">
              Fastest way to place an order or ask about a product.
            </p>
            <a
              href={whatsappLink("Hi VitaCore 👋 I want to place an order.")}
              className="mt-4 inline-flex w-full items-center justify-center rounded-2xl bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-500"
            >
              WhatsApp Now
            </a>
          </div>
        </div>

        <div className="mt-6 text-xs text-gray-500">
          Please include your order number (if available) for faster support.
        </div>
      </div>
    </main>
  );
}
