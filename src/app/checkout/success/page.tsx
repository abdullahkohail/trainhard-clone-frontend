import { Suspense } from "react";
import SuccessClient from "./SuccessClient";

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <SuccessClient />
    </Suspense>
  );
}
