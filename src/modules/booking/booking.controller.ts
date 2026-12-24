import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import * as bookingService from "./booking.service";

export const createBooking = async (req: Request, res: Response) => {
  
   
    try {
     const { event_id, tickets_booked } = req.body  ;
  const booking = await bookingService.createBooking(req.user!.id, event_id, tickets_booked);

    res.status(200).json({
      success: true,
      message: "Tickets booked successfully",
      data: booking
  }) 
  
} catch (error: any) {
     res.status(401).json({
      success: false,
      message: error.message,
      data: null 
  });
  }


  
};

export const getMyBookings = async (req: Request, res: Response) => {
   

   try {
      
   const bookings = await bookingService.getMyBookings(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings
  }) 
  
} catch (error: any) {
     res.status(401).json({
      success: false,
      message: error.message,
      data: null 
  });
  }

};

export const cancelBooking = async (req: Request, res: Response) => {
  const booking = await bookingService.cancelBooking(String(req.params.id), req.user!.id);

  try {
      
   const bookings = await bookingService.getMyBookings(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking
  }) 
  
} catch (error: any) {
     res.status(401).json({
      success: false,
      message: error.message,
      data: null 
  });
  }

};
