const express = require("express");
const pool = require("../config/db");
const verifyToken = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const [tests] = await pool.query(
      "SELECT * FROM LabTest ORDER BY Test_ID DESC"
    );

    res.json({
      success: true,
      data: tests
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.post("/report", verifyToken, async (req, res) => {
  try {
    const { testId, appointmentId, result, reportDate } = req.body;

    if (!testId || !appointmentId || !result) {
      return res.status(400).json({
        success: false,
        message: "Test ID, appointment ID and result are required"
      });
    }

    const [insertResult] = await pool.query(
      `INSERT INTO TestReport
       (Test_ID, Appointment_ID, Result, Report_Date)
       VALUES (?, ?, ?, ?)`,
      [testId, appointmentId, result, reportDate || new Date()]
    );

    res.status(201).json({
      success: true,
      message: "Lab test report added successfully",
      reportId: insertResult.insertId
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get("/reports/:apptId", verifyToken, async (req, res) => {
  try {
    const [reports] = await pool.query(
      `SELECT tr.*, lt.Test_Name, lt.Cost
       FROM TestReport tr
       LEFT JOIN LabTest lt ON tr.Test_ID = lt.Test_ID
       WHERE tr.Appointment_ID = ?
       ORDER BY tr.Report_Date DESC`,
      [req.params.apptId]
    );

    res.json({
      success: true,
      data: reports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.post("/", verifyToken, async (req, res) => {
  try {
    const { testName, cost } = req.body;

    if (!testName || cost === undefined) {
      return res.status(400).json({
        success: false,
        message: "Test name and cost are required"
      });
    }

    const [result] = await pool.query(
      "INSERT INTO LabTest (Test_Name, Cost) VALUES (?, ?)",
      [testName, cost]
    );

    res.status(201).json({
      success: true,
      message: "Lab test added successfully",
      testId: result.insertId
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.put("/:id", verifyToken, async (req, res) => {
  try {
    const { testName, cost } = req.body;

    await pool.query(
      "UPDATE LabTest SET Test_Name = ?, Cost = ? WHERE Test_ID = ?",
      [testName, cost, req.params.id]
    );

    res.json({
      success: true,
      message: "Lab test updated successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.delete("/:id", verifyToken, async (req, res) => {
  try {
    await pool.query("DELETE FROM LabTest WHERE Test_ID = ?", [req.params.id]);

    res.json({
      success: true,
      message: "Lab test deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Cannot delete lab test linked with reports"
    });
  }
});

module.exports = router;