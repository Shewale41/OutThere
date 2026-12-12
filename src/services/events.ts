import { apiRequest } from "./api";
import type { EventFilters, EventInput, EventItem, EventUpdateInput } from "../types/api";

export async function listEvents() {
  const result = await apiRequest<{ events: EventItem[] }>("/events");
  return result.events;
}

export async function searchEvents(filters: EventFilters) {
  const query = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") query.set(key, String(value));
  });
  const suffix = query.size ? `?${query.toString()}` : "";
  const result = await apiRequest<{ events: EventItem[] }>(`/events/search${suffix}`);
  return result.events;
}

export async function createEvent(input: EventInput, token: string) {
  const result = await apiRequest<{ event: EventItem; message: string }>("/events", {
    method: "POST", body: input, token,
  });
  return result.event;
}

export async function updateEvent(id: string, input: EventUpdateInput, token: string) {
  const result = await apiRequest<{ event: EventItem; message: string }>(`/events/${id}`, {
    method: "PUT", body: input, token,
  });
  return result.event;
}

export async function deleteEvent(id: string, token: string) {
  return apiRequest<{ message: string }>(`/events/${id}`, { method: "DELETE", token });
}

export async function addSeats(id: string, seats: number, token: string) {
  const result = await apiRequest<{ event: EventItem; message: string }>(`/events/${id}/add-seats`, {
    method: "POST", body: { seats }, token,
  });
  return result.event;
}

export async function bookTickets(id: string, tickets: number, token: string) {
  return apiRequest<{ booking: unknown; message: string }>(`/events/${id}/book`, {
    method: "POST", body: { tickets }, token,
  });
}
