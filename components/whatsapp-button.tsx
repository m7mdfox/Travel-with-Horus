"use client";

import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";

export const WHATSAPP_NUMBER = "201001234567";

export function WhatsAppButton() {
  return (
    <motion.a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        "Hello Horus, I would like to plan a journey on the Nile.",
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1.6, type: "spring", stiffness: 200, damping: 18 }}
      className="group fixed right-4 bottom-4 z-50 flex items-center gap-2 sm:right-6 sm:bottom-6"
      aria-label="Chat with our Aswani concierge on WhatsApp"
    >
      <span className="pointer-events-none absolute right-full mr-3 hidden translate-x-2 rounded-full bg-lapis px-3 py-1.5 text-[10px] font-semibold tracking-wider whitespace-nowrap text-cream opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:block">
        Chat with our concierge
      </span>
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_14px_40px_-10px_rgba(37,211,102,0.7)] transition-transform duration-300 group-hover:scale-105">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-20" />
        <MessageCircle size={24} className="relative" />
      </span>
    </motion.a>
  );
}
