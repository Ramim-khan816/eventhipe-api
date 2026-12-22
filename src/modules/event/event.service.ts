import { AppError } from "../../utils/AppError";
import * as eventRepository from "./event.repository";
import type { EventInput } from "./event.repository";

export const createEvent = async (data: EventInput, organizerId: number) => {
  return eventRepository.createEvent(data, organizerId);
};

export const getAllEvents = async (search?: string) => {
  return eventRepository.findAllEvents(search);
};

export const getEventById = async (id: string) => {
  const row = await eventRepository.findEventWithOrganizer(id);
  if (!row) {
    throw new AppError(404, "Event not found");
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date,
    location: row.location,
    total_seats: row.total_seats,
    available_seats: row.available_seats,
    price: row.price,
    organizer_id: row.organizer_id,
    organizer: {
      id: row.organizer_id,
      name: row.organizer_name,
      email: row.organizer_email,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

export const updateEvent = async (id: string, userId: number, data: EventInput) => {
  const event = await eventRepository.findEventById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== userId) {
    throw new AppError(403, "You can only update your own events");
  }

  const fieldsToUpdate: Record<string, unknown> = { ...data };

  if (data.total_seats !== undefined) {
    const sold = await eventRepository.countConfirmedTickets(id);
    const newAvailableSeats = data.total_seats - sold;

    if (newAvailableSeats < 0) {
      throw new AppError(400, "total_seats cannot be lower than the tickets already sold");
    }

    fieldsToUpdate.available_seats = newAvailableSeats;
  }

  return eventRepository.updateEvent(id, fieldsToUpdate);
};

export const deleteEvent = async (id: string, userId: number) => {
  const event = await eventRepository.findEventById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== userId) {
    throw new AppError(403, "You can only delete your own events");
  }

  const confirmedBookings = await eventRepository.countConfirmedBookings(id);
  if (confirmedBookings > 0) {
    throw new AppError(400, "Cannot delete an event that has confirmed bookings");
  }

  await eventRepository.deleteEvent(id);
};
