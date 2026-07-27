import { Heart, User, LogOut, Menu, X, CheckCircle, ShieldAlert } from "lucide-react";
import { useEffect, useState } from "react";

interface NavbarProps {
  currentView: string;
  onViewChange: (view: string) => void;
  currentUser: any;
  currentRole: string | null;
  onLogout: () => void;
  onOpenAuthModal: (role: "STUDENT" | "SPONSOR" | "ADMIN", isRegister: boolean) => void;
}

export default function Navbar({
  currentView,
  onViewChange,
  currentUser,
  currentRole,
  onLogout,
  onOpenAuthModal,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [getStartedOpen, setGetStartedOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const navItems = [
    { id: "home", label: "Home" },
    { id: "admin-login", label: "Admin Login", isAdmin: true },
    { id: "about", label: "About Us" },
    { id: "sponsor-directory", label: "Find a Student" },
    { id: "contact", label: "Contact Us" },
  ];

  const handleNavClick = (viewId: string) => {
    if (viewId === "admin-login") {
      onOpenAuthModal("ADMIN", false);
      setMobileMenuOpen(false);
      return;
    }

    onViewChange(viewId);
    setMobileMenuOpen(false);
  };

  const handleAuthAction = (role: "STUDENT" | "SPONSOR" | "ADMIN", isRegister: boolean) => {
    onOpenAuthModal(role, isRegister);
    setGetStartedOpen(false);
  };

  return (
    <nav id="navbar" className="sticky top-0 z-50 backdrop-blur-md bg-white/40 border-b border-white/40 shadow-xs transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          {/* Logo Section */}
          <div className="flex items-center cursor-pointer" onClick={() => handleNavClick("home")}>
            <div className="flex items-center space-x-3 bg-white/60 p-1.5 rounded-xl border border-white/80 shadow-xs">
              <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-200">
                <Heart className="h-5 w-5 text-white fill-white animate-pulse" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-slate-900">
                  Shiksha <span className="text-orange-500">Sahayata</span>
                </span>
                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none">
                  NGO Support System
                </p>
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  item.isAdmin
                    ? "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                    : currentView === item.id
                    ? "bg-orange-500 text-white shadow-md shadow-orange-500/10"
                    : "text-slate-600 hover:bg-white/50 hover:text-orange-600"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Right Actions / Auth Panel */}
          <div className="hidden md:flex items-center space-x-3">
            {currentUser && currentRole ? (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => handleNavClick(`${currentRole.toLowerCase()}-dashboard`)}
                  className="flex items-center space-x-2 bg-white/60 border border-white/80 text-orange-700 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white transition shadow-xs"
                >
                  <User className="h-4 w-4 text-orange-500" />
                  <span>Dashboard ({currentRole})</span>
                </button>
                <button
                  onClick={onLogout}
                  className="flex items-center space-x-1.5 bg-white/30 text-slate-700 hover:bg-red-50 hover:text-red-700 px-3 py-2 rounded-xl text-sm font-semibold border border-white/40 transition"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setGetStartedOpen((prev) => !prev)}
                    className="bg-orange-500 text-white hover:bg-orange-600 px-5 py-2.5 rounded-xl text-sm font-bold tracking-wide transition duration-150 shadow-md shadow-orange-500/15 cursor-pointer"
                  >
                    Get Started
                  </button>
                  {getStartedOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-white/80 py-2 z-50">
                      <button
                        onClick={() => handleAuthAction("STUDENT", true)}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-orange-50 text-slate-700 hover:text-orange-800 font-semibold transition cursor-pointer"
                      >
                        Register as Student
                      </button>
                      <button
                        onClick={() => handleAuthAction("SPONSOR", true)}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-orange-50 text-slate-700 hover:text-orange-800 font-semibold border-b border-slate-100/40 transition cursor-pointer"
                      >
                        Become a Sponsor
                      </button>
                      <button
                        onClick={() => handleAuthAction("STUDENT", false)}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-slate-100/50 text-slate-700 font-semibold transition cursor-pointer"
                      >
                        Student Login
                      </button>
                      <button
                        onClick={() => handleAuthAction("SPONSOR", false)}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-slate-100/50 text-slate-700 font-semibold border-b border-slate-100/40 transition cursor-pointer"
                      >
                        Sponsor Login
                      </button>
                      <button
                        onClick={() => handleAuthAction("ADMIN", false)}
                        className="w-full text-left px-4 py-2.5 text-xs hover:bg-red-50 text-red-700 font-bold flex items-center space-x-1 transition cursor-pointer"
                      >
                        <ShieldAlert className="h-3 w-3" />
                        <span>Admin Portal Login</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center">
            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:bg-white/50 hover:text-orange-600 transition"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ease-out ${mobileMenuOpen ? "max-h-[700px] opacity-100 visible" : "max-h-0 opacity-0 invisible"}`}
      >
        <div className="bg-white/90 backdrop-blur-md border-b border-white/40 shadow-lg px-4 pt-2 pb-6 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full text-left px-4 py-3 rounded-xl text-base font-bold tracking-wide transition-all ${
                item.isAdmin
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : currentView === item.id
                  ? "bg-orange-500 text-white shadow-md"
                  : "text-slate-700 hover:bg-white/50 hover:text-orange-600"
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="pt-4 border-t border-slate-100/60 space-y-2">
            {currentUser && currentRole ? (
              <>
                <button
                  onClick={() => handleNavClick(`${currentRole.toLowerCase()}-dashboard`)}
                  className="w-full flex items-center justify-center space-x-2 bg-white/60 border border-white/80 text-orange-800 px-4 py-3 rounded-xl text-sm font-bold"
                >
                  <User className="h-4 w-4 text-orange-500" />
                  <span>{currentRole} Dashboard</span>
                </button>
                <button
                  onClick={onLogout}
                  className="w-full flex items-center justify-center space-x-2 bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm font-bold border border-red-100"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    onOpenAuthModal("STUDENT", false);
                    setMobileMenuOpen(false);
                  }}
                  className="bg-white/40 hover:bg-white/60 text-slate-700 px-4 py-3 rounded-xl text-sm font-bold border border-white/60 text-center"
                >
                  Student Login
                </button>
                <button
                  onClick={() => {
                    onOpenAuthModal("SPONSOR", false);
                    setMobileMenuOpen(false);
                  }}
                  className="bg-white/40 hover:bg-white/60 text-slate-700 px-4 py-3 rounded-xl text-sm font-bold border border-white/60 text-center"
                >
                  Sponsor Login
                </button>
                <button
                  onClick={() => {
                    onOpenAuthModal("STUDENT", true);
                    setMobileMenuOpen(false);
                  }}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-3 rounded-xl text-sm font-bold text-center col-span-2 shadow-md shadow-orange-500/10"
                >
                  Register student
                </button>
                <button
                  onClick={() => {
                    onOpenAuthModal("SPONSOR", true);
                    setMobileMenuOpen(false);
                  }}
                  className="bg-white/60 hover:bg-white text-orange-800 px-4 py-3 rounded-xl text-sm font-bold text-center col-span-2 border border-white/80 shadow-xs"
                >
                  Become a Sponsor
                </button>
                <button
                  onClick={() => {
                    onOpenAuthModal("ADMIN", false);
                    setMobileMenuOpen(false);
                  }}
                  className="bg-red-50 hover:bg-red-100 text-red-800 px-4 py-2.5 rounded-xl text-xs font-bold text-center col-span-2 border border-red-200 flex items-center justify-center space-x-1"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>Admin Portal Login</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
