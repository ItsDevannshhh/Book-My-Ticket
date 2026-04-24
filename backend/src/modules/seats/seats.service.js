import { pool } from "../../common/config/db.js";

const getSeats = async (movie, time) => {
    const result = await pool.query(
        `SELECT seat_no, is_booked
        FROM seats
        WHERE LOWER(movie_name) = LOWER($1)
        AND show_time = $2
        ORDER BY seat_no`,
        [movie, time]
    );

  return result.rows;
};

export { getSeats };