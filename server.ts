import express from "express";
import path from "path";
import dotenv from "dotenv";
import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import { Student, Sponsor, SponsorshipRequest, ContactMessage, StudentStatus, RequestStatus } from "./src/types";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isApiOnly = process.env.API_ONLY === "true";
const allowedOrigins = (process.env.FRONTEND_URL ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  const requestOrigin = req.headers.origin;

  if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
    res.setHeader("Access-Control-Allow-Origin", requestOrigin);
    res.setHeader("Vary", "Origin");
  } else if (!isApiOnly && process.env.NODE_ENV !== "production") {
    res.setHeader("Access-Control-Allow-Origin", "*");
  }

  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }

  next();
});

app.use(express.json());
let dbPool: Pool | null = null;

function toDbDateTime(value?: string | Date): string {
  const date = value ? new Date(value) : new Date();
  return date.toISOString().slice(0, 19).replace("T", " ");
}

function toUiDateTime(value?: string | Date | null): string {
  if (!value) return new Date().toISOString();
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function toStudentFromRow(row: RowDataPacket): Student {
  return {
    id: row.id,
    fullName: row.full_name,
    age: Number(row.age),
    gender: row.gender,
    className: row.class_name,
    schoolName: row.school_name,
    phone: row.phone,
    email: row.email,
    address: row.address,
    city: row.city,
    status: row.status as StudentStatus,
    createdDate: toUiDateTime(row.created_date),
  };
}

function toSponsorFromRow(row: RowDataPacket): Sponsor {
  return {
    id: row.id,
    fullName: row.full_name,
    profession: row.profession,
    phone: row.phone,
    email: row.email,
    city: row.city,
    studentId: row.student_id === null ? null : Number(row.student_id),
    createdDate: toUiDateTime(row.created_date),
  };
}

function toContactFromRow(row: RowDataPacket): ContactMessage {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
    createdDate: toUiDateTime(row.created_date),
  };
}

async function getStudentByEmailFromDb(email: string): Promise<Student | null> {
  if (!dbPool) return null;
  const [rows] = await dbPool.query<RowDataPacket[]>("SELECT * FROM students WHERE LOWER(email) = LOWER(?) LIMIT 1", [email]);
  return rows[0] ? toStudentFromRow(rows[0]) : null;
}

async function getSponsorByEmailFromDb(email: string): Promise<Sponsor | null> {
  if (!dbPool) return null;
  const [rows] = await dbPool.query<RowDataPacket[]>("SELECT * FROM sponsors WHERE LOWER(email) = LOWER(?) LIMIT 1", [email]);
  return rows[0] ? toSponsorFromRow(rows[0]) : null;
}

async function getStudentsFromDb(): Promise<Student[]> {
  if (!dbPool) return [];
  const [rows] = await dbPool.query<RowDataPacket[]>("SELECT * FROM students ORDER BY id ASC");
  return rows.map(toStudentFromRow);
}

async function getSponsorsFromDb(): Promise<Sponsor[]> {
  if (!dbPool) return [];
  const [rows] = await dbPool.query<RowDataPacket[]>("SELECT * FROM sponsors ORDER BY id ASC");
  return rows.map(toSponsorFromRow);
}

async function getContactMessagesFromDb(): Promise<ContactMessage[]> {
  if (!dbPool) return [];
  const [rows] = await dbPool.query<RowDataPacket[]>("SELECT * FROM contact_messages ORDER BY id ASC");
  return rows.map(toContactFromRow);
}

async function insertStudentToDb(student: Student): Promise<Student> {
  if (!dbPool) throw new Error("Database not available");
  const [result] = await dbPool.execute<ResultSetHeader>(
    `INSERT INTO students (full_name, age, gender, class_name, school_name, phone, email, address, city, status, created_date)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [student.fullName, student.age, student.gender, student.className, student.schoolName, student.phone, student.email, student.address, student.city, student.status, toDbDateTime(student.createdDate)]
  );
  const [rows] = await dbPool.query<RowDataPacket[]>("SELECT * FROM students WHERE id = ?", [result.insertId]);
  return toStudentFromRow(rows[0]);
}

async function insertSponsorToDb(sponsor: Sponsor): Promise<Sponsor> {
  if (!dbPool) throw new Error("Database not available");
  const [result] = await dbPool.execute<ResultSetHeader>(
    `INSERT INTO sponsors (full_name, profession, phone, email, city, student_id, created_date)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [sponsor.fullName, sponsor.profession, sponsor.phone, sponsor.email, sponsor.city, sponsor.studentId, toDbDateTime(sponsor.createdDate)]
  );
  const [rows] = await dbPool.query<RowDataPacket[]>("SELECT * FROM sponsors WHERE id = ?", [result.insertId]);
  return toSponsorFromRow(rows[0]);
}

