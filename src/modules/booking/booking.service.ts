 
import * as eventRepository from "../event/event.repository";
import * as bookingRepository from "./booking.repository";

export const createBooking = async (
  userId: number,
  eventId: number,
  ticketsBooked: number
) => {
  const event = await eventRepository.findEventById(eventId);
  if (!event) {
    throw new Error("Event not found");
  }

  if (event.organizer_id === userId) {
    throw new Error("Organizers cannot book tickets for their own events");
  }

  if (new Date(event.date).getTime() <= Date.now()) {
    throw new Error("This event has already passed");
  }

  if (event.available_seats < ticketsBooked) {
    throw new Error("Insufficient available seats for this event");
  }

  const priceInCents = Math.round(Number(event.price) * 100);
  const totalPrice = ((priceInCents * ticketsBooked) / 100).toFixed(2);

  const booking = await bookingRepository.createBooking(
    eventId,
    userId,
    ticketsBooked,
    totalPrice
  );

  if (!booking) {
    throw new Error("Insufficient available seats for this event");
  }

  return booking;
};

export const getMyBookings = async (userId: number) => {
  const rows = await bookingRepository.getMyBookings(userId);

  return rows.map((row: any) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

export const cancelBooking = async (bookingId: string, userId: number) => {
  const booking = await bookingRepository.getSingleBooking(bookingId);
  if (!booking) {
    throw new Error("Booking not found");
  }

  if (booking.attendee_id !== userId) {
    throw new Error( "You can only cancel your own bookings");
  }



  if (booking.status === "cancelled") {
    throw new Error("Booking is already cancelled");
  }

  if (new Date(booking.event_date).getTime() <= Date.now()) {
    throw new Error("Cannot cancel a booking after the event has started");
  }

  const cancelled = await bookingRepository.cancelBooking(
    booking.id,
    
  );

  if (!cancelled) {
    throw new Error("Booking is already cancelled");
  }

  return cancelled;
};
