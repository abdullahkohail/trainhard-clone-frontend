import Image from "next/image";

const BRANDS = [
  { name: "California Gold Nutrition", logo: "/brands/california-gold.png" },
  { name: "Life Extension", logo: "/brands/life-extension.jpg" },
  { name: "NOW Foods", logo: "/brands/now-foods.jpg" },
  { name: "21st Century", logo: "/brands/21st-century.jpg" },
  { name: "Centrum", logo: "/brands/centrum.avif" },
];

export default function BrandsStrip() {
  return (
    <section className="mt-12">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Top Brands</h2>
        <span className="text-sm text-gray-400">Original & trusted</span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {BRANDS.map((b) => (
          <div
            key={b.name}
            className="
              group flex items-center gap-4
              rounded-3xl border border-gray-800
              bg-gradient-to-br from-gray-950 to-black
              px-6 py-5
              transition
              hover:border-gray-600
              hover:bg-gray-900/60
            "
          >
            {/* Logo */}
            <div className="relative h-12 w-24 flex-shrink-0">
              <Image
                src={b.logo}
                alt={b.name}
                fill
                className="object-contain"
                sizes="96px"
                priority={false}
              />
            </div>

            {/* Name */}
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white leading-tight">
                {b.name}
              </div>
              <div className="mt-0.5 text-xs text-gray-400">
                Trusted brand
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
