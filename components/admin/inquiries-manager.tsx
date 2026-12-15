import { GuestRequests } from "@/components/admin/guest-requests";
import type { AdminInquiry } from "@/components/admin/types";
import { ACCOMMODATION_META, INTEREST_META, type AccommodationTier, type Interest } from "@/lib/inquiry";

export function InquiriesManager({ inquiries, onChanged, onToast }: {
  inquiries: AdminInquiry[]; onChanged: (message: string) => void; onToast: (message: string) => void;
}) {
  return <GuestRequests kind="inquiry" onChanged={onChanged} onToast={onToast}
    items={inquiries.map((inquiry) => ({
      ...inquiry,
      title: inquiry.interests.map((interest) => INTEREST_META[interest as Interest]?.label ?? interest).join(" · ") || "Custom trip request",
      date: inquiry.preferredDates || "To arrange",
      extras: "To discuss",
      total: "EGP / USD quote pending",
      details: <p>{inquiry.durationDays} days · {ACCOMMODATION_META[inquiry.accommodationTier as AccommodationTier]?.label ?? inquiry.accommodationTier}</p>,
    }))} />;
}
