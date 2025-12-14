import Link from "next/link";

type Props = {
  isLoggedIn?: boolean;
};

export default function Hero({ isLoggedIn = false }: Props) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="relative overflow-hidden rounded-3xl border border-gray-800 bg-gradient-to-br from-gray-900 via-black to-black p-8 text-white">
        
        {/* 🎁 Welcome Discount */}
        {!isLoggedIn && (
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gray-700 bg-black/60 px-4 py-1.5 text-xs">
            🎁
            <span className="text-gray-300">
              Welcome discount
              <b className="ml-1 text-white">10% OFF</b> on account creation
            </span>
            <Link
              href="/register"
              className="ml-2 rounded-full bg-white px-3 py-1 text-xs font-bold text-black hover:bg-gray-200"
            >
              Create Account
            </Link>
          </div>
        )}

        {/* Title */}
        <h1 className="text-3xl font-extrabold sm:text-4xl">
          Train Hard. Recover Smarter.
        </h1>

        <p className="mt-3 max-w-xl text-gray-300">
          Supplements, vitamins, and performance essentials — delivered fast.
        </p>

        {/* Buttons */}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/shop"
            className="rounded-2xl bg-white px-6 py-3 text-sm font-bold text-black hover:bg-gray-200"
          >
            Shop Now
          </Link>

          <Link
            href="/shop?category=protein"
            className="rounded-2xl border border-gray-700 px-6 py-3 text-sm font-semibold text-white hover:bg-gray-900"
          >
            Browse Protein
          </Link>
        </div>
      </div>
    </section>
  );
}
