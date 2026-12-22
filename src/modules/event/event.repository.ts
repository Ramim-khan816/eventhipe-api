import { pool } from "../../config/db";

export type EventInput = {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
};

export type Event = {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
};

export const createEvent = async (data: EventInput, organizerId: number) => {
  const result = await pool.query<Event>(
    `INSERT INTO events
      (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.price,
      organizerId,
    ]
  );
  return result.rows[0];
};

export const findAllEvents = async (search?: string): Promise<Event[]> => {
  if (search) {
    const escaped = search.replace(/[\\%_]/g, "\\$&");
    const result = await pool.query<Event>(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC, id DESC`,
      [`%${escaped}%`]
    );
    return result.rows;
  }

  const result = await pool.query<Event>(
    "SELECT * FROM events ORDER BY created_at DESC, id DESC"
  );
  return result.rows;
};

export const findEventById = async (id: number | string): Promise<Event | null> => {
  const result = await pool.query<Event>("SELECT * FROM events WHERE id = $1", [id]);
  return result.rows[0] || null;
};

export const findEventWithOrganizer = async (id: number | string) => {
  const result = await pool.query(
    `SELECT e.*, u.name AS organizer_name, u.email AS organizer_email
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`,
    [id]
  );
  return result.rows[0] || null;
};

export const countConfirmedTickets = async (eventId: number | string): Promise<number> => {
  const result = await pool.query(
    `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );
  return Number(result.rows[0].sold);
};

export const countConfirmedBookings = async (eventId: number | string): Promise<number> => {
  const result = await pool.query(
    `SELECT COUNT(*) AS total
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId]
  );
  return Number(result.rows[0].total);
};

const updatableColumns = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "available_seats",
  "price",
];

export const updateEvent = async (id: number | string, fields: Record<string, unknown>) => {
  const columns = Object.keys(fields).filter((key) => updatableColumns.includes(key));
  const values = columns.map((column) => fields[column]);

  const setPart = columns.map((column, index) => `${column} = $${index + 1}`).join(", ");

  const result = await pool.query<Event>(
    `UPDATE events
     SET ${setPart}, updated_at = NOW()
     WHERE id = $${columns.length + 1}
     RETURNING *`,
    [...values, id]
  );
  return result.rows[0];
};

export const deleteEvent = async (id: number | string) => {
  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};
