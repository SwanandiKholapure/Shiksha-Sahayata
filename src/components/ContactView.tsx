import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle, MessageSquare } from "lucide-react";
import { apiFetch } from "../lib/api";

export default function ContactView() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      setErrorMessage("Please fill in all contact form fields.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const { response, data } = await apiFetch<{ message: string }>("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(data.message || "Failed to send message.");
      }

      setSuccessMessage(data.message);
      setFormData({ name: "", email: "", message: "" });
    } catch (err: any) {
      setErrorMessage(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-transparent min-h-screen py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Banner */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-orange-600 font-bold text-xs uppercase tracking-widest bg-orange-50 px-3 py-1 rounded-full border border-orange-100/50">
            Get in Touch
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">
            Contact Our Support Team
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm">
            Have questions about student audits, 80G tax claims, or institutional grants? Send us a direct query.
          </p>
        </div>

        {/* Contact Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          
          {/* Column 1: Info Cards */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/60 shadow-xs space-y-5">
              <h3 className="font-bold text-slate-800 text-lg">National Headquarters</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Our main field operations and auditing office coordinates with schools across five Indian states.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start space-x-3.5">
                  <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl border border-orange-100/50 shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Address</h4>
                    <p className="text-xs text-slate-500 leading-relaxed mt-0.5">
                      12/A, Mahatma Gandhi Marg, Sector 6, Dwarka, New Delhi - 110075, India
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl border border-orange-100/50 shrink-0">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Phone Lines</h4>
                    <p className="text-xs text-slate-500 leading-relaxed mt-0.5">+91 11 4987 3200 (Mon - Sat, 9 AM - 6 PM)</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl border border-orange-100/50 shrink-0">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Support Email</h4>
                    <p className="text-xs text-slate-500 leading-relaxed mt-0.5">support@shikshasahayata.org</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Note Card */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900/95 text-white border border-slate-800 shadow-xl rounded-2xl p-6 space-y-3">
              <h4 className="font-bold text-orange-400 text-sm">Need Field Audit Support?</h4>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                If you are a school headmaster or village administrator wanting to register underprivileged students, please mention your local school code for faster field validation.
              </p>
            </div>
          </div>

          {/* Column 2: Form */}
          <div className="lg:col-span-7 bg-white/60 backdrop-blur-md rounded-2xl p-8 border border-white/60 shadow-xs">
            <h3 className="font-bold text-slate-800 text-lg mb-6 flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-orange-500" />
              <span>Submit a Message</span>
            </h3>

            {successMessage && (
              <div className="mb-6 p-4 bg-orange-50 border border-orange-200 text-orange-800 rounded-xl flex items-center space-x-3 animate-fade-in">
                <CheckCircle className="h-5 w-5 text-orange-600 shrink-0" />
                <span className="text-xs font-semibold">{successMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl flex items-center space-x-3">
                <span className="text-xs font-semibold">{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className="w-full text-xs px-3.5 py-2.5 bg-white/40 border border-white/60 rounded-xl focus:bg-white focus:border-orange-500 outline-none transition"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className="w-full text-xs px-3.5 py-2.5 bg-white/40 border border-white/60 rounded-xl focus:bg-white focus:border-orange-500 outline-none transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Message *</label>
                <textarea
                  name="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Type your message or inquiry here..."
                  className="w-full text-xs px-3.5 py-2.5 bg-white/40 border border-white/60 rounded-xl focus:bg-white focus:border-orange-500 outline-none transition resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white py-3.5 rounded-xl text-xs font-bold tracking-wider uppercase transition duration-150 disabled:opacity-50 cursor-pointer shadow-md shadow-orange-500/10"
              >
                {loading ? (
                  <span>Submitting Message...</span>
                ) : (
                  <>
                    <span>Submit Query</span>
                    <Send className="h-4.5 w-4.5" />
                  </>
                )}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