async function insertContactToDb(message: ContactMessage): Promise<ContactMessage> {
  if (!dbPool) throw new Error("Database not available");
  const [result] = await dbPool.execute<ResultSetHeader>(
    `INSERT INTO contact_messages (name, email, message, created_date)
     VALUES (?, ?, ?, ?)`,
    [message.name, message.email, message.message, toDbDateTime(message.createdDate)]
  );
  const [rows] = await dbPool.query<RowDataPacket[]>("SELECT * FROM contact_messages WHERE id = ?", [result.insertId]);
  return toContactFromRow(rows[0]);
}

async function getSponsorshipRequestsFromDb(): Promise<SponsorshipRequest[]> {
  if (!dbPool) return [];
  const [rows] = await dbPool.query<RowDataPacket[]>("SELECT * FROM sponsorship_requests ORDER BY id ASC");
  return rows.map((row) => ({
    id: row.id,
    studentId: Number(row.student_id),
    sponsorId: Number(row.sponsor_id),
    requestDate: row.request_date,
    status: row.status as RequestStatus,
  }));
}

async function insertSponsorshipRequestToDb(request: SponsorshipRequest): Promise<SponsorshipRequest> {
  if (!dbPool) throw new Error("Database not available");
  const [result] = await dbPool.execute<ResultSetHeader>(
    `INSERT INTO sponsorship_requests (student_id, sponsor_id, request_date, status)
     VALUES (?, ?, ?, ?)`,
    [request.studentId, request.sponsorId, toDbDateTime(request.requestDate), request.status]
  );
  const [rows] = await dbPool.query<RowDataPacket[]>("SELECT * FROM sponsorship_requests WHERE id = ?", [result.insertId]);
  return {
    id: rows[0].id,
    studentId: Number(rows[0].student_id),
    sponsorId: Number(rows[0].sponsor_id),
    requestDate: rows[0].request_date,
    status: rows[0].status as RequestStatus,
  };
}

async function updateStudentInDb(student: Student): Promise<Student> {
  if (!dbPool) throw new Error("Database not available");
  await dbPool.execute(
    `UPDATE students SET full_name = ?, age = ?, gender = ?, class_name = ?, school_name = ?, phone = ?, email = ?, address = ?, city = ?, status = ?, created_date = ? WHERE id = ?`,
    [student.fullName, student.age, student.gender, student.className, student.schoolName, student.phone, student.email, student.address, student.city, student.status, toDbDateTime(student.createdDate), student.id]
  );
  const [rows] = await dbPool.query<RowDataPacket[]>("SELECT * FROM students WHERE id = ?", [student.id]);
  return toStudentFromRow(rows[0]);
}

async function updateSponsorInDb(sponsor: Sponsor): Promise<Sponsor> {
  if (!dbPool) throw new Error("Database not available");
  await dbPool.execute(
    `UPDATE sponsors SET full_name = ?, profession = ?, phone = ?, email = ?, city = ?, student_id = ?, created_date = ? WHERE id = ?`,
    [sponsor.fullName, sponsor.profession, sponsor.phone, sponsor.email, sponsor.city, sponsor.studentId, toDbDateTime(sponsor.createdDate), sponsor.id]
  );
  const [rows] = await dbPool.query<RowDataPacket[]>("SELECT * FROM sponsors WHERE id = ?", [sponsor.id]);
  return toSponsorFromRow(rows[0]);
}

async function updateSponsorshipRequestStatusInDb(id: number, status: RequestStatus): Promise<SponsorshipRequest | null> {
  if (!dbPool) return null;
  await dbPool.execute(`UPDATE sponsorship_requests SET status = ? WHERE id = ?`, [status, id]);
  const [rows] = await dbPool.query<RowDataPacket[]>("SELECT * FROM sponsorship_requests WHERE id = ?", [id]);
  if (!rows[0]) return null;
  return {
    id: rows[0].id,
    studentId: Number(rows[0].student_id),
    sponsorId: Number(rows[0].sponsor_id),
    requestDate: rows[0].request_date,
    status: rows[0].status as RequestStatus,
  };
}

async function deleteStudentFromDb(id: number): Promise<void> {
  if (!dbPool) return;
  await dbPool.execute(`DELETE FROM students WHERE id = ?`, [id]);
  await dbPool.execute(`DELETE FROM sponsorship_requests WHERE student_id = ?`, [id]);
}

async function deleteSponsorFromDb(id: number): Promise<void> {
  if (!dbPool) return;
  await dbPool.execute(`DELETE FROM sponsors WHERE id = ?`, [id]);
  await dbPool.execute(`DELETE FROM sponsorship_requests WHERE sponsor_id = ?`, [id]);
}

