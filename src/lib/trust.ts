// src/lib/trust.ts
import {
  BadgeCheck,
  ShieldCheck,
  Truck,
  PackageCheck,
  Banknote,
  CreditCard,
  Smartphone,
  MessageCircle,
  Phone,
  Mail,
} from "lucide-react";

export const BRAND = {
  name: "VitaCore",
};

export const contactInfo = {
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "201068386611", // +20...
  phone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "0106 838 6611",
  email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "VitaCore@gmail.com",
};

export const badges = [
  { key: "original", label: "100% Original", Icon: BadgeCheck },
  { key: "verified", label: "Quality Verified", Icon: ShieldCheck },
] as const;

export const trustItems = [
  { key: "fast", label: "Fast Delivery", sub: "2–5 business days", Icon: Truck },
  { key: "cod", label: "Cash on Delivery", sub: "Pay when you receive", Icon: Banknote },
  { key: "sealed", label: "Sealed Packaging", sub: "Safe & protected", Icon: PackageCheck },
  { key: "secure", label: "Secure Payments", sub: "Trusted methods", Icon: CreditCard },
] as const;

export const paymentMethods = [
  { key: "cod", label: "Cash on Delivery", Icon: Banknote },
  { key: "visa", label: "Visa / Mastercard", Icon: CreditCard },
  { key: "wallet", label: "Wallet / InstaPay", Icon: Smartphone },
] as const;

export function whatsappLink(message?: string) {
  const num = (contactInfo.whatsappNumber || "").replace(/[^\d]/g, "");
  const text = encodeURIComponent(
    message || "Hi VitaCore 👋 I need help with my order."
  );
  return `https://wa.me/${num}?text=${text}`;
}

export const contactQuick = [
  { key: "wa", label: "WhatsApp", Icon: MessageCircle, href: whatsappLink() },
  { key: "ph", label: contactInfo.phone, Icon: Phone, href: `tel:${contactInfo.phone.replace(/\s/g, "")}` },
  { key: "em", label: contactInfo.email, Icon: Mail, href: `mailto:${contactInfo.email}` },
] as const;
