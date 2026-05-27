const express = require("express");
const pool = require("../config/db");
const verifyToken = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const [doctors] = await pool.query(
      `SELECT d.*, dept.Dept_Name, dept.Location
       FROM Doctor d
       LEFT JOIN Department dept ON d.Dept_ID = dept.Dept_ID
       ORDER BY d.Doctor_ID DESC`
    );

    res.json({ success: true, data: doctors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [[doctor]] = await pool.query(
      `SELECT d.*, dept.Dept_Name, dept.Location
       FROM Doctor d
       LEFT JOIN Department dept ON d.Dept_ID = dept.Dept_ID
       WHERE d.Doctor_ID = ?`,
      [req.params.id]
    );

    if (!doctor) {
      return res.status(404).json({ success: false, message: "Doctor not found" });
    }

    const [appointments] = await pool.query(
      `SELECT a.*, p.Name AS Patient_Name, p.Phone AS Patient_Phone
       FROM Appointment a
       LEFT JOIN Patient p ON a.Patient_ID = p.Patient_ID
       WHERE a.Doctor_ID = ?
       ORDER BY a.Appointment_Date DESC, a.Appointment_Time DESC`,
      [req.params.id]
    );

    res.json({
      success: true,
      data: {
        doctor,
        appointments
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/dept/:deptId", async (req, res) => {
  try {
    const [doctors] = await pool.query(
      `SELECT d.*, dept.Dept_Name
       FROM Doctor d
       LEFT JOIN Department dept ON d.Dept_ID = dept.Dept_ID
       WHERE d.Dept_ID = ?`,
      [req.params.deptId]
    );

    res.json({ success: true, data: doctors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/", verifyToken, async (req, res) => {
  try {
    const { name, specialization, phone, email, experienceYears, deptId } = req.body;

    const [result] = await pool.query(
      `INSERT INTO Doctor (Name, Specialization, Phone, Email, Experience_Years, Dept_ID)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, specialization, phone, email, experienceYears, deptId]
    );

    res.status(201).json({
      success: true,
      message: "Doctor added successfully",
      doctorId: result.insertId
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;