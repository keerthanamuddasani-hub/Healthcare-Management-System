const express = require("express");
const pool = require("../config/db");
const verifyToken = require("../middleware/auth");

const router = express.Router();

router.get("/dashboard", verifyToken, async (req, res) => {
  try {
    const [[patients]] = await pool.query(
      "SELECT COUNT(*) AS totalPatients FROM Patient"
    );

    const [[doctors]] = await pool.query(
      "SELECT COUNT(*) AS totalDoctors FROM Doctor"
    );

    const [[appointments]] = await pool.query(
      `SELECT COUNT(*) AS todayAppointments
       FROM Appointment
       WHERE Appointment_Date = CURDATE()`
    );

    const [[revenue]] = await pool.query(
      `SELECT COALESCE(SUM(Amount), 0) AS monthlyRevenue
       FROM Payment
       WHERE MONTH(Payment_Date) = MONTH(CURDATE())
       AND YEAR(Payment_Date) = YEAR(CURDATE())`
    );

    const [[rooms]] = await pool.query(
      `SELECT
        SUM(CASE WHEN Availability_Status = 'Available' THEN 1 ELSE 0 END) AS availableRooms,
        SUM(CASE WHEN Availability_Status = 'Occupied' THEN 1 ELSE 0 END) AS occupiedRooms,
        COUNT(*) AS totalRooms
       FROM Room`
    );

    res.json({
      success: true,
      data: {
        totalPatients: patients.totalPatients,
        totalDoctors: doctors.totalDoctors,
        todayAppointments: appointments.todayAppointments,
        monthlyRevenue: revenue.monthlyRevenue,
        rooms
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get("/departments", verifyToken, async (req, res) => {
  try {
    const [departments] = await pool.query(
      `SELECT dept.Dept_ID, dept.Dept_Name, dept.Location,
       COUNT(d.Doctor_ID) AS Doctor_Count
       FROM Department dept
       LEFT JOIN Doctor d ON dept.Dept_ID = d.Dept_ID
       GROUP BY dept.Dept_ID, dept.Dept_Name, dept.Location
       ORDER BY dept.Dept_ID ASC`
    );

    res.json({
      success: true,
      data: departments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get("/revenue", verifyToken, async (req, res) => {
  try {
    const [monthlyRevenue] = await pool.query(
      `SELECT
        DATE_FORMAT(Payment_Date, '%b') AS month,
        MONTH(Payment_Date) AS monthNumber,
        COALESCE(SUM(Amount), 0) AS revenue
       FROM Payment
       WHERE Payment_Date IS NOT NULL
       GROUP BY MONTH(Payment_Date), DATE_FORMAT(Payment_Date, '%b')
       ORDER BY monthNumber ASC`
    );

    res.json({
      success: true,
      data: monthlyRevenue
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get("/patient-distribution", verifyToken, async (req, res) => {
  try {
    const [distribution] = await pool.query(
      `SELECT d.Dept_Name, COUNT(a.Patient_ID) AS Patient_Count
       FROM Department d
       LEFT JOIN Doctor doc ON d.Dept_ID = doc.Dept_ID
       LEFT JOIN Appointment a ON doc.Doctor_ID = a.Doctor_ID
       GROUP BY d.Dept_ID, d.Dept_Name
       ORDER BY Patient_Count DESC`
    );

    res.json({
      success: true,
      data: distribution
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.post("/departments", verifyToken, async (req, res) => {
  try {
    const { deptName, location } = req.body;

    const [result] = await pool.query(
      "INSERT INTO Department (Dept_Name, Location) VALUES (?, ?)",
      [deptName, location]
    );

    res.status(201).json({
      success: true,
      message: "Department added successfully",
      deptId: result.insertId
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.put("/departments/:id", verifyToken, async (req, res) => {
  try {
    const { deptName, location } = req.body;

    await pool.query(
      "UPDATE Department SET Dept_Name = ?, Location = ? WHERE Dept_ID = ?",
      [deptName, location, req.params.id]
    );

    res.json({
      success: true,
      message: "Department updated successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.delete("/departments/:id", verifyToken, async (req, res) => {
  try {
    await pool.query("DELETE FROM Department WHERE Dept_ID = ?", [req.params.id]);

    res.json({
      success: true,
      message: "Department deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Cannot delete department linked with doctors"
    });
  }
});

module.exports = router;