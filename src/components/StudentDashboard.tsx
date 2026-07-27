import React, { useState, useEffect } from "react";
import { User, Key, RefreshCw, Send, CheckCircle2, Clock, AlertTriangle, ShieldCheck } from "lucide-react";
import { apiFetch } from "../lib/api";

interface StudentDashboardProps {
  studentId: number;
  onLogout: () => void;
}

export default function StudentDashboard({ studentId, onLogout }: StudentDashboardProps) {
  const [student, setStudent] = useState<any>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form states
  const [editMode, setEditMode] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    age: "",
    className: "",
    schoolName: "",
    phone: "",
    address: "",
    city: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      // Find the specific student from the sponsor list API
      const { data: students } = await apiFetch<any[]>("/api/sponsor/students");
      const currentStudent = students.find((s: any) => s.id === studentId);
      
      if (currentStudent) {
        setStudent(currentStudent);
        setProfileForm({
          fullName: currentStudent.fullName,
          age: String(currentStudent.age),
          className: currentStudent.className,
          schoolName: currentStudent.schoolName,
          phone: currentStudent.phone,
          address: currentStudent.address,
          city: currentStudent.city,
        });
      }

      const { data: requestsData } = await apiFetch<any[]>(`/api/student/${studentId}/requests`);
      setRequests(requestsData);
    } catch (err) {
      console.error("Failed to load student dashboard data.", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [studentId]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const { response: res, data } = await apiFetch<{ message?: string; student: unknown }>(`/api/student/${studentId}/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });

      if (!res.ok) throw new Error(data.message || "Update failed.");

      setSuccessMsg("Profile updated successfully!");
      setStudent(data.student);
      setEditMode(false);
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setErrorMsg("New passwords do not match.");
      return;
    }

    try {
      const { response: res, data } = await apiFetch<{ message?: string }>(`/api/student/${studentId}/change-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      if (!res.ok) throw new Error(data.message || "Password update failed.");

      setSuccessMsg("Password changed successfully!");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleRequestSponsorship = async () => {
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const { response: res, data } = await apiFetch<{ message?: string; student: unknown }>(`/api/student/${studentId}/request-sponsorship`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) throw new Error(data.message || "Failed to make request.");

      setSuccessMsg("Sponsorship request initiated successfully!");
      setStudent(data.student);
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <RefreshCw className="h-8 w-8 text-orange-500 animate-spin" />
        <p className="text-sm font-semibold text-slate-500">Loading student console...</p>
      </div>
    );
  }

  return (
    <div className="bg-transparent min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/60 shadow-xs gap-4 animate-fade-in">
          <div>
            <span className="text-xs font-bold text-orange-600 uppercase tracking-widest bg-orange-50 px-2.5 py-1 rounded">
              Student Control Panel
            </span>
            <h1 className="text-2xl font-black text-slate-900 mt-2">Welcome, {student?.fullName}!</h1>
          </div>
          <button
            onClick={onLogout}
            className="bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            Logout Session
          </button>
        </div>

        {/* Global Feedback Notifications */}
        {successMsg && (
          <div className="p-4 bg-orange-50 border border-orange-200 text-orange-800 rounded-xl text-xs font-semibold">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Column Left: Status Cards and Requests (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Sponsorship & Verification Status */}
            <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/60 shadow-xs space-y-6">
              <h3 className="font-bold text-slate-800 text-sm border-b border-gray-100 pb-3 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-orange-500" />
                <span>Verification & Sponsoring Status</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Verification Level */}
                <div className="bg-white/40 border border-white/60 rounded-xl p-4 space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">NGO Verification</span>
                  <div className="flex items-center space-x-2">
                    {student?.status === "Pending" ? (
                      <>
                        <Clock className="h-5 w-5 text-amber-500" />
                        <span className="text-sm font-bold text-amber-600">Pending Field Audit</span>
                      </>
                    ) : student?.status === "Rejected" ? (
                      <>
                        <AlertTriangle className="h-5 w-5 text-red-500" />
                        <span className="text-sm font-bold text-red-600">Rejected Audit</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-5 w-5 text-orange-600" />
                        <span className="text-sm font-bold text-orange-600">Verified & Approved</span>
                      </>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {student?.status === "Pending" 
                      ? "A local field executive is assigned to audit your documents. Ensure your phone is reachable."
                      : student?.status === "Rejected"
                      ? "Your account failed verification. Contact national support."
                      : "Your documents are cleared. Your profile is visible in the public directory."}
                  </p>
                </div>

                {/* Sponsoring Status */}
                <div className="bg-white/40 border border-white/60 rounded-xl p-4 space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Sponsorship Level</span>
                  <div className="flex items-center space-x-2">
                    {student?.status === "Sponsored" ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 text-orange-600" />
                        <span className="text-sm font-bold text-orange-600">Sponsored!</span>
                      </>
                    ) : (
                      <>
                        <Clock className="h-5 w-5 text-slate-400" />
                        <span className="text-sm font-bold text-slate-600">Awaiting Adopt</span>
                      </>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {student?.status === "Sponsored" 
                      ? "Congratulations! Your tuition fees are fully funded by your connected sponsor."
                      : "We are promoting your card to individual donors. Update your details to stay active."}
                  </p>
                </div>
              </div>

              {/* Action Button: Request Sponsorship Search */}
              {student?.status === "Verified" && (
                <div className="bg-orange-50 border border-orange-100/50 rounded-xl p-4 space-y-3">
                  <h4 className="font-bold text-orange-900 text-xs">Request Sponsorship Visibility</h4>
                  <p className="text-[11px] text-orange-700/80 leading-relaxed">
                    Make sure you have an active school fee demand slip. Click below to submit your sponsorship search request.
                  </p>
                  <button
                    onClick={handleRequestSponsorship}
                    className="flex items-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Search For Sponsors</span>
                  </button>
                </div>
              )}
            </div>

            {/* Sponsorship History Requests */}
            <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/60 shadow-xs space-y-4">
              <h3 className="font-bold text-slate-800 text-sm border-b border-gray-100 pb-3">Active Sponsorship Requests</h3>
              {requests.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs italic">
                  No active sponsorship connections or request history logs found.
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {requests.map((req: any) => (
                    <div key={req.id} className="py-3 flex justify-between items-center text-xs">
                      <div>
                        <h4 className="font-bold text-slate-800">Sponsor: {req.sponsorName}</h4>
                        <span className="text-[10px] text-slate-400 font-mono">Requested: {new Date(req.requestDate).toLocaleDateString()}</span>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                        req.status === "Approved"
                          ? "bg-orange-50 border-orange-100 text-orange-700"
                          : req.status === "Rejected"
                          ? "bg-red-50 border-red-100 text-red-700"
                          : "bg-amber-50 border-amber-100 text-amber-700"
                      }`}>
                        {req.status === "Approved" ? "Approved" : req.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Column Right: Profile Edit / Password (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* View & Update Profile */}
            <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/60 shadow-xs space-y-4">
              <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <User className="h-4 w-4 text-orange-500" />
                  <span>Student Profile</span>
                </h3>
                <button
                  onClick={() => setEditMode(!editMode)}
                  className="text-orange-600 hover:text-orange-700 text-xs font-bold cursor-pointer"
                >
                  {editMode ? "Cancel" : "Edit Profile"}
                </button>
              </div>

              {editMode ? (
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Full Name</label>
                      <input
                        type="text"
                        required
                        value={profileForm.fullName}
                        onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                        className="w-full text-xs px-3 py-2 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Age</label>
                      <input
                        type="number"
                        required
                        value={profileForm.age}
                        onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })}
                        className="w-full text-xs px-3 py-2 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Class Name</label>
                      <input
                        type="text"
                        required
                        value={profileForm.className}
                        onChange={(e) => setProfileForm({ ...profileForm, className: e.target.value })}
                        className="w-full text-xs px-3 py-2 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Phone Number</label>
                      <input
                        type="text"
                        required
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        className="w-full text-xs px-3 py-2 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">School Name</label>
                    <input
                      type="text"
                      required
                      value={profileForm.schoolName}
                      onChange={(e) => setProfileForm({ ...profileForm, schoolName: e.target.value })}
                      className="w-full text-xs px-3 py-2 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">City</label>
                      <input
                        type="text"
                        required
                        value={profileForm.city}
                        onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                        className="w-full text-xs px-3 py-2 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Address</label>
                      <input
                        type="text"
                        required
                        value={profileForm.address}
                        onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                        className="w-full text-xs px-3 py-2 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs py-2.5 rounded-lg cursor-pointer transition shadow-sm"
                  >
                    Save Profile Changes
                  </button>
                </form>
              ) : (
                <div className="space-y-3.5 text-xs text-slate-600">
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span>Full Name</span>
                    <span className="font-semibold text-slate-800">{student?.fullName}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span>Email Address</span>
                    <span className="font-semibold text-slate-800">{student?.email}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span>Class</span>
                    <span className="font-semibold text-slate-800">{student?.className}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span>Age / Gender</span>
                    <span className="font-semibold text-slate-800">{student?.age} yrs • {student?.gender}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span>School Name</span>
                    <span className="font-semibold text-slate-800 text-right max-w-[200px] truncate">{student?.schoolName}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span>Phone</span>
                    <span className="font-semibold text-slate-800">{student?.phone}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span>Location</span>
                    <span className="font-semibold text-slate-800 text-right max-w-[180px] truncate">{student?.address}, {student?.city}</span>
                  </div>
                  {student?.createdDate && (
                    <div className="flex justify-between">
                      <span>Joined On</span>
                      <span className="font-semibold text-slate-800 font-mono text-[11px]">{new Date(student.createdDate).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Change Password */}
            <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/60 shadow-xs space-y-4">
              <h3 className="font-bold text-slate-800 text-sm border-b border-gray-100 pb-3 flex items-center gap-2">
                <Key className="h-4 w-4 text-orange-500" />
                <span>Security (Change Password)</span>
              </h3>

              <form onSubmit={handlePasswordSubmit} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Current Password</label>
                  <input
                    type="password"
                    required
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">New Password</label>
                  <input
                    type="password"
                    required
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs py-2.5 rounded-lg cursor-pointer transition shadow-sm"
                >
                  Update Password
                </button>
              </form>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
