
import { pool } from "../../config/db";

 
export const createBooking = async (
  eventId: number,
  attendeeId: number,
  tickets: number,
  totalPrice: string
) => {
  const result = await pool.query(
    `INSERT INTO bookings
    (event_id, attendee_id, tickets_booked, total_price)
    VALUES ($1, $2, $3, $4)
    RETURNING *`,
    [eventId, attendeeId, tickets, totalPrice]
  );

  return result.rows[0];
};

 
export const getMyBookings = async (attendeeId: number) => {
  const result = await pool.query(
    `SELECT * FROM bookings
     WHERE attendee_id = $1`,
    [attendeeId]
  );

  return result.rows;
};

 
export const getSingleBooking = async (id:  string) => {
  const result = await pool.query(
    `SELECT * FROM bookings
     WHERE id = $1`,
    [id]
  );

  return result.rows[0];
};

 
export const cancelBooking = async (id: number) => {
  const result = await pool.query(
    `UPDATE bookings
     SET status = 'cancelled', updated_at = NOW()
     WHERE id = $1 AND status = 'confirmed'
     RETURNING *`,
    [id]
  );

  return result.rows[0];
};
