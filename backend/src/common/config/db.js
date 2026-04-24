import pg from "pg";

const { Pool } = pg;

// create ONE pool (shared across app)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // required for Neon
  },
  max: 10, // max concurrent connections
});

// test DB connection once at startup
const connectDB = async () => {
  try {
    await pool.query("SELECT 1");
    console.log("DB connected Successfully");
  } catch (err) {
    console.error("DB connection failed XXXXXXXXXXXXXX :", err);
    throw err;
  }
};

export default connectDB;
export { pool };