async function initDatabase() {
  const host = process.env.MYSQL_HOST;
  const user = process.env.MYSQL_USER;
  const database = process.env.MYSQL_DATABASE;

  if (!host || !user || !database) {
    console.warn("MySQL config incomplete. Falling back to in-memory data. Set MYSQL_HOST, MYSQL_USER, MYSQL_DATABASE, and MYSQL_PASSWORD to enable MySQL.");
    return null;
  }

  try {
    dbPool = mysql.createPool({
      host,
      port: Number(process.env.MYSQL_PORT || 3306),
      user,
      password: process.env.MYSQL_PASSWORD || "",
      database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    await dbPool.query("SELECT 1");
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        age INT NOT NULL,
        gender VARCHAR(20) NOT NULL,
        class_name VARCHAR(50) NOT NULL,
        school_name VARCHAR(255) NOT NULL,
        phone VARCHAR(20) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        address TEXT NOT NULL,
        city VARCHAR(100) NOT NULL,
        status VARCHAR(50) NOT NULL,
        created_date DATETIME NOT NULL
      )
    `);
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS sponsors (
        id INT AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        profession VARCHAR(255) NOT NULL,
        phone VARCHAR(20) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        city VARCHAR(100) NOT NULL,
        student_id INT NULL,
        created_date DATETIME NOT NULL
      )
    `);
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS sponsorship_requests (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NOT NULL,
        sponsor_id INT NOT NULL,
        request_date DATETIME NOT NULL,
        status VARCHAR(50) NOT NULL
      )
    `);
    await dbPool.query(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        created_date DATETIME NOT NULL
      )
    `);
    await seedDemoData();
    studentsList = await getStudentsFromDb();
    sponsorsList = await getSponsorsFromDb();
    sponsorshipRequestsList = await getSponsorshipRequestsFromDb();
    contactsList = await getContactMessagesFromDb();
    console.log(`MySQL connected to ${database}@${host}`);
    return dbPool;
  } catch (error) {
    console.error("MySQL connection failed:", error);
    dbPool = null;
    return null;
  }
}

// --- IN-MEMORY DATABASE WITH AUTHENTIC SEED DATA ---
let studentsList: Student[] = [
  {
    id: 1,
    fullName: "Aarav Sharma",
    age: 10,
    gender: "Male",
    className: "Class 5",
    schoolName: "Bal Bharati Public School",
    phone: "9876543210",
    email: "aarav.sharma@gmail.com",
    address: "Slum Colony Sec 4, Rohini",
    city: "Delhi",
    status: StudentStatus.VERIFIED,
    createdDate: "2026-06-15T10:00:00.000Z",
  },
  {
    id: 2,
    fullName: "Priya Patel",
    age: 12,
    gender: "Female",
    className: "Class 7",
    schoolName: "Municipal Girls High School",
    phone: "9876543211",
    email: "priya.patel@gmail.com",
    address: "Dharavi Sector 2, Sion",
    city: "Mumbai",
    status: StudentStatus.PENDING,
    createdDate: "2026-06-18T14:30:00.000Z",
  },
  {
    id: 3,
    fullName: "Rahul Das",
    age: 8,
    gender: "Male",
    className: "Class 3",
    schoolName: "Sharda Vidyalaya",
    phone: "9876543212",
    email: "rahul.das@gmail.com",
    address: "Kalighat Colony",
    city: "Kolkata",
    status: StudentStatus.SPONSORED,
    createdDate: "2026-06-10T09:00:00.000Z",
  },
  {
    id: 4,
    fullName: "Ananya Reddy",
    age: 14,
    gender: "Female",
    className: "Class 9",
    schoolName: "Zilla Parishad High School",
    phone: "9876543213",
    email: "ananya.reddy@gmail.com",
    address: "Kukatpally Village",
    city: "Hyderabad",
    status: StudentStatus.VERIFIED,
    createdDate: "2026-06-20T11:15:00.000Z",
  },
  {
    id: 5,
    fullName: "Kabir Khan",
    age: 11,
    gender: "Male",
    className: "Class 6",
    schoolName: "Al-Huda Academy",
    phone: "9876543214",
    email: "kabir.khan@gmail.com",
    address: "Chandni Chowk Gali 2",
    city: "Delhi",
    status: StudentStatus.PENDING,
    createdDate: "2026-06-25T16:45:00.000Z",
  },
  {
    id: 6,
    fullName: "Meera Nair",
    age: 13,
    gender: "Female",
    className: "Class 8",
    schoolName: "Government Vocational School",
    phone: "9876543215",
    email: "meera.nair@gmail.com",
    address: "Vyttila Lane 4",
    city: "Kochi",
    status: StudentStatus.VERIFIED,
    createdDate: "2026-06-26T12:00:00.000Z",
  }
];

let sponsorsList: Sponsor[] = [
  {
    id: 1,
    fullName: "Rajesh Singhania",
    profession: "Software Architect",
    phone: "9111222333",
    email: "rajesh@gmail.com",
    city: "Bengaluru",
    studentId: 3, // Sponsoring Rahul Das
    createdDate: "2026-06-11T11:00:00.000Z",
  },
  {
    id: 2,
    fullName: "Sudha Murthy",
    profession: "Philanthropist & Writer",
    phone: "9222333444",
    email: "sudha@philanthropy.org",
    city: "Pune",
    studentId: null,
    createdDate: "2026-06-22T08:30:00.000Z",
  }
];

