import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import * as bookingService from "./booking.service";

export const createBooking = async (req: Request, res: Response) => {
  const { event_id, tickets_booked } = req.body || {};
  const booking = await bookingService.createBooking(req.user!.id, event_id, tickets_booked);
  sendResponse(res, 201, "Tickets booked successfully", booking);
};

export const getMyBookings = async (req: Request, res: Response) => {
  const bookings = await bookingService.getMyBookings(req.user!.id);
  sendResponse(res, 200, "Bookings retrieved successfully", bookings);
};

export const cancelBooking = async (req: Request, res: Response) => {
  const booking = await bookingService.cancelBooking(String(req.params.id), req.user!.id);
  sendResponse(res, 200, "Booking cancelled successfully", booking);
};
