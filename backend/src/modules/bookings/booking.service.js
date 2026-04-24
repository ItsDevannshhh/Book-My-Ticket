import { pool } from "../../common/config/db.js";
import ApiError from "../../common/utils/api-error.js";

const bookSeats = async (userId, seats, movie, time) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        //  Atomic update for ALL seats
        const update = await client.query(
            `UPDATE seats
            SET is_booked = true
            WHERE seat_no = ANY($1)
            AND movie_name = $2
            AND show_time = $3
            AND is_booked = false`,
            [seats, movie, time]
        );

        // If ANY seat failed → rollback
        if (update.rowCount !== seats.length) {
            throw ApiError.badRequest("Some seats already booked");
        }

        // Insert multiple booking rows
        const insert = await client.query(
            `INSERT INTO bookings (user_id, seat_no, movie_name, show_time)
            SELECT $1, unnest($2::int[]), $3, $4
            RETURNING id, seat_no, movie_name, show_time, created_at`,
            [userId, seats, movie, time]
        );

        await client.query("COMMIT");

        return insert.rows; //  return booked seats

    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

const getBookings = async (userId) => {
    const result = await pool.query(
        `SELECT id, seat_no, movie_name, show_time, created_at
         FROM bookings
         WHERE user_id = $1
         ORDER BY created_at DESC, id DESC`,
        [userId]
    );
    return result.rows;
};

const cancelBooking = async (userId, bookingId) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const bookingResult = await client.query(
            `SELECT seat_no, movie_name, show_time
             FROM bookings
             WHERE id = $1
             AND user_id = $2`,
            [bookingId, userId]
        );

        if (!bookingResult.rowCount) {
            throw ApiError.badRequest("Booking not found");
        }

        const booking = bookingResult.rows[0];

        await client.query(
            `UPDATE seats
             SET is_booked = false
             WHERE seat_no = $1
             AND movie_name = $2
             AND show_time = $3`,
            [booking.seat_no, booking.movie_name, booking.show_time]
        );

        await client.query(
            `DELETE FROM bookings
             WHERE id = $1`,
            [bookingId]
        );

        await client.query("COMMIT");

        return booking;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};

export { bookSeats, getBookings, cancelBooking };