let sponsorshipRequestsList: SponsorshipRequest[] = [
  {
    id: 1,
    studentId: 3,
    sponsorId: 1,
    requestDate: "2026-06-11T10:30:00.000Z",
    status: RequestStatus.APPROVED,
  },
  {
    id: 2,
    studentId: 1,
    sponsorId: 2,
    requestDate: "2026-06-27T15:20:00.000Z",
    status: RequestStatus.PENDING,
  }
];

let contactsList: ContactMessage[] = [
  {
    id: 1,
    name: "Dr. Vikram Seth",
    email: "vikram.seth@hospital.org",
    message: "I am interested in sponsoring school kits and uniforms for an entire class. Please let me know how to coordinate with your team.",
    createdDate: "2026-06-28T18:00:00.000Z",
  }
];

async function seedDemoData() {
  if (!dbPool) return;

  const [studentCountRows] = await dbPool.query<RowDataPacket[]>("SELECT COUNT(*) AS count FROM students");
  if (Number(studentCountRows[0].count) === 0) {
    for (const student of studentsList) {
      await dbPool.execute(
        `INSERT INTO students (id, full_name, age, gender, class_name, school_name, phone, email, address, city, status, created_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [student.id, student.fullName, student.age, student.gender, student.className, student.schoolName, student.phone, student.email, student.address, student.city, student.status, toDbDateTime(student.createdDate)]
      );
    }
  }

  const [sponsorCountRows] = await dbPool.query<RowDataPacket[]>("SELECT COUNT(*) AS count FROM sponsors");
  if (Number(sponsorCountRows[0].count) === 0) {
    for (const sponsor of sponsorsList) {
      await dbPool.execute(
        `INSERT INTO sponsors (id, full_name, profession, phone, email, city, student_id, created_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [sponsor.id, sponsor.fullName, sponsor.profession, sponsor.phone, sponsor.email, sponsor.city, sponsor.studentId, toDbDateTime(sponsor.createdDate)]
      );
    }
  }

  const [requestCountRows] = await dbPool.query<RowDataPacket[]>("SELECT COUNT(*) AS count FROM sponsorship_requests");
  if (Number(requestCountRows[0].count) === 0) {
    for (const request of sponsorshipRequestsList) {
      await dbPool.execute(
        `INSERT INTO sponsorship_requests (id, student_id, sponsor_id, request_date, status)
         VALUES (?, ?, ?, ?, ?)`,
        [request.id, request.studentId, request.sponsorId, toDbDateTime(request.requestDate), request.status]
      );
    }
  }

  const [contactCountRows] = await dbPool.query<RowDataPacket[]>("SELECT COUNT(*) AS count FROM contact_messages");
  if (Number(contactCountRows[0].count) === 0) {
    for (const contact of contactsList) {
      await dbPool.execute(
        `INSERT INTO contact_messages (id, name, email, message, created_date)
         VALUES (?, ?, ?, ?, ?)`,
        [contact.id, contact.name, contact.email, contact.message, toDbDateTime(contact.createdDate)]
      );
    }
  }
}

// Helper database auto-increment IDs
let nextStudentId = 7;
let nextSponsorId = 3;
let nextRequestId = 3;
let nextContactId = 2;

// Custom simple pass hash (for demo, passwords are plain checked but we mimic the DB auth flow)
const passwordsMap = new Map<string, string>([
  ["aarav.sharma@gmail.com", "aarav123"],
  ["priya.patel@gmail.com", "priya123"],
  ["rahul.das@gmail.com", "rahul123"],
  ["ananya.reddy@gmail.com", "ananya123"],
  ["kabir.khan@gmail.com", "kabir123"],
  ["meera.nair@gmail.com", "meera123"],
  ["rajesh@gmail.com", "rajesh123"],
  ["sudha@philanthropy.org", "sudha123"],
]);

// --- API ROUTES ---

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
    database: dbPool ? "mysql" : "memory",
  });
});

// 1. STUDENT AUTH MODULE
app.post("/api/auth/student/register", async (req, res) => {
  const { fullName, age, gender, className, schoolName, phone, email, password, address, city } = req.body;

  if (!fullName || !age || !gender || !className || !schoolName || !phone || !email || !password || !address || !city) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const existingStudentInMemory = studentsList.some(s => s.email.toLowerCase() === email.toLowerCase()) || sponsorsList.some(s => s.email.toLowerCase() === email.toLowerCase());
  if (existingStudentInMemory) {
    return res.status(400).json({ message: "Email is already registered" });
  }

  const existingPhoneInMemory = studentsList.some(s => s.phone === phone) || sponsorsList.some(s => s.phone === phone);
  if (existingPhoneInMemory) {
    return res.status(400).json({ message: "Phone number is already registered" });
  }

  try {
    const newStudent: Student = {
      id: nextStudentId++,
      fullName,
      age: Number(age),
      gender,
      className,
      schoolName,
      phone,
      email,
      address,
      city,
      status: StudentStatus.PENDING,
      createdDate: new Date().toISOString()
    };

    if (dbPool) {
      const savedStudent = await insertStudentToDb(newStudent);
      studentsList.push(savedStudent);
      passwordsMap.set(email, password);
      return res.status(201).json({ message: "Student registered successfully. Status: Pending Admin Verification.", student: savedStudent });
    }

    studentsList.push(newStudent);
    passwordsMap.set(email, password);
    return res.status(201).json({ message: "Student registered successfully. Status: Pending Admin Verification.", student: newStudent });
  } catch (error) {
    console.error("Student registration failed:", error);
    return res.status(500).json({ message: "Failed to save student to database" });
  }
});

