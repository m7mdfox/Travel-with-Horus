import { GuestRequests } from "@/components/admin/guest-requests";
import { money, shortDate, type AdminBooking } from "@/components/admin/types";

export function BookingsManager({ bookings, onChanged, onToast }: {
  bookings: AdminBooking[]; onChanged: (message: string) => void; onToast: (message: string) => void;
}) {
  return <GuestRequests kind="booking" onChanged={onChanged} onToast={onToast}
    items={bookings.map((booking) => {
      const total = money(booking.totalEgp, booking.totalUsd);
      return {
        ...booking, title: booking.tour.title,
        date: booking.departure ? shortDate(booking.departure.date) : "To arrange",
        extras: booking.addOns.map(({name}) => name).join(", ") || "None selected",
        total: `${total.egp} / ${total.usd} USD`,
      };
    })} />;
}
