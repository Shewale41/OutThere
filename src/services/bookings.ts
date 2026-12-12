import { apiRequest } from "./api";
import type { Booking } from "../types/api";

export async function getMyBookings(token: string) {
  const result = await apiRequest<{ bookings: Booking[] }>("/bookings/me", { token });
  return result.bookings;
}

export async function cancelBooking(id: string, token: string) {
  return apiRequest<{ booking: Booking; message: string }>(`/bookings/${id}/cancel`, {
    method: "POST", token,
  });
}
