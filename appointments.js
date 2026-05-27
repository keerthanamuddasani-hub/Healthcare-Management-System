const express = require("express");
const pool = require("../config/db");
const verifyToken = require("../middleware/auth");

const router = express.Router();

router.get("/", verifyToken, async (req, res) => {
  try {
    const [appointments] = await pool.query(
      `SELECT a.*, p.Name AS Patient_Name, d.Name AS Doctor_Name, d.Specialization
       FROM Appointment a
       LEFT JOIN Patient p ON a.Patient_ID = p.Patient_ID
       LEFT JOIN Doctor d ON a.Doctor_ID = d.Doctor_ID
       ORDER BY a.Appointment_Date DESC, a.Appointment_Time DESC`
    );

    res.json({ success: true, data: appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/patient/:id", verifyToken, async (req, res) => {
  try {
    const [appointments] = await pool.query(
      `SELECT a.*, d.Name AS Doctor_Name, d.Specialization, dept.Dept_Name
       FROM Appointment a
       LEFT JOIN Doctor d ON a.Doctor_ID = d.Doctor_ID
       LEFT JOIN Department dept ON d.Dept_ID = dept.Dept_ID
       WHERE a.Patient_ID = ?
       ORDER BY a.Appointment_Date DESC, a.Appointment_Time DESC`,
      [req.params.id]
    );

    res.json({ success: true, data: appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/doctor/:id", verifyToken, async (req, res) => {
  try {
    const [appointments] = await pool.query(
      `SELECT a.*, p.Name AS Patient_Name, p.Phone, p.BloodGroup
       FROM Appointment a
       LEFT JOIN Patient p ON a.Patient_ID = p.Patient_ID
       WHERE a.Doctor_ID = ?
       ORDER BY a.Appointment_Date DESC, a.Appointment_Time DESC`,
      [req.params.id]
    );

    res.json({ success: true, data: appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/", verifyToken, async (req, res) => {
  try {
    const { patientId, doctorId, appointmentDate, appointmentTime } = req.body;

    if (!patientId || !doctorId || !appointmentDate) {
      return res.status(400).json({
        success: false,
        message: "Patient, doctor and appointment date are required"
      });
    }

    const [result] = await pool.query(
      `INSERT INTO Appointment
       (Patient_ID, Doctor_ID, Appointment_Date, Appointment_Time, Status)
       VALUES (?, ?, ?, ?, 'Scheduled')`,
      [patientId, doctorId, appointmentDate, appointmentTime]
    );

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointmentId: result.insertId
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put("/:id/status", verifyToken, async (req, res) => {
  try {
    const { status } = req.body;

    await pool.query(
      "UPDATE Appointment SET Status = ? WHERE Appointment_ID = ?",
      [status, req.params.id]
    );

    res.json({ success: true, message: "Appointment status updated successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.delete("/:id", verifyToken, async (req, res) => {
  try {
    await pool.query(
      "UPDATE Appointment SET Status = 'Cancelled' WHERE Appointment_ID = ?",
      [req.params.id]
    );

    res.json({ success: true, message: "Appointment cancelled successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;