app.post("/api/auth/student/login", async (req, res) => {
  const { email, password } = req.body;
  let student: Student | null = null;

  if (dbPool) {
    student = await getStudentByEmailFromDb(email);
  } else {
    student = studentsList.find(s => s.email.toLowerCase() === email.toLowerCase()) || null;
  }

  if (!student) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const registeredPassword = passwordsMap.get(student.email);
  if (registeredPassword !== password) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json({ message: "Login successful", user: student, role: "STUDENT" });
});

// 2. SPONSOR AUTH MODULE
app.post("/api/auth/sponsor/register", async (req, res) => {
  const { fullName, profession, phone, email, password, city } = req.body;

  if (!fullName || !profession || !phone || !email || !password || !city) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (studentsList.some(s => s.email.toLowerCase() === email.toLowerCase()) || sponsorsList.some(s => s.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ message: "Email is already registered" });
  }

  if (studentsList.some(s => s.phone === phone) || sponsorsList.some(s => s.phone === phone)) {
    return res.status(400).json({ message: "Phone number is already in use" });
  }

  try {
    const newSponsor: Sponsor = {
      id: nextSponsorId++,
      fullName,
      profession,
      phone,
      email,
      city,
      studentId: null,
      createdDate: new Date().toISOString()
    };

    if (dbPool) {
      const savedSponsor = await insertSponsorToDb(newSponsor);
      sponsorsList.push(savedSponsor);
      passwordsMap.set(email, password);
      return res.status(201).json({ message: "Sponsor registered successfully", sponsor: savedSponsor });
    }

    sponsorsList.push(newSponsor);
    passwordsMap.set(email, password);
    return res.status(201).json({ message: "Sponsor registered successfully", sponsor: newSponsor });
  } catch (error) {
    console.error("Sponsor registration failed:", error);
    return res.status(500).json({ message: "Failed to save sponsor to database" });
  }
});

app.post("/api/auth/sponsor/login", async (req, res) => {
  const { email, password } = req.body;
  let sponsor: Sponsor | null = null;

  if (dbPool) {
    sponsor = await getSponsorByEmailFromDb(email);
  } else {
    sponsor = sponsorsList.find(s => s.email.toLowerCase() === email.toLowerCase()) || null;
  }

  if (!sponsor) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const registeredPassword = passwordsMap.get(sponsor.email);
  if (registeredPassword !== password) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json({ message: "Login successful", user: sponsor, role: "SPONSOR" });
});

// 3. ADMIN FIXED LOGIN
app.post("/api/auth/admin/login", (req, res) => {
  const { username, password } = req.body;
  if (username === "admin" && password === "admin123") {
    res.json({
      message: "Admin login successful",
      user: { id: 999, fullName: "Administrator", email: "admin@shiksha.org" },
      role: "ADMIN"
    });
  } else {
    res.status(401).json({ message: "Invalid Admin username or password" });
  }
});

// 4. STUDENT USER DASHBOARD & ACTIONS
app.get("/api/student/:id/requests", async (req, res) => {
  const studentId = Number(req.params.id);
  let requests = sponsorshipRequestsList.filter(r => r.studentId === studentId);

  if (dbPool) {
    requests = await getSponsorshipRequestsFromDb();
    requests = requests.filter(r => r.studentId === studentId);
  }

  const richRequests = requests.map(r => {
    const sponsor = sponsorsList.find(s => s.id === r.sponsorId);
    return {
      ...r,
      sponsorName: sponsor ? sponsor.fullName : "Unknown Sponsor",
    };
  });

  res.json(richRequests);
});

app.post("/api/student/:id/request-sponsorship", async (req, res) => {
  const studentId = Number(req.params.id);
  const student = studentsList.find(s => s.id === studentId);

  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }

  if (student.status !== StudentStatus.VERIFIED) {
    return res.status(400).json({ message: "Only verified students can request sponsorship" });
  }

  const existingRequest = sponsorshipRequestsList.find(r => r.studentId === studentId && r.status !== RequestStatus.REJECTED);
  if (existingRequest) {
    return res.status(400).json({ message: "You already have an active or approved sponsorship request" });
  }

  if (dbPool) {
    const newRequest: SponsorshipRequest = {
      id: nextRequestId++,
      studentId,
      sponsorId: 0,
      requestDate: new Date().toISOString(),
      status: RequestStatus.PENDING,
    };

    await insertSponsorshipRequestToDb(newRequest);
    sponsorshipRequestsList.push(newRequest);
  }

  student.status = StudentStatus.VERIFIED;
  res.json({ message: "Sponsorship search activated. Your card is now visible to sponsors.", student });
});

app.put("/api/student/:id/profile", async (req, res) => {
  const studentId = Number(req.params.id);
  const { fullName, age, className, schoolName, phone, address, city } = req.body;
  
  const idx = studentsList.findIndex(s => s.id === studentId);
  if (idx === -1) {
    return res.status(404).json({ message: "Student not found" });
  }

  const updatedStudent: Student = {
    ...studentsList[idx],
    fullName,
    age: Number(age),
    className,
    schoolName,
    phone,
    address,
    city
  };

  if (dbPool) {
    const savedStudent = await updateStudentInDb(updatedStudent);
    studentsList[idx] = savedStudent;
    return res.json({ message: "Profile updated successfully", student: savedStudent });
  }

  studentsList[idx] = updatedStudent;
  res.json({ message: "Profile updated successfully", student: studentsList[idx] });
});

app.post("/api/student/:id/change-password", (req, res) => {
  const studentId = Number(req.params.id);
  const { currentPassword, newPassword } = req.body;

  const student = studentsList.find(s => s.id === studentId);
  if (!student) return res.status(404).json({ message: "Student not found" });

  const activePass = passwordsMap.get(student.email);
  if (activePass !== currentPassword) {
    return res.status(400).json({ message: "Current password does not match" });
  }

  passwordsMap.set(student.email, newPassword);
  res.json({ message: "Password updated successfully" });
});


// 5. SPONSOR USER DASHBOARD & ACTIONS
app.get("/api/sponsor/students", async (req, res) => {
  if (dbPool) {
    const students = await getStudentsFromDb();
    return res.json(students);
  }
  res.json(studentsList);
});

app.post("/api/sponsor/:id/sponsor-student", async (req, res) => {
  const sponsorId = Number(req.params.id);
  const { studentId } = req.body;

  const sponsor = sponsorsList.find(s => s.id === sponsorId);
  const student = studentsList.find(s => s.id === studentId);

  if (!sponsor || !student) {
    return res.status(404).json({ message: "Sponsor or Student not found" });
  }

  if (sponsor.studentId) {
    return res.status(400).json({ message: "You are already sponsoring a student. Complete or cancel your existing sponsorship to support another child." });
  }

  const newRequest: SponsorshipRequest = {
    id: nextRequestId++,
    studentId,
    sponsorId,
    requestDate: new Date().toISOString(),
    status: RequestStatus.PENDING
  };

  if (dbPool) {
    const savedRequest = await insertSponsorshipRequestToDb(newRequest);
    sponsorshipRequestsList.push(savedRequest);
    return res.status(201).json({ message: "Sponsorship request submitted successfully! Pending Admin approval.", request: savedRequest });
  }

  sponsorshipRequestsList.push(newRequest);
  res.status(201).json({ message: "Sponsorship request submitted successfully! Pending Admin approval.", request: newRequest });
});

app.get("/api/sponsor/:id/requests", async (req, res) => {
  const sponsorId = Number(req.params.id);
  let requests = sponsorshipRequestsList.filter(r => r.sponsorId === sponsorId);

  if (dbPool) {
    requests = await getSponsorshipRequestsFromDb();
    requests = requests.filter(r => r.sponsorId === sponsorId);
  }

  const richRequests = requests.map(r => {
    const student = studentsList.find(s => s.id === r.studentId);
    return {
      ...r,
      studentName: student ? student.fullName : "Unknown",
      studentClass: student ? student.className : "Unknown",
      studentSchool: student ? student.schoolName : "Unknown",
    };
  });

  res.json(richRequests);
});

app.put("/api/sponsor/:id/profile", async (req, res) => {
  const sponsorId = Number(req.params.id);
  const { fullName, profession, phone, city } = req.body;

  const idx = sponsorsList.findIndex(s => s.id === sponsorId);
  if (idx === -1) {
    return res.status(404).json({ message: "Sponsor not found" });
  }

  const updatedSponsor: Sponsor = {
    ...sponsorsList[idx],
    fullName,
    profession,
    phone,
    city
  };

  if (dbPool) {
    const savedSponsor = await updateSponsorInDb(updatedSponsor);
    sponsorsList[idx] = savedSponsor;
    return res.json({ message: "Profile updated successfully", sponsor: savedSponsor });
  }

  sponsorsList[idx] = updatedSponsor;
  res.json({ message: "Profile updated successfully", sponsor: sponsorsList[idx] });
});

// 6. CONTACT MESSAGE MODULE
app.post("/api/contact", async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ message: "All contact fields are required" });
  }

  try {
    const newMessage: ContactMessage = {
      id: nextContactId++,
      name,
      email,
      message,
      createdDate: new Date().toISOString()
    };

    if (dbPool) {
      const savedMessage = await insertContactToDb(newMessage);
      contactsList.push(savedMessage);
      return res.status(201).json({ message: "Message submitted successfully! Thank you for contacting us." });
    }

    contactsList.push(newMessage);
    return res.status(201).json({ message: "Message submitted successfully! Thank you for contacting us." });
  } catch (error) {
    console.error("Contact message save failed:", error);
    return res.status(500).json({ message: "Failed to save contact message" });
  }
});

app.get("/api/admin/contacts", async (req, res) => {
  if (dbPool) {
    const messages = await getContactMessagesFromDb();
    return res.json(messages);
  }
  res.json(contactsList);
});


// 7. ADMIN MANAGEMENT MODULE
app.get("/api/admin/analytics", async (req, res) => {
  if (dbPool) {
    const [students, sponsors, contacts, requests] = await Promise.all([
      getStudentsFromDb(),
      getSponsorsFromDb(),
      getContactMessagesFromDb(),
      getSponsorshipRequestsFromDb(),
    ]);

    const totalStudents = students.length;
    const totalSponsors = sponsors.length;
    const pendingRequests = requests.filter(r => r.status === RequestStatus.PENDING).length;
    const approvedRequests = requests.filter(r => r.status === RequestStatus.APPROVED).length;
    const rejectedRequests = requests.filter(r => r.status === RequestStatus.REJECTED).length;

    sponsorshipRequestsList = requests;

    return res.json({
      totalStudents,
      totalSponsors,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      studentsList: students,
      sponsorsList: sponsors,
      sponsorshipRequestsList: requests,
      contactsList: contacts,
    });
  }

  const totalStudents = studentsList.length;
  const totalSponsors = sponsorsList.length;
  const pendingRequests = sponsorshipRequestsList.filter(r => r.status === RequestStatus.PENDING).length;
  const approvedRequests = sponsorshipRequestsList.filter(r => r.status === RequestStatus.APPROVED).length;
  const rejectedRequests = sponsorshipRequestsList.filter(r => r.status === RequestStatus.REJECTED).length;

  res.json({
    totalStudents,
    totalSponsors,
    pendingRequests,
    approvedRequests,
    rejectedRequests,
    studentsList,
    sponsorsList,
    sponsorshipRequestsList,
    contactsList
  });
});

app.post("/api/admin/students/:id/approve", async (req, res) => {
  const id = Number(req.params.id);
  const student = studentsList.find(s => s.id === id);
  if (!student) return res.status(404).json({ message: "Student not found" });

  student.status = StudentStatus.VERIFIED;
  if (dbPool) {
    const savedStudent = await updateStudentInDb(student);
    const idx = studentsList.findIndex(s => s.id === id);
    if (idx !== -1) studentsList[idx] = savedStudent;
    return res.json({ message: "Student verified successfully", student: savedStudent });
  }
  res.json({ message: "Student verified successfully", student });
});

app.post("/api/admin/students/:id/reject", async (req, res) => {
  const id = Number(req.params.id);
  const student = studentsList.find(s => s.id === id);
  if (!student) return res.status(404).json({ message: "Student not found" });

  student.status = StudentStatus.REJECTED;
  if (dbPool) {
    const savedStudent = await updateStudentInDb(student);
    const idx = studentsList.findIndex(s => s.id === id);
    if (idx !== -1) studentsList[idx] = savedStudent;
    return res.json({ message: "Student rejected successfully", student: savedStudent });
  }
  res.json({ message: "Student rejected successfully", student });
});

app.delete("/api/admin/students/:id", async (req, res) => {
  const id = Number(req.params.id);
  studentsList = studentsList.filter(s => s.id !== id);
  sponsorshipRequestsList = sponsorshipRequestsList.filter(r => r.studentId !== id);
  sponsorsList.forEach(s => {
    if (s.studentId === id) s.studentId = null;
  });
  if (dbPool) {
    await deleteStudentFromDb(id);
  }
  res.json({ message: "Student deleted successfully" });
});

app.delete("/api/admin/sponsors/:id", async (req, res) => {
  const id = Number(req.params.id);
  const sponsor = sponsorsList.find(s => s.id === id);
  
  sponsorsList = sponsorsList.filter(s => s.id !== id);
  sponsorshipRequestsList = sponsorshipRequestsList.filter(r => r.sponsorId !== id);
  
  if (sponsor && sponsor.studentId) {
    const student = studentsList.find(st => st.id === sponsor.studentId);
    if (student) student.status = StudentStatus.VERIFIED;
  }

  if (dbPool) {
    await deleteSponsorFromDb(id);
  }

  res.json({ message: "Sponsor deleted successfully" });
});

