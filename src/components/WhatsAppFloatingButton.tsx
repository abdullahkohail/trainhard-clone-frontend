"use client";

import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "201000000000"; // ✅ غيّره
const DEFAULT_TEXT = "Hello VitaCore! I want to order.";

export default function WhatsAppFloatingButton() {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    DEFAULT_TEXT
  )}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="fixed bottom-5 right-5 z-[70] flex items-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-bold text-black shadow-lg hover:bg-gray-200"
    >
      <MessageCircle className="h-5 w-5" />
      WhatsApp
    </a>
  );
}
