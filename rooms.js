const express = require("express");
const pool = require("../config/db");
const verifyToken = require("../middleware/auth");

const router = express.Router();

router.get("/", verifyToken, async (req, res) => {
  try {
    const [rooms] = await pool.query(
      `SELECT r.*, a.Admission_ID, a.Patient_ID, p.Name AS Patient_Name,
       a.Admission_Date, a.Discharge_Date
       FROM Room r
       LEFT JOIN Admission a
       ON r.Room_ID = a.Room_ID AND a.Discharge_Date IS NULL
       LEFT JOIN Patient p ON a.Patient_ID = p.Patient_ID
       ORDER BY r.Room_ID ASC`
    );

    res.json({ success: true, data: rooms });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/admit", verifyToken, async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { patientId, roomId, admissionDate } = req.body;

    await connection.beginTransaction();

    const [[room]] = await connection.query(
      "SELECT Availability_Status FROM Room WHERE Room_ID = ? FOR UPDATE",
      [roomId]
    );

    if (!room) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    if (room.Availability_Status !== "Available") {
      await connection.rollback();
      return res.status(409).json({ success: false, message: "Room is not available" });
    }

    const [result] = await connection.query(
      `INSERT INTO Admission (Patient_ID, Room_ID, Admission_Date, Discharge_Date)
       VALUES (?, ?, ?, NULL)`,
      [patientId, roomId, admissionDate || new Date()]
    );

    await connection.query(
      "UPDATE Room SET Availability_Status = 'Occupied' WHERE Room_ID = ?",
      [roomId]
    );

    await connection.commit();

    res.status(201).json({
      success: true,
      message: "Patient admitted successfully",
      admissionId: result.insertId
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

router.put("/discharge/:id", verifyToken, async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [[admission]] = await connection.query(
      "SELECT Room_ID FROM Admission WHERE Admission_ID = ?",
      [req.params.id]
    );

    if (!admission) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: "Admission not found" });
    }

    await connection.query(
      "UPDATE Admission SET Discharge_Date = CURDATE() WHERE Admission_ID = ?",
      [req.params.id]
    );

    await connection.query(
      "UPDATE Room SET Availability_Status = 'Available' WHERE Room_ID = ?",
      [admission.Room_ID]
    );

    await connection.commit();

    res.json({
      success: true,
      message: "Patient discharged successfully"
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ success: false, message: error.message });
  } finally {
    connection.release();
  }
});

module.exports = router;