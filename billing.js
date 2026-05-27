const express = require("express");
const pool = require("../config/db");
const verifyToken = require("../middleware/auth");

const router = express.Router();

router.get("/patient/:id", verifyToken, async (req, res) => {
  try {
    const [bills] = await pool.query(
      `SELECT b.*, a.Patient_ID, a.Appointment_Date, d.Name AS Doctor_Name,
       COALESCE(p.Payment_Status, 'Unpaid') AS Payment_Status,
       COALESCE(p.Payment_Method, '-') AS Payment_Method,
       COALESCE(p.Amount, 0) AS Paid_Amount
       FROM Bill b
       LEFT JOIN Appointment a ON b.Appointment_ID = a.Appointment_ID
       LEFT JOIN Doctor d ON a.Doctor_ID = d.Doctor_ID
       LEFT JOIN Payment p ON b.Bill_ID = p.Bill_ID
       WHERE a.Patient_ID = ?
       ORDER BY b.Bill_Date DESC`,
      [req.params.id]
    );

    res.json({ success: true, data: bills });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/", verifyToken, async (req, res) => {
  try {
    const { appointmentId, totalAmount, billDate } = req.body;

    const [result] = await pool.query(
      `INSERT INTO Bill (Appointment_ID, Total_Amount, Bill_Date)
       VALUES (?, ?, ?)`,
      [appointmentId, totalAmount, billDate || new Date()]
    );

    res.status(201).json({
      success: true,
      message: "Bill generated successfully",
      billId: result.insertId
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/:id/pay", verifyToken, async (req, res) => {
  try {
    const { amount, paymentMethod } = req.body;

    await pool.query(
      `INSERT INTO Payment
       (Bill_ID, Payment_Date, Amount, Payment_Method, Payment_Status)
       VALUES (?, CURDATE(), ?, ?, 'Paid')`,
      [req.params.id, amount, paymentMethod]
    );

    res.status(201).json({
      success: true,
      message: "Payment processed successfully"
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;