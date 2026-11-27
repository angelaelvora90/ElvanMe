import { MessageCircle } from 'lucide-react';
import React from 'react';

export const WHATSAPP_BUSINESS_NUMBER = '237653660293';
export const WHATSAPP_DISPLAY = '+237 653 660 293';

export const WhatsAppWidget: React.FC = () => {
  const url = `https://wa.me/${WHATSAPP_BUSINESS_NUMBER}?text=${encodeURIComponent(
    "Bonjour l'atelier NTACE, je souhaite échanger au sujet d'une création numérique."
  )}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contacter NTACE sur WhatsApp Business +237 653 660 293"
      className="fixed bottom-4 right-4 z-40 h-12 px-4 rounded-full bg-[#133126] text-[#FAF7F0] border border-[#C68B2C]/50 shadow-lg flex items-center gap-2.5 hover:bg-[#1a4334] transition-transform duration-150 hover:-translate-y-0.5"
    >
      <MessageCircle className="w-4 h-4 text-[#D4A24E] shrink-0" />
      <span className="text-xs font-semibold whitespace-nowrap">
        WhatsApp · 653 660 293
      </span>
    </a>
  );
};
