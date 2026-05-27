require("dotenv").config();
const mysql = require("mysql2");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "",
  database: process.env.DB_NAME || "HealthManagementDB",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

pool.getConnection((err, connection) => {
  if (err) {
    console.error("Database connection failed:", err.message);
    return;
  }
  console.log("MySQL Connected");
  connection.release();
});

const originalQuery = pool.query.bind(pool);

pool.query = (sql, params, callback) => {
  if (typeof params === "function") {
    return originalQuery(sql, params);
  }

  if (typeof callback === "function") {
    return originalQuery(sql, params, callback);
  }

  return pool.promise().query(sql, params);
};

module.exports = pool;