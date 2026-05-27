const express = require("express");
const db = require("../config/db");

const router = express.Router();

// GET all patients
router.get("/", (req, res) => {
  db.query("SELECT * FROM Patient ORDER BY Patient_ID DESC", (err, patients) => {
    if (err) return res.status(500).json({ success: false, message: err.message });

    res.json({ success: true, data: patients });
  });
});

// GET single patient + records
router.get("/:id", (req, res) => {
  const patientId = req.params.id;

  db.query("SELECT * FROM Patient WHERE Patient_ID = ?", [patientId], (err, patientRows) => {
    if (err) return res.status(500).json({ success: false, message: err.message });

    if (patientRows.length === 0) {
      return res.status(404).json({ success: false, message: "Patient not found" });
    }

    db.query(
      `SELECT mr.*, a.Appointment_Date, d.Name AS Doctor_Name
       FROM MedicalRecord mr
       LEFT JOIN Appointment a ON mr.Appointment_ID = a.Appointment_ID
       LEFT JOIN Doctor d ON a.Doctor_ID = d.Doctor_ID
       WHERE mr.Patient_ID = ?
       ORDER BY mr.Record_ID DESC`,
      [patientId],
      (err, records) => {
        if (err) return res.status(500).json({ success: false, message: err.message });

        res.json({
          success: true,
          data: {
            patient: patientRows[0],
            records
          }
        });
      }
    );
  });
});

// ADD medical record (NEW ROUTE)
router.post("/:id/medical-record", (req, res) => {
  const patientId = req.params.id;
  const { appointmentId, diagnosis, treatment, notes } = req.body;

  db.query(
    `INSERT INTO MedicalRecord
     (Patient_ID, Appointment_ID, Diagnosis, Treatment, Notes)
     VALUES (?, ?, ?, ?, ?)`,
    [patientId, appointmentId, diagnosis, treatment, notes || ""],
    (err, result) => {
      if (err) {
        return res.status(500).json({ success: false, message: err.message });
      }

      res.status(201).json({
        success: true,
        message: "Medical record added",
        recordId: result.insertId
      });
    }
  );
});

module.exports = router;