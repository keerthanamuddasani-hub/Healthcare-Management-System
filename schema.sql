
CREATE DATABASE HealthManagementDB;
USE HealthManagementDB;
CREATE TABLE Department (
  Dept_ID INT PRIMARY KEY AUTO_INCREMENT,
  Dept_Name VARCHAR(50) NOT NULL,
  Location VARCHAR(50)
);


CREATE TABLE Patient (
  Patient_ID INT PRIMARY KEY AUTO_INCREMENT,
  Name VARCHAR(50) NOT NULL,
  DateOfBirth DATE,
  Gender VARCHAR(10),
  Phone VARCHAR(15) UNIQUE,
  Email VARCHAR(50) UNIQUE,
  Address VARCHAR(100),
  BloodGroup VARCHAR(5)
);

CREATE TABLE Doctor (
  Doctor_ID INT PRIMARY KEY AUTO_INCREMENT,
  Name VARCHAR(50) NOT NULL,
  Specialization VARCHAR(50) NOT NULL,
  Phone VARCHAR(15) UNIQUE,
  Email VARCHAR(50) UNIQUE,
  Experience_Years INT,
  Dept_ID INT,
  FOREIGN KEY (Dept_ID) REFERENCES Department(Dept_ID)
);

CREATE TABLE Nurse (
  Nurse_ID INT PRIMARY KEY AUTO_INCREMENT,
  Name VARCHAR(50) NOT NULL,
  Phone VARCHAR(15) UNIQUE,
  Dept_ID INT,
  FOREIGN KEY (Dept_ID) REFERENCES Department(Dept_ID)
);

CREATE TABLE Appointment (
  Appointment_ID INT PRIMARY KEY AUTO_INCREMENT,
  Patient_ID INT,
  Doctor_ID INT,
  Appointment_Date DATE NOT NULL,
  Appointment_Time TIME,
  Status VARCHAR(20) DEFAULT 'Scheduled',
  FOREIGN KEY (Patient_ID) REFERENCES Patient(Patient_ID),
  FOREIGN KEY (Doctor_ID) REFERENCES Doctor(Doctor_ID)
);

CREATE TABLE MedicalRecord (
  Record_ID INT PRIMARY KEY AUTO_INCREMENT,
  Patient_ID INT,
  Appointment_ID INT,
  Diagnosis VARCHAR(255),
  Treatment VARCHAR(255),
  Notes VARCHAR(255),
  FOREIGN KEY (Patient_ID) REFERENCES Patient(Patient_ID),
  FOREIGN KEY (Appointment_ID) REFERENCES Appointment(Appointment_ID)
);

CREATE TABLE Prescription (
  Prescription_ID INT PRIMARY KEY AUTO_INCREMENT,
  Appointment_ID INT,
  Medication_Name VARCHAR(100),
  Dosage VARCHAR(50),
  Duration VARCHAR(50),
  FOREIGN KEY (Appointment_ID) REFERENCES Appointment(Appointment_ID)
);

CREATE TABLE LabTest (
  Test_ID INT PRIMARY KEY AUTO_INCREMENT,
  Test_Name VARCHAR(50) NOT NULL,
  Cost DECIMAL(10,2)
);

CREATE TABLE TestReport (
  Report_ID INT PRIMARY KEY AUTO_INCREMENT,
  Test_ID INT,
  Appointment_ID INT,
  Result VARCHAR(255),
  Report_Date DATE,
  FOREIGN KEY (Test_ID) REFERENCES LabTest(Test_ID),
  FOREIGN KEY (Appointment_ID) REFERENCES Appointment(Appointment_ID)
);

CREATE TABLE Bill (
  Bill_ID INT PRIMARY KEY AUTO_INCREMENT,
  Appointment_ID INT,
  Total_Amount DECIMAL(10,2) NOT NULL,
  Bill_Date DATE,
  FOREIGN KEY (Appointment_ID) REFERENCES Appointment(Appointment_ID)
);

