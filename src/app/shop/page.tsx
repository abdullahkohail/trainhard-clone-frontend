import { Suspense } from "react";
import ShopClientPage from "./ShopClientPage";

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <ShopClientPage />
    </Suspense>
  );
}
