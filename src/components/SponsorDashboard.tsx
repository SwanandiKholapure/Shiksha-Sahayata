import React, { useState, useEffect } from "react";
import { User, Search, Filter, RefreshCw, Heart, CheckCircle, Globe, CheckCircle2, Clock, Eye } from "lucide-react";
import { apiFetch } from "../lib/api";

interface SponsorDashboardProps {
  sponsorId: number;
  onLogout: () => void;
}

export default function SponsorDashboard({ sponsorId, onLogout }: SponsorDashboardProps) {
  const [sponsor, setSponsor] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Search, Filter & Pagination state
  const [searchQuery, setSearchQuery] = useState("");
  const [cityQuery, setCityQuery] = useState("");
  const [classFilter, setClassFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  // Profile Edit states
  const [editMode, setEditMode] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    profession: "",
    phone: "",
    city: "",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch sponsor profile details from admin dashboard list
      const { data: analytics } = await apiFetch<any>("/api/admin/analytics");
      
      const currentSponsor = analytics.sponsorsList.find((s: any) => s.id === sponsorId);
      if (currentSponsor) {
        setSponsor(currentSponsor);
        setProfileForm({
          fullName: currentSponsor.fullName,
          profession: currentSponsor.profession,
          phone: currentSponsor.phone,
          city: currentSponsor.city,
        });
      }

      setStudents(analytics.studentsList || []);

      const { data: requestsData } = await apiFetch<any[]>(`/api/sponsor/${sponsorId}/requests`);
      setRequests(requestsData);
    } catch (err) {
      console.error("Failed to load sponsor dashboard.", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [sponsorId]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const { response: res, data } = await apiFetch<{ message?: string; sponsor: unknown }>(`/api/sponsor/${sponsorId}/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });

      if (!res.ok) throw new Error(data.message || "Failed to update profile.");

      setSuccessMsg("Profile updated successfully!");
      setSponsor(data.sponsor);
      setEditMode(false);
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const handleSponsorStudent = async (studentId: number) => {
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const { response: res, data } = await apiFetch<{ message?: string }>(`/api/sponsor/${sponsorId}/sponsor-student`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId }),
      });

      if (!res.ok) throw new Error(data.message || "Failed to initiate sponsorship.");

      setSuccessMsg("Sponsorship request logged successfully! Awaiting Admin approval.");
      fetchData(); // reload lists
    } catch (err: any) {
      setErrorMsg(err.message);
      // scroll to top
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Filter students
  const filteredStudents = students.filter((s) => {
    const matchesName = s.fullName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCity = s.city.toLowerCase().includes(cityQuery.toLowerCase());
    const matchesClass = classFilter === "ALL" ? true : s.className === classFilter;
    const matchesStatus = statusFilter === "ALL" ? true : s.status === statusFilter;
    
    // In Sponsor Directory, we usually view children needing sponsor (status is 'Verified' or 'Pending')
    // Let's show all so the sponsor can see who's who, but only allow Sponsoring for 'Verified' children
    return matchesName && matchesCity && matchesClass && matchesStatus;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentStudents = filteredStudents.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNum: number) => {
    setCurrentPage(pageNum);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <RefreshCw className="h-8 w-8 text-orange-500 animate-spin" />
        <p className="text-sm font-semibold text-slate-500">Loading sponsor console...</p>
      </div>
    );
  }

  // Find sponsored child metadata if any
  const sponsoredChild = sponsor?.studentId ? students.find(s => s.id === sponsor.studentId) : null;

  return (
    <div className="bg-transparent min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/60 shadow-xs gap-4 animate-fade-in">
          <div>
            <span className="text-xs font-bold text-orange-600 uppercase tracking-widest bg-orange-50 px-2.5 py-1 rounded">
              {sponsorId !== 0 ? "Sponsor Dashboard" : "Student Directory"}
            </span>
            <h1 className="text-2xl font-black text-slate-900 mt-2">
              {sponsorId !== 0 ? `Welcome, ${sponsor?.fullName}` : "Browse Verified Profiles"}
            </h1>
            {sponsorId === 0 && (
              <p className="text-xs text-slate-500 mt-1">Review verified details of students looking for educational support</p>
            )}
          </div>
          {sponsorId !== 0 ? (
            <button
              onClick={onLogout}
              className="bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
            >
              Logout Session
            </button>
          ) : (
            <div className="text-xs font-bold bg-orange-50 text-orange-700 border border-orange-100 px-3.5 py-2 rounded-xl">
              Public Directory View
            </div>
          )}
        </div>

        {/* Messaging notifications */}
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

        {/* Top summary section: Sponsored children or pending requests */}
        {sponsorId !== 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Sponsoring Summary */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900/95 text-white border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-xl"></div>
              <h3 className="font-bold text-sm text-orange-400 uppercase tracking-wide">Sponsored Child Status</h3>
              {sponsoredChild ? (
                <div className="mt-4 space-y-2">
                  <p className="text-lg font-black">{sponsoredChild.fullName}</p>
                  <div className="text-xs text-slate-300 space-y-1">
                    <p>{sponsoredChild.schoolName}</p>
                    <p>{sponsoredChild.className} • {sponsoredChild.city}</p>
                  </div>
                  <span className="inline-flex items-center space-x-1 bg-orange-500/10 text-orange-300 border border-orange-500/20 px-2 py-0.5 rounded text-[10px] font-bold mt-2">
                    <CheckCircle className="h-3 w-3" />
                    <span>Active Funding</span>
                  </span>
                </div>
              ) : (
                <div className="mt-4">
                  <p className="text-sm font-bold text-slate-200">You are not sponsoring any student yet.</p>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Browse the verified directory below and adopt a child to finance their tuition fees.
                  </p>
                </div>
              )}
            </div>

            {/* Pending requests */}
            <div className="bg-white/60 backdrop-blur-md border border-white/60 rounded-2xl p-6 shadow-xs lg:col-span-2">
              <h3 className="font-bold text-slate-800 text-sm border-b border-gray-100 pb-3 flex items-center gap-2">
                <Clock className="h-4.5 w-4.5 text-orange-500" />
                <span>Your Sponsoring Request History</span>
              </h3>
              {requests.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-6 text-center">No submitted request logs found.</p>
              ) : (
              <div className="divide-y divide-gray-50 overflow-y-auto max-h-[140px] text-xs">
                {requests.map((r) => (
                  <div key={r.id} className="py-2.5 flex justify-between items-center">
                    <div>
                      <p className="font-bold text-slate-800">{r.studentName}</p>
                      <span className="text-[10px] text-slate-400">{r.studentClass} • {r.studentSchool}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-[10px] text-slate-400">{new Date(r.requestDate).toLocaleDateString()}</span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                        r.status === "Approved"
                          ? "bg-orange-50 border-orange-100 text-orange-700"
                          : r.status === "Rejected"
                          ? "bg-red-50 border-red-100 text-red-700"
                          : "bg-amber-50 border-amber-100 text-amber-700"
                      }`}>
                        {r.status === "Approved" ? "Approved" : r.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        )}

        {/* Profile + Directory Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Column Profile details (4 Cols) */}
          <div className="lg:col-span-4 bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/60 shadow-xs space-y-4">
            {sponsorId !== 0 ? (
              <>
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                    <User className="h-4 w-4 text-orange-500" />
                    <span>My Profile</span>
                  </h3>
                  <button
                    onClick={() => setEditMode(!editMode)}
                    className="text-orange-600 hover:text-orange-700 text-xs font-bold cursor-pointer"
                  >
                    {editMode ? "Cancel" : "Edit"}
                  </button>
                </div>

                {editMode ? (
                  <form onSubmit={handleProfileSubmit} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Full Name</label>
                      <input
                        type="text"
                        required
                        value={profileForm.fullName}
                        onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Profession</label>
                      <input
                        type="text"
                        required
                        value={profileForm.profession}
                        onChange={(e) => setProfileForm({ ...profileForm, profession: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Phone</label>
                      <input
                        type="text"
                        required
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">City</label>
                      <input
                        type="text"
                        required
                        value={profileForm.city}
                        onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs py-2.5 rounded-lg cursor-pointer transition shadow-sm"
                    >
                      Save Profile
                    </button>
                  </form>
                ) : (
                  <div className="space-y-3 text-xs text-slate-600">
                    <div className="flex justify-between border-b border-gray-50 pb-2">
                      <span>Full Name</span>
                      <span className="font-semibold text-slate-800">{sponsor?.fullName}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-50 pb-2">
                      <span>Profession</span>
                      <span className="font-semibold text-slate-800">{sponsor?.profession}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-50 pb-2">
                      <span>Email</span>
                      <span className="font-semibold text-slate-800">{sponsor?.email}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-50 pb-2">
                      <span>Phone</span>
                      <span className="font-semibold text-slate-800">{sponsor?.phone}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-50 pb-2">
                      <span>City</span>
                      <span className="font-semibold text-slate-800">{sponsor?.city}</span>
                    </div>
                    {sponsor?.createdDate && (
                      <div className="flex justify-between">
                        <span>Member Since</span>
                        <span className="font-semibold text-slate-800 font-mono text-[11px]">{new Date(sponsor.createdDate).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-4">
                <div className="border-b border-gray-100 pb-3">
                  <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                    <Heart className="h-4 w-4 text-orange-500" />
                    <span>Become a Sponsor</span>
                  </h3>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Join Shiksha Sahayata today and sponsor a student's education. Help underprivileged children complete their schooling and build a secure career.
                </p>
                <div className="bg-orange-50/50 rounded-xl p-3 border border-orange-100 space-y-2.5 text-[11px] text-slate-600">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-3.5 w-3.5 text-orange-500 shrink-0 mt-0.5" />
                    <span><strong>100% Transparency:</strong> Direct aid reaching students.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-3.5 w-3.5 text-orange-500 shrink-0 mt-0.5" />
                    <span><strong>Verified Profiles:</strong> Authentic backgrounds audited by NGOs.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-3.5 w-3.5 text-orange-500 shrink-0 mt-0.5" />
                    <span><strong>Impact Reports:</strong> Monitor academic progress and grades.</span>
                  </div>
                </div>
                <div className="text-center bg-orange-500 text-white rounded-xl py-2.5 text-xs font-bold shadow-xs">
                  Create Account to Begin
                </div>
              </div>
            )}
          </div>

          {/* Column Students Directory (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Search and Filters box */}
            <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/60 shadow-xs space-y-4">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Filter className="h-4.5 w-4.5 text-orange-500" />
                <span>Search & Filters</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {/* Name search */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Search Name</label>
                  <div className="relative">
                    <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="e.g. Aarav"
                      value={searchQuery}
                      onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                      className="w-full text-xs pl-9 pr-3 py-2.5 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                    />
                  </div>
                </div>

                {/* City Search */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Search City</label>
                  <div className="relative">
                    <Globe className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="e.g. Delhi"
                      value={cityQuery}
                      onChange={(e) => { setCityQuery(e.target.value); setCurrentPage(1); }}
                      className="w-full text-xs pl-9 pr-3 py-2.5 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition"
                    />
                  </div>
                </div>

                {/* Class filter */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Filter Class</label>
                  <select
                    value={classFilter}
                    onChange={(e) => { setClassFilter(e.target.value); setCurrentPage(1); }}
                    className="w-full text-xs px-3 py-2.5 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition cursor-pointer"
                  >
                    <option value="ALL">All Classes</option>
                    <option value="Class 3">Class 3</option>
                    <option value="Class 5">Class 5</option>
                    <option value="Class 6">Class 6</option>
                    <option value="Class 7">Class 7</option>
                    <option value="Class 8">Class 8</option>
                    <option value="Class 9">Class 9</option>
                  </select>
                </div>

                {/* Status filter */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Filter Status</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                    className="w-full text-xs px-3 py-2.5 bg-white/40 border border-white/60 rounded-lg outline-none focus:bg-white focus:border-orange-500 transition cursor-pointer"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="Pending">Pending Audit</option>
                    <option value="Verified">Verified (Awaiting Support)</option>
                    <option value="Sponsored">Sponsored (Fully Funded)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Students Directory List */}
            <div className="space-y-4">
              <div className="flex justify-between items-center px-2">
                <span className="text-xs font-bold text-slate-500">{filteredStudents.length} Students Matching</span>
                <span className="text-xs text-slate-400 italic">Page {currentPage} of {Math.max(1, totalPages)}</span>
              </div>

              {currentStudents.length === 0 ? (
                <div className="bg-white/60 backdrop-blur-md border border-white/60 rounded-2xl p-12 text-center text-slate-400 text-xs italic">
                  No registered children match the applied parameters. Try relaxing your search.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {currentStudents.map((s) => {
                    const isSponsorPending = requests.some(r => r.studentId === s.id && r.status === "Pending");
                    const isSponsorApproved = s.status === "Sponsored";

                    return (
                      <div key={s.id} className="bg-white/60 backdrop-blur-md border border-white/60 rounded-2xl p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-black text-slate-800 text-sm leading-tight">{s.fullName}</h4>
                              <p className="text-[10px] font-bold text-slate-400 mt-0.5">{s.className} • {s.age} yrs</p>
                            </div>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                              s.status === "Sponsored"
                                ? "bg-orange-50 text-orange-700 border border-orange-100"
                                : s.status === "Verified"
                                ? "bg-blue-50 text-blue-700 border border-blue-100"
                                : "bg-amber-50 text-amber-700 border border-amber-100"
                            }`}>
                              {s.status === "Verified" ? "Verified" : s.status}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-500 space-y-1 bg-white/40 p-2.5 rounded-lg border border-white/60">
                            <p className="truncate"><strong className="text-slate-600">School:</strong> {s.schoolName}</p>
                            <p className="truncate"><strong className="text-slate-600">Location:</strong> {s.city}</p>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-white/40 mt-4">
                          {isSponsorApproved ? (
                            <div className="w-full text-center bg-orange-50 text-orange-800 text-[11px] font-bold py-2 rounded-xl border border-orange-100">
                              Fully Sponsored
                            </div>
                          ) : isSponsorPending ? (
                            <div className="w-full text-center bg-amber-50 text-amber-800 text-[11px] font-bold py-2 rounded-xl border border-amber-100">
                              Awaiting Approval
                            </div>
                          ) : (
                            <button
                              onClick={() => handleSponsorStudent(s.id)}
                              disabled={s.status !== "Verified" || !!sponsor?.studentId}
                              className="w-full flex items-center justify-center space-x-1 bg-orange-500 hover:bg-orange-600 disabled:bg-slate-200/50 disabled:text-slate-400 text-white font-bold text-xs py-2 rounded-xl cursor-pointer transition shadow-xs"
                            >
                              <Heart className="h-3.5 w-3.5" />
                              <span>Sponsor Student</span>
                            </button>
                          )}
                          {!!sponsor?.studentId && !isSponsorApproved && !isSponsorPending && (
                            <p className="text-[9px] text-slate-400 text-center mt-1">Currently sponsoring another child</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center space-x-2 pt-4">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-1 bg-white/60 backdrop-blur-md border border-white/60 rounded-lg text-xs font-bold disabled:opacity-50 cursor-pointer hover:bg-white"
                  >
                    Prev
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => handlePageChange(p)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                        currentPage === p
                          ? "bg-orange-500 text-white"
                          : "bg-white/60 backdrop-blur-md border border-white/60 text-slate-600 hover:bg-white"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 bg-white/60 backdrop-blur-md border border-white/60 rounded-lg text-xs font-bold disabled:opacity-50 cursor-pointer hover:bg-white"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
