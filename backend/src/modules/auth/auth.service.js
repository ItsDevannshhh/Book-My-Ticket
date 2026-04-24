import crypto from "crypto";
import { pool } from "../../common/config/db.js";
import ApiError from "../../common/utils/api-error.js";
import bcrypt from "bcryptjs";
import { generateAccessToken, generateRefreshToken, verifyAccessToken, verifyRefreshToken } from "../../common/utils/jwt.utils.js";

const hashToken = (token) => {
    return crypto.createHash("sha256").update(token).digest("hex");
}

const hashPassword = async (password) => {
    return await bcrypt.hash(password, 10);
}


const register = async (data) => {
    const {first_name, last_name, email, password} = data;

    const result = await pool.query(
        "SELECT * FROM users WHERE email = $1",
        [email]
    );
    if(result.rowCount) throw ApiError.badRequest("User with this email already exists");

    //hash the password
    const hashedPassword = await hashPassword(password);

    const user = await pool.query(
        `INSERT INTO users (first_name, last_name, email, password) 
         VALUES ($1, $2, $3, $4)
         RETURNING id, first_name, email`,
        [first_name, last_name, email, hashedPassword]
    );

    return user.rows[0];
}

const login = async ({ email, password }) => {
    const result = await pool.query("SELECT id, first_name, password, refresh_token FROM users WHERE email = $1",[email]);
    if(!result.rowCount) throw ApiError.unauthorized("Invalid email or password");

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch) throw ApiError.unauthorized("Invalid email or password");

    const accessToken = generateAccessToken({ id: user.id, first_name: user.first_name });
    const refreshToken = generateRefreshToken({ id: user.id });

    const hashedRefreshToken = hashToken(refreshToken);

    await pool.query(
        "UPDATE users SET refresh_token = $1 WHERE id = $2",
        [hashedRefreshToken, user.id]
    );

    delete user.password;
    delete user.refresh_token;
    
    return {
        user,
        accessToken,
        refreshToken
    }
}

const refresh = async (token) => {
    if (!token) throw ApiError.unauthorized("Refresh token missing");

    let decoded;
    try {
        decoded = verifyRefreshToken(token);
    } catch (err) {
        throw ApiError.unauthorized("Refresh token expired or invalid");
    }

    const {id} = decoded;
    const hashedRefreshToken = hashToken(token);

    const result = await pool.query(
        "SELECT id, first_name FROM users WHERE id=$1 AND refresh_token=$2",
        [id, hashedRefreshToken]
    )

    if(!result.rowCount){
        throw ApiError.unauthorized("Invalid refresh token — please log in again");
    }
    
    const user = result.rows[0];

    const accessToken = generateAccessToken({ id: user.id, first_name: user.first_name });

    return { accessToken };
}

const logout = async (id) => {
    await pool.query(
        `UPDATE users
         SET refresh_token = $1
         WHERE id = $2`,
        [null, id]
    );
};

export { register, login, refresh, logout };