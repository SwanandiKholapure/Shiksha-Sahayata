import { Student, Sponsor, StudentStatus } from "../src/types";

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

let studentsList: Student[] = [];
let sponsorsList: Sponsor[] = [];
let nextStudentId = 1;
let nextSponsorId = 1;

export function setAuthData(students: Student[], sponsors: Sponsor[], passwords: Map<string, string>) {
  studentsList = students;
  sponsorsList = sponsors;
  passwords.clear();
  passwords.forEach((value, key) => passwordsMap.set(key, value));
  nextStudentId = Math.max(0, ...students.map((s) => s.id)) + 1;
  nextSponsorId = Math.max(0, ...sponsors.map((s) => s.id)) + 1;
}

function emailExists(email: string): boolean {
  const normalized = email.toLowerCase();
  return (
    studentsList.some((s) => s.email.toLowerCase() === normalized) ||
    sponsorsList.some((s) => s.email.toLowerCase() === normalized)
  );
}

function phoneExists(phone: string): boolean {
  return studentsList.some((s) => s.phone === phone) || sponsorsList.some((s) => s.phone === phone);
}

export async function registerStudent(body: Record<string, unknown>) {
  const { fullName, age, gender, className, schoolName, phone, email, password, address, city } = body;

  if (!fullName || !age || !gender || !className || !schoolName || !phone || !email || !password || !address || !city) {
    throw new Error("All fields are required");
  }

  if (emailExists(String(email))) {
    throw new Error("Email is already registered");
  }

  if (phoneExists(String(phone))) {
    throw new Error("Phone number is already registered");
  }

  const newStudent: Student = {
    id: nextStudentId++,
    fullName: String(fullName),
    age: Number(age),
    gender: String(gender),
    className: String(className),
    schoolName: String(schoolName),
    phone: String(phone),
    email: String(email),
    address: String(address),
    city: String(city),
    status: StudentStatus.PENDING,
    createdDate: new Date().toISOString(),
  };

  studentsList.push(newStudent);
  passwordsMap.set(String(email), String(password));

  return {
    message: "Student registered successfully. Status: Pending Admin Verification.",
    student: newStudent,
  };
}

export async function registerSponsor(body: Record<string, unknown>) {
  const { fullName, profession, phone, email, password, city } = body;

  if (!fullName || !profession || !phone || !email || !password || !city) {
    throw new Error("All fields are required");
  }

  if (emailExists(String(email))) {
    throw new Error("Email is already registered");
  }

  if (phoneExists(String(phone))) {
    throw new Error("Phone number is already in use");
  }

  const newSponsor: Sponsor = {
    id: nextSponsorId++,
    fullName: String(fullName),
    profession: String(profession),
    phone: String(phone),
    email: String(email),
    city: String(city),
    studentId: null,
    createdDate: new Date().toISOString(),
  };

  sponsorsList.push(newSponsor);
  passwordsMap.set(String(email), String(password));

  return {
    message: "Sponsor registered successfully",
    sponsor: newSponsor,
  };
}

export async function loginStudent(body: Record<string, unknown>) {
  const { email, password } = body;

  if (!email || !password) {
    throw new Error("Invalid email or password");
  }

  const student = studentsList.find((s) => s.email.toLowerCase() === String(email).toLowerCase());
  if (!student) {
    throw new Error("Invalid email or password");
  }

  const registeredPassword = passwordsMap.get(student.email);
  if (registeredPassword !== password) {
    throw new Error("Invalid email or password");
  }

  return { message: "Login successful", user: student, role: "STUDENT" as const };
}

export async function loginSponsor(body: Record<string, unknown>) {
  const { email, password } = body;

  if (!email || !password) {
    throw new Error("Invalid email or password");
  }

  const sponsor = sponsorsList.find((s) => s.email.toLowerCase() === String(email).toLowerCase());
  if (!sponsor) {
    throw new Error("Invalid email or password");
  }

  const registeredPassword = passwordsMap.get(sponsor.email);
  if (registeredPassword !== password) {
    throw new Error("Invalid email or password");
  }

  return { message: "Login successful", user: sponsor, role: "SPONSOR" as const };
}

export function loginAdmin(body: Record<string, unknown>) {
  const { username, password } = body;

  if (username === "admin" && password === "admin123") {
    return {
      ok: true as const,
      message: "Admin login successful",
      user: { id: 999, fullName: "Administrator", email: "admin@shiksha.org" },
      role: "ADMIN" as const,
    };
  }

  return { ok: false as const, message: "Invalid Admin username or password" };
}
