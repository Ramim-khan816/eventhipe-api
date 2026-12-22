import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import * as eventService from "./event.service";

export const createEvent = async (req: Request, res: Response) => {
  const body = req.body || {};
  const event = await eventService.createEvent(
    {
      title: body.title,
      description: body.description,
      category: body.category,
      date: body.date,
      location: body.location,
      total_seats: body.total_seats,
      price: body.price,
    },
    req.user!.id
  );
  sendResponse(res, 201, "Event created successfully", event);
};

export const getAllEvents = async (req: Request, res: Response) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;
  const events = await eventService.getAllEvents(search);
  sendResponse(res, 200, "Events retrieved successfully", events);
};

export const getEventById = async (req: Request, res: Response) => {
  const event = await eventService.getEventById(String(req.params.id));
  sendResponse(res, 200, "Event retrieved successfully", event);
};

export const updateEvent = async (req: Request, res: Response) => {
  const body = req.body || {};
  const fields = {
    title: body.title,
    description: body.description,
    category: body.category,
    date: body.date,
    location: body.location,
    total_seats: body.total_seats,
    price: body.price,
  };
  const data = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
  const event = await eventService.updateEvent(String(req.params.id), req.user!.id, data);
  sendResponse(res, 200, "Event updated successfully", event);
};

export const deleteEvent = async (req: Request, res: Response) => {
  await eventService.deleteEvent(String(req.params.id), req.user!.id);
  sendResponse(res, 200, "Event deleted successfully", null);
};