app.post("/api/admin/assign-sponsor", async (req, res) => {
  const studentId = Number(req.body.studentId);
  const sponsorId = Number(req.body.sponsorId);

  if (!studentId || !sponsorId) {
    return res.status(400).json({ message: "Please select both a student and a sponsor." });
  }

  const student = studentsList.find(s => s.id === studentId);
  const sponsor = sponsorsList.find(s => s.id === sponsorId);

  if (!student) return res.status(404).json({ message: "Student not found" });
  if (!sponsor) return res.status(404).json({ message: "Sponsor not found" });
  if (student.status === StudentStatus.SPONSORED) {
    return res.status(400).json({ message: "This student is already sponsored." });
  }
  if (sponsor.studentId && sponsor.studentId !== studentId) {
    return res.status(400).json({ message: "This sponsor is already assigned to another student." });
  }

  const newRequest: SponsorshipRequest = {
    id: nextRequestId++,
    studentId: student.id,
    sponsorId: sponsor.id,
    requestDate: new Date().toISOString(),
    status: RequestStatus.APPROVED,
  };

  student.status = StudentStatus.SPONSORED;
  sponsor.studentId = student.id;
  sponsorshipRequestsList = [...sponsorshipRequestsList, newRequest];

  for (const existingRequest of sponsorshipRequestsList) {
    if (existingRequest.studentId === student.id && existingRequest.id !== newRequest.id && existingRequest.status === RequestStatus.PENDING) {
      existingRequest.status = RequestStatus.REJECTED;
      if (dbPool) {
        await updateSponsorshipRequestStatusInDb(existingRequest.id, RequestStatus.REJECTED);
      }
    }
  }

  if (dbPool) {
    await dbPool.execute(
      `INSERT INTO sponsorship_requests (student_id, sponsor_id, request_date, status) VALUES (?, ?, ?, ?)`,
      [newRequest.studentId, newRequest.sponsorId, toDbDateTime(newRequest.requestDate), newRequest.status]
    );
    await dbPool.execute(`UPDATE students SET status = ? WHERE id = ?`, [student.status, student.id]);
    await dbPool.execute(`UPDATE sponsors SET student_id = ? WHERE id = ?`, [sponsor.studentId, sponsor.id]);
  }

  const studentIdx = studentsList.findIndex(s => s.id === student.id);
  if (studentIdx !== -1) studentsList[studentIdx] = student;
  const sponsorIdx = sponsorsList.findIndex(s => s.id === sponsor.id);
  if (sponsorIdx !== -1) sponsorsList[sponsorIdx] = sponsor;

  res.json({ message: `Sponsor assigned successfully. ${student.fullName} is now linked to ${sponsor.fullName}.` });
});

app.post("/api/admin/requests/:id/approve", async (req, res) => {
  const id = Number(req.params.id);
  const request = sponsorshipRequestsList.find(r => r.id === id);
  if (!request) return res.status(404).json({ message: "Sponsorship request not found" });

  request.status = RequestStatus.APPROVED;

  const student = studentsList.find(s => s.id === request.studentId);
  if (student) {
    student.status = StudentStatus.SPONSORED;
  }

  const sponsor = sponsorsList.find(s => s.id === request.sponsorId);
  if (sponsor) {
    sponsor.studentId = request.studentId;
  }

  sponsorshipRequestsList.forEach(r => {
    if (r.studentId === request.studentId && r.id !== request.id && r.status === RequestStatus.PENDING) {
      r.status = RequestStatus.REJECTED;
    }
  });

  if (dbPool) {
    await updateSponsorshipRequestStatusInDb(id, RequestStatus.APPROVED);
    const studentIdx = studentsList.findIndex(s => s.id === request.studentId);
    if (studentIdx !== -1) await updateStudentInDb(studentsList[studentIdx]);
    const sponsorIdx = sponsorsList.findIndex(s => s.id === request.sponsorId);
    if (sponsorIdx !== -1) await updateSponsorInDb(sponsorsList[sponsorIdx]);
  }

  res.json({ message: "Sponsorship request approved! Student linked successfully." });
});

app.post("/api/admin/requests/:id/reject", async (req, res) => {
  const id = Number(req.params.id);
  const request = sponsorshipRequestsList.find(r => r.id === id);
  if (!request) return res.status(404).json({ message: "Sponsorship request not found" });

  request.status = RequestStatus.REJECTED;
  if (dbPool) {
    await updateSponsorshipRequestStatusInDb(id, RequestStatus.REJECTED);
  }
  res.json({ message: "Sponsorship request rejected." });
});

// Serve the Java files content to the browser for exploration/download
import { JAVA_PROJECT_FILES } from "./src/data/javaFiles";
app.get("/api/java-code", (req, res) => {
  res.json(JAVA_PROJECT_FILES);
});


// --- VITE DEV SERVER AND PRODUCTION SERVING ---
async function startServer() {
  await initDatabase();

  if (isApiOnly) {
    app.use((req, res) => {
      res.status(404).json({ message: "API route not found" });
    });
  } else if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    const mode = isApiOnly ? "API only" : process.env.NODE_ENV === "production" ? "full stack" : "development";
    console.log(`Server running at http://localhost:${PORT} (${mode})`);
  });
}

startServer();
