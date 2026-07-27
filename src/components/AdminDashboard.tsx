import { useState, useEffect, type FormEvent } from "react";
import { Users, UserCheck, Shield, RefreshCw, AlertCircle, Check, X, Trash2, MailOpen, FileText, CheckCircle2 } from "lucide-react";

interface AdminDashboardProps {
  onLogout: () => void;
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedSponsorId, setSelectedSponsorId] = useState("");

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/analytics");
      const data = await res.json();
      setAnalytics(data);
    } catch (err) {
      console.error("Failed to fetch admin analytics", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleApproveStudent = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/students/${id}/approve`, { method: "POST" });
      const data = await res.json();
      setSuccessMsg(data.message);
      fetchAnalytics();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleRejectStudent = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/students/${id}/reject`, { method: "POST" });
      const data = await res.json();
      setSuccessMsg(data.message);
      fetchAnalytics();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteStudent = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this student registration? This will cancel any connected sponsorship requests.")) return;
    try {
      const res = await fetch(`/api/admin/students/${id}`, { method: "DELETE" });
      const data = await res.json();
      setSuccessMsg(data.message);
      fetchAnalytics();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleDeleteSponsor = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this sponsor? Their sponsored child will become available for sponsorship again.")) return;
    try {
      const res = await fetch(`/api/admin/sponsors/${id}`, { method: "DELETE" });
      const data = await res.json();
      setSuccessMsg(data.message);
      fetchAnalytics();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleApproveRequest = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/requests/${id}/approve`, { method: "POST" });
      const data = await res.json();
      setSuccessMsg(data.message);
      fetchAnalytics();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleAssignSponsor = async (e: FormEvent) => {
    e.preventDefault();

    if (!selectedStudentId || !selectedSponsorId) {
      setErrorMsg("Select both a student and a sponsor before assigning.");
      return;
    }

    try {
      const res = await fetch("/api/admin/assign-sponsor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: Number(selectedStudentId), sponsorId: Number(selectedSponsorId) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to assign sponsor");

      setSuccessMsg(data.message);
      setSelectedStudentId("");
      setSelectedSponsorId("");
      fetchAnalytics();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleRejectRequest = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/requests/${id}/reject`, { method: "POST" });
      const data = await res.json();
      setSuccessMsg(data.message);
      fetchAnalytics();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <RefreshCw className="h-8 w-8 text-orange-500 animate-spin" />
        <p className="text-sm font-semibold text-slate-500">Loading administrative console...</p>
      </div>
    );
  }

  // Count summaries for charts
  const totalSt = analytics?.totalStudents || 0;
  const pendingSt = analytics?.studentsList?.filter((s: any) => s.status === "Pending")?.length || 0;
  const verifiedSt = analytics?.studentsList?.filter((s: any) => s.status === "Verified")?.length || 0;
  const sponsoredSt = analytics?.studentsList?.filter((s: any) => s.status === "Sponsored")?.length || 0;
  const rejectedSt = analytics?.studentsList?.filter((s: any) => s.status === "Rejected")?.length || 0;

  const totalSpons = analytics?.totalSponsors || 0;
  const pendingReqs = analytics?.pendingRequests || 0;
  const approvedReqs = analytics?.approvedRequests || 0;
  const rejectedReqs = analytics?.rejectedRequests || 0;
  const eligibleStudents = (analytics?.studentsList || []).filter((s: any) => s.status !== "Sponsored" && s.status !== "Rejected");
  const availableSponsors = (analytics?.sponsorsList || []).filter((sp: any) => !sp.studentId);

  return (
    <div className="bg-transparent min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Console Banner */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/60 shadow-xs gap-4 animate-fade-in">
          <div className="flex items-center space-x-3.5">
            <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl border border-orange-100">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-orange-600 uppercase tracking-widest bg-orange-50 px-2.5 py-1 rounded">
                Admin Privilege
              </span>
              <h1 className="text-2xl font-black text-slate-900 mt-1">Shiksha Core Console</h1>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            Exit Console
          </button>
        </div>

        {/* Messaging Logs */}
        {successMsg && (
          <div className="p-4 bg-orange-50 border border-orange-200 text-orange-800 rounded-xl text-xs font-semibold animate-fade-in">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-semibold animate-fade-in">
            {errorMsg}
          </div>
        )}

        {/* Metric Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          <div className="bg-white/60 backdrop-blur-md rounded-2xl p-5 border border-white/60 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Total Students</span>
            <p className="text-3xl font-black text-slate-800 mt-2">{totalSt}</p>
            <div className="text-[10px] text-slate-500 mt-2 font-medium">Active database entries</div>
          </div>
          <div className="bg-white/60 backdrop-blur-md rounded-2xl p-5 border border-white/60 shadow-xs">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Total Sponsors</span>
            <p className="text-3xl font-black text-slate-800 mt-2">{totalSpons}</p>
            <div className="text-[10px] text-slate-500 mt-2 font-medium">Verified contributors</div>
          </div>
          <div className="bg-white/60 backdrop-blur-md rounded-2xl p-5 border border-white/60 shadow-xs">
            <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wide">Pending Actions</span>
            <p className="text-3xl font-black text-orange-600 mt-2">{pendingReqs + pendingSt}</p>
            <div className="text-[10px] text-orange-500 mt-2 font-medium">Awaiting verification</div>
          </div>
          <div className="bg-white/60 backdrop-blur-md rounded-2xl p-5 border border-white/60 shadow-xs">
            <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wide">Approved Deals</span>
            <p className="text-3xl font-black text-emerald-600 mt-2">{approvedReqs}</p>
            <div className="text-[10px] text-emerald-500 mt-2 font-medium">Active educational aids</div>
          </div>
          <div className="bg-white/60 backdrop-blur-md rounded-2xl p-5 border border-white/60 shadow-xs">
            <span className="text-[10px] font-bold text-red-600 uppercase tracking-wide">Rejected Requests</span>
            <p className="text-3xl font-black text-red-600 mt-2">{rejectedReqs}</p>
            <div className="text-[10px] text-red-500 mt-2 font-medium">Declined request history</div>
          </div>
        </div>

        {/* Charts & Graphs Panel (Relational representation) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Bar Chart representing Student States (7 Cols) */}
          <div className="lg:col-span-7 bg-white/60 backdrop-blur-md rounded-3xl p-6 border border-white/60 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Student Status Breakdown</h3>
            <div className="space-y-4 pt-4">
              {[
                { label: "Pending Audit", count: pendingSt, pct: totalSt ? (pendingSt / totalSt) * 100 : 0, color: "bg-amber-500" },
                { label: "Verified & Ready", count: verifiedSt, pct: totalSt ? (verifiedSt / totalSt) * 100 : 0, color: "bg-blue-500" },
                { label: "Sponsored (Funded)", count: sponsoredSt, pct: totalSt ? (sponsoredSt / totalSt) * 100 : 0, color: "bg-orange-500" },
                { label: "Rejected Applications", count: rejectedSt, pct: totalSt ? (rejectedSt / totalSt) * 100 : 0, color: "bg-red-500" },
              ].map((bar, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-700">{bar.label}</span>
                    <span className="font-black text-slate-800">{bar.count} students ({Math.round(bar.pct)}%)</span>
                  </div>
                  <div className="w-full h-3 bg-white/50 border border-white/40 rounded-full overflow-hidden">
                    <div className={`h-full ${bar.color} transition-all duration-500 rounded-full`} style={{ width: `${bar.pct || 5}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pie Chart representation of Sponsorship Requests (5 Cols) */}
          <div className="lg:col-span-5 bg-white/60 backdrop-blur-md rounded-3xl p-6 border border-white/60 shadow-xs space-y-4 flex flex-col justify-between">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Sponsorship Requests Share</h3>
            
            <div className="flex items-center justify-center py-4 relative">
              {/* Beautiful interactive CSS pie donut visualization representing Pending/Approved/Rejected */}
              <div className="w-32 h-32 rounded-full border-[14px] border-orange-500 flex items-center justify-center relative shadow-sm">
                <div className="absolute inset-0 rounded-full border-[14px] border-amber-500 border-t-transparent border-r-transparent"></div>
                <div className="absolute inset-0 rounded-full border-[14px] border-red-500 border-b-transparent border-l-transparent"></div>
                <div className="text-center">
                  <span className="text-xl font-black text-slate-800">{pendingReqs + approvedReqs + rejectedReqs}</span>
                  <p className="text-[9px] text-slate-400 uppercase font-bold">Total Req</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs border-t border-white/40 pt-4">
              <div className="space-y-1">
                <span className="inline-block h-2 w-2 rounded-full bg-amber-500"></span>
                <p className="text-[10px] text-slate-400">Pending</p>
                <p className="font-black text-slate-800">{pendingReqs}</p>
              </div>
              <div className="space-y-1">
                <span className="inline-block h-2 w-2 rounded-full bg-orange-500"></span>
                <p className="text-[10px] text-slate-400">Approved</p>
                <p className="font-black text-slate-800">{approvedReqs}</p>
              </div>
              <div className="space-y-1">
                <span className="inline-block h-2 w-2 rounded-full bg-red-500"></span>
                <p className="text-[10px] text-slate-400">Rejected</p>
                <p className="font-black text-slate-800">{rejectedReqs}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sponsor Assignment Panel */}
        <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/60 shadow-xs p-6 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Assign Sponsor to Student</h3>
              <p className="text-xs text-slate-500 mt-1">Choose a verified student and an available sponsor so the admin can confirm who will receive support.</p>
            </div>
            <div className="text-right text-xs text-slate-500">
              <p className="font-bold text-orange-600">{eligibleStudents.length} student(s) ready for sponsorship</p>
              <p>{availableSponsors.length} sponsor(s) available</p>
            </div>
          </div>

          <form onSubmit={handleAssignSponsor} className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Student</label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2.5 text-sm text-slate-700 shadow-xs outline-none focus:border-orange-400"
              >
                <option value="">Select a student</option>
                {eligibleStudents.map((student: any) => (
                  <option key={student.id} value={student.id}>
                    {student.fullName} — {student.schoolName} ({student.status})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Sponsor</label>
              <select
                value={selectedSponsorId}
                onChange={(e) => setSelectedSponsorId(e.target.value)}
                className="w-full rounded-xl border border-white/60 bg-white/70 px-3 py-2.5 text-sm text-slate-700 shadow-xs outline-none focus:border-orange-400"
              >
                <option value="">Select a sponsor</option>
                {availableSponsors.map((sponsor: any) => (
                  <option key={sponsor.id} value={sponsor.id}>
                    {sponsor.fullName} — {sponsor.profession} ({sponsor.city})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full md:w-auto px-4 py-2.5 rounded-xl bg-orange-500 text-white text-sm font-bold shadow-sm hover:bg-orange-600 transition cursor-pointer"
            >
              Assign Sponsor
            </button>
          </form>

          <p className="text-[11px] text-slate-500">Once assigned, the student will appear as Sponsored and the sponsor will be linked in the records below.</p>
        </div>

        {/* Student registrations auditing table */}
        <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/60 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-white/40 bg-white/30">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
              <Users className="h-4.5 w-4.5 text-orange-600" />
              <span>Student Registration Audits</span>
            </h3>
          </div>
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/20 text-slate-400 border-b border-white/40 uppercase tracking-wide text-[10px]">
                  <th className="px-6 py-3 font-semibold">Student</th>
                  <th className="px-6 py-3 font-semibold">School & Class</th>
                  <th className="px-6 py-3 font-semibold">Phone & Location</th>
                  <th className="px-6 py-3 font-semibold">Audit Level</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/40 text-slate-700 font-medium">
                {analytics?.studentsList?.map((s: any) => (
                  <tr key={s.id} className="hover:bg-white/40 transition">
                    <td className="px-6 py-4">
                      <p className="font-black text-slate-900">{s.fullName}</p>
                      <span className="text-[10px] text-slate-400">{s.email}</span>
                    </td>
                    <td className="px-6 py-4">
                      <p>{s.schoolName}</p>
                      <span className="text-[10px] text-slate-400">{s.className} • {s.age} yrs</span>
                    </td>
                    <td className="px-6 py-4">
                      <p>{s.phone}</p>
                      <span className="text-[10px] text-slate-400 font-mono">{s.address}, {s.city}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[9px] font-black px-2.5 py-1 rounded-full border ${
                        s.status === "Sponsored"
                          ? "bg-orange-50 border-orange-100 text-orange-700"
                          : s.status === "Verified"
                          ? "bg-blue-50 border-blue-100 text-blue-700"
                          : s.status === "Rejected"
                          ? "bg-red-50 border-red-100 text-red-700"
                          : "bg-amber-50 border-amber-100 text-amber-700"
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {s.status === "Pending" && (
                        <>
                          <button
                            onClick={() => handleApproveStudent(s.id)}
                            className="p-1.5 bg-white/40 text-orange-600 hover:bg-orange-50 hover:text-orange-700 rounded-lg border border-white/60 transition inline-flex items-center cursor-pointer shadow-xs"
                            title="Verify Application"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleRejectStudent(s.id)}
                            className="p-1.5 bg-white/40 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg border border-white/60 transition inline-flex items-center cursor-pointer shadow-xs"
                            title="Reject Application"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleDeleteStudent(s.id)}
                        className="p-1.5 bg-white/20 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg border border-white/60 transition inline-flex items-center cursor-pointer shadow-xs"
                        title="Delete record"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sponsorship Requests Approvals */}
        <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/60 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-white/40 bg-white/30">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
              <UserCheck className="h-4.5 w-4.5 text-orange-600" />
              <span>Sponsorship Request Approvals</span>
            </h3>
          </div>
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/20 text-slate-400 border-b border-white/40 uppercase tracking-wide text-[10px]">
                  <th className="px-6 py-3 font-semibold">Student Ref</th>
                  <th className="px-6 py-3 font-semibold">Sponsor Ref</th>
                  <th className="px-6 py-3 font-semibold">Request Logged</th>
                  <th className="px-6 py-3 font-semibold">Current State</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/40 text-slate-700 font-medium">
                {analytics?.sponsorshipRequestsList?.map((r: any) => {
                  const student = analytics.studentsList?.find((s: any) => s.id === r.studentId);
                  const sponsor = analytics.sponsorsList?.find((sp: any) => sp.id === r.sponsorId);
                  return (
                    <tr key={r.id} className="hover:bg-white/40 transition">
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-800">{student?.fullName || `ID: ${r.studentId}`}</p>
                        <p className="text-[10px] text-slate-400">{student?.schoolName}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-800">{sponsor?.fullName || `ID: ${r.sponsorId}`}</p>
                        <p className="text-[10px] text-slate-400">{sponsor?.profession}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-mono">
                        {new Date(r.requestDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[9px] font-black px-2.5 py-0.5 rounded-full border ${
                          r.status === "Approved"
                            ? "bg-orange-50 border-orange-100 text-orange-700"
                            : r.status === "Rejected"
                            ? "bg-red-50 border-red-100 text-red-700"
                            : "bg-amber-50 border-amber-100 text-amber-700"
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {r.status === "Pending" && (
                          <>
                            <button
                              onClick={() => handleApproveRequest(r.id)}
                              className="px-2.5 py-1.5 bg-orange-500 text-white hover:bg-orange-600 rounded-lg text-[10px] font-bold transition inline-flex items-center space-x-1 cursor-pointer shadow-sm"
                            >
                              <span>Approve Link</span>
                            </button>
                            <button
                              onClick={() => handleRejectRequest(r.id)}
                              className="px-2.5 py-1.5 bg-slate-800 text-white hover:bg-slate-900 rounded-lg text-[10px] font-bold transition inline-flex items-center space-x-1 cursor-pointer shadow-sm"
                            >
                              <span>Reject Link</span>
                            </button>
                          </>
                        )}
                        {r.status === "Approved" && (
                          <span className="text-[10px] text-orange-600 font-bold flex items-center justify-end gap-1 font-sans">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Linked & Authorized</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sponsor list directory block */}
        <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/60 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-white/40 bg-white/30">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Verified Sponsors</h3>
          </div>
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/20 text-slate-400 border-b border-white/40 uppercase tracking-wide text-[10px]">
                  <th className="px-6 py-3 font-semibold">Sponsor Details</th>
                  <th className="px-6 py-3 font-semibold">Phone & Location</th>
                  <th className="px-6 py-3 font-semibold">Linked Student</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/40 text-slate-700 font-medium">
                {analytics?.sponsorsList?.map((sp: any) => {
                  const connectedStud = sp.studentId ? analytics.studentsList?.find((s: any) => s.id === sp.studentId) : null;
                  return (
                    <tr key={sp.id} className="hover:bg-white/40 transition">
                      <td className="px-6 py-4">
                        <p className="font-black text-slate-900">{sp.fullName}</p>
                        <span className="text-[10px] text-slate-400">{sp.profession} • {sp.email}</span>
                      </td>
                      <td className="px-6 py-4">
                        <p>{sp.phone}</p>
                        <span className="text-[10px] text-slate-400">{sp.city}</span>
                      </td>
                      <td className="px-6 py-4">
                        {connectedStud ? (
                          <p className="text-orange-600 font-bold flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5 text-orange-500" />
                            <span>Sponsoring: {connectedStud.fullName}</span>
                          </p>
                        ) : (
                          <span className="text-slate-400 italic font-normal">No student linked</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDeleteSponsor(sp.id)}
                          className="p-1.5 bg-white/20 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg border border-white/60 transition inline-flex items-center cursor-pointer shadow-xs"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Contact Form Submissions Logs */}
        <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-white/60 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-white/40 bg-white/30">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
              <MailOpen className="h-4.5 w-4.5 text-orange-600" />
              <span>Contact Message Inquiries</span>
            </h3>
          </div>
          {analytics?.contactsList?.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center italic bg-white/20">No inquiries received from contact forms.</p>
          ) : (
            <div className="divide-y divide-white/40">
              {analytics?.contactsList?.map((msg: any) => (
                <div key={msg.id} className="p-5 hover:bg-white/40 transition flex flex-col sm:flex-row justify-between text-xs gap-3">
                  <div className="space-y-1">
                    <p className="font-bold text-slate-800">{msg.name}</p>
                    <span className="text-[10px] text-slate-400">{msg.email}</span>
                    <p className="text-slate-600 mt-2 bg-white/40 p-3 rounded-xl border border-white/60 leading-relaxed max-w-4xl font-medium">
                      "{msg.message}"
                    </p>
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold tracking-wide mt-1 self-start shrink-0 font-mono">
                    Logged: {new Date(msg.createdDate).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
