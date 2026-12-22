import { AppError } from "../../utils/AppError";
import * as eventRepository from "../event/event.repository";
import * as bookingRepository from "./booking.repository";

export const createBooking = async (
  userId: number,
  eventId: number,
  ticketsBooked: number
) => {
  const event = await eventRepository.findEventById(eventId);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id === userId) {
    throw new AppError(403, "Organizers cannot book tickets for their own events");
  }

  if (new Date(event.date).getTime() <= Date.now()) {
    throw new AppError(400, "This event has already passed");
  }

  if (event.available_seats < ticketsBooked) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  const priceInCents = Math.round(Number(event.price) * 100);
  const totalPrice = ((priceInCents * ticketsBooked) / 100).toFixed(2);

  const booking = await bookingRepository.createBookingAndReduceSeats(
    eventId,
    userId,
    ticketsBooked,
    totalPrice
  );

  if (!booking) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  return booking;
};

export const getMyBookings = async (userId: number) => {
  const rows = await bookingRepository.findBookingsByAttendee(userId);

  return rows.map((row) => ({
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

export const cancelBooking = async (bookingId: number | string, userId: number) => {
  const booking = await bookingRepository.findBookingById(bookingId);
  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  if (booking.attendee_id !== userId) {
    throw new AppError(403, "You can only cancel your own bookings");
  }

  if (booking.status === "cancelled") {
    throw new AppError(409, "Booking is already cancelled");
  }

  if (new Date(booking.event_date).getTime() <= Date.now()) {
    throw new AppError(400, "Cannot cancel a booking after the event has started");
  }

  const cancelled = await bookingRepository.cancelBookingAndRestoreSeats(
    booking.id,
    booking.event_id,
    booking.tickets_booked
  );

  if (!cancelled) {
    throw new AppError(409, "Booking is already cancelled");
  }

  return cancelled;
};
