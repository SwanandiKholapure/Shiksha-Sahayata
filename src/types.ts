export enum StudentStatus {
  PENDING = "Pending",
  VERIFIED = "Verified",
  REJECTED = "Rejected",
  SPONSORED = "Sponsored"
}

export enum RequestStatus {
  PENDING = "Pending",
  APPROVED = "Approved",
  REJECTED = "Rejected"
}

export interface Student {
  id: number;
  fullName: string;
  age: number;
  gender: string;
  className: string;
  schoolName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  status: StudentStatus;
  createdDate: string;
}

export interface Sponsor {
  id: number;
  fullName: string;
  profession: string;
  phone: string;
  email: string;
  city: string;
  studentId: number | null; // NULL initially
  createdDate: string;
}

export interface SponsorshipRequest {
  id: number;
  studentId: number;
  sponsorId: number;
  requestDate: string;
  status: RequestStatus;
  // Included for easy frontend rendering
  studentName?: string;
  studentClass?: string;
  studentSchool?: string;
  sponsorName?: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  createdDate: string;
}

export interface JavaFile {
  path: string;
  name: string;
  category: "entity" | "repository" | "service" | "serviceimpl" | "controller" | "dto" | "config" | "security" | "exception" | "thymeleaf" | "properties" | "other";
  content: string;
}