CREATE TABLE Payment (
  Payment_ID INT PRIMARY KEY AUTO_INCREMENT,
  Bill_ID INT,
  Payment_Date DATE,
  Amount DECIMAL(10,2),
  Payment_Method VARCHAR(30),
  Payment_Status VARCHAR(20),
  FOREIGN KEY (Bill_ID) REFERENCES Bill(Bill_ID)
);

CREATE TABLE Room (
  Room_ID INT PRIMARY KEY AUTO_INCREMENT,
  Room_Type VARCHAR(50),
  Availability_Status VARCHAR(20) DEFAULT 'Available'
);

CREATE TABLE Admission (
  Admission_ID INT PRIMARY KEY AUTO_INCREMENT,
  Patient_ID INT,
  Room_ID INT,
  Admission_Date DATE,
  Discharge_Date DATE,
  FOREIGN KEY (Patient_ID) REFERENCES Patient(Patient_ID),
  FOREIGN KEY (Room_ID) REFERENCES Room(Room_ID)
);

CREATE TABLE Admin (
  Admin_ID INT PRIMARY KEY AUTO_INCREMENT,
  Name VARCHAR(50) NOT NULL,
  Email VARCHAR(50) UNIQUE NOT NULL,
  Password VARCHAR(255) NOT NULL
);


DELIMITER $$

CREATE TRIGGER check_payment_amount
BEFORE INSERT ON Payment
FOR EACH ROW
BEGIN
  IF NEW.Amount < 0 THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Payment amount cannot be negative';
  END IF;
END$$

CREATE TRIGGER auto_payment_status
BEFORE INSERT ON Payment
FOR EACH ROW
BEGIN
  SET NEW.Payment_Status = 'Paid';
END$$

CREATE TRIGGER log_new_patient
AFTER INSERT ON Patient
FOR EACH ROW
BEGIN
  INSERT INTO Department (Dept_Name, Location)
  VALUES ('Log', 'System')
  ON DUPLICATE KEY UPDATE Dept_Name = 'Log';
END$$

DELIMITER ;

INSERT INTO Department VALUES
(101,'Cardiology','Block A'),
(102,'Neurology','Block B'),
(103,'Dermatology','Block C'),
(104,'Orthopedics','Block D'),
(105,'Pediatrics','Block E');

INSERT INTO Patient VALUES
(1,'Amit Sharma','2003-05-12','Male','9876543210','amit@gmail.com','Hyderabad','O+'),
(2,'Priya Reddy','2002-08-20','Female','9123456789','priya@gmail.com','Chennai','A+'),
(3,'Rahul Verma','1995-03-15','Male','9988001122','rahul@gmail.com','Mumbai','B+'),
(4,'Sneha Nair','1998-11-30','Female','9776543210','sneha@gmail.com','Bengaluru','AB+'),
(5,'Karthik Raj','2000-07-07','Male','9654321098','karthik@gmail.com','Kattankulathur','O-');

INSERT INTO Doctor VALUES
(201,'Dr. Arjun Patel','Cardiology','9988776655','arjun@hospital.com',10,101),
(202,'Dr. Meena Rao','Neurology','8877665544','meena@hospital.com',8,102),
(203,'Dr. Suresh Iyer','Dermatology','7766554433','suresh@hospital.com',5,103),
(204,'Dr. Kavitha Menon','Orthopedics','6655443322','kavitha@hospital.com',12,104);

INSERT INTO LabTest VALUES
(601,'Blood Test',500.00),
(602,'MRI Scan',3000.00),
(603,'X-Ray',800.00),
(604,'ECG',600.00),
(605,'Urine Test',300.00);

INSERT INTO Room VALUES
(1,'General Ward','Available'),
(2,'ICU','Occupied'),
(3,'Private Room','Available'),
(4,'Semi-Private','Available');

INSERT INTO Admin (Name, Email, Password) VALUES
('Admin User','admin@hospital.com','$2b$10$hashedpasswordhere');