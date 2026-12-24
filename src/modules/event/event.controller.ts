 
import type { Request, Response } from "express";
import * as eventService from "./event.service";

 
export const createEvent = async (req: Request, res: Response) => {
  try {
    const {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price
    } = req.body;

    const event = await eventService.createEvent(
      {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
      },
      req.user!.id
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: event
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message 
    });
  }
};


 
export const getAllEvents = async (req: Request, res: Response) => {
  try {
    const { search } = req.query;

    const events = await eventService.getAllEvents();

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: events
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message:  error.message  
    });
  }
};


 
export const getEventById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const event = await eventService.getEventById(String(id));

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: event
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message:  error.message
    });
  }
};


 
export const updateEvent = async (req: Request, res: Response) => {
  try {
    const {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price
    } = req.body;

    const fields = {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price
    };

    const data = Object.fromEntries(
      Object.entries(fields).filter(
        ([, value]) => value !== undefined
      )
    );

    const event = await eventService.updateEvent(
      String(req.params.id),
      req.user!.id,
      data
    );

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: event
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message  
    });
  }
};


 
export const deleteEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

     await eventService.deleteEvent(String(id), req.user!.id);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message:error.message 
    });
  }
};
