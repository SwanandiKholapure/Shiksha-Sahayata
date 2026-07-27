import { ArrowRight, Award, BookOpen, GraduationCap, Heart, CheckCircle2, Users, Calendar, ArrowUpRight } from "lucide-react";

interface HomeViewProps {
  onViewChange: (view: string) => void;
  onOpenAuthModal: (role: "STUDENT" | "SPONSOR" | "ADMIN", isRegister: boolean) => void;
}

export default function HomeView({ onViewChange, onOpenAuthModal }: HomeViewProps) {
  const statistics = [
    { value: "450+", label: "Sponsored Students", icon: GraduationCap, color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
    { value: "₹24 Lakhs+", label: "Education Funds Disbursed", icon: Award, color: "text-amber-600 bg-amber-50 border-amber-100" },
    { value: "100%", label: "Direct Tuition Transparency", icon: CheckCircle2, color: "text-teal-600 bg-teal-50 border-teal-100" },
    { value: "320+", label: "Active Individual Sponsors", icon: Users, color: "text-indigo-600 bg-indigo-50 border-indigo-100" },
  ];

  const valueProps = [
    {
      title: "Direct Bank Transfer Verification",
      description: "Our admin portal ensures school fees are deposited directly to verified school accounts. Zero middleman overhead, zero leaks.",
      image: "https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?auto=format&fit=crop&q=80&w=400",
    },
    {
      title: "Active Academic Monitoring",
      description: "Students upload report cards bi-annually, which are updated directly onto the Sponsor's live interactive dashboard.",
      image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=400",
    },
    {
      title: "Tax Exemption Support",
      description: "Every Indian resident sponsoring a child gets standard Section 80G tax exemption receipts issued automatically.",
      image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=400",
    },
  ];

  const successStories = [
    {
      name: "Ramesh Kurmi",
      story: "Sponsored from 7th to 12th standard. Now pursuing Computer Science Engineering at VIT Vellore.",
      location: "Bhopal, MP",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120&h=120",
    },
    {
      name: "Savitri Phule",
      story: "Daughter of a daily wage laborer. Supported through school, now certified as a Nurse at AIIMS Delhi.",
      location: "Pune, Maharashtra",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120&h=120",
    }
  ];

  const galleryImages = [
    { url: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=400", title: "Free Textbook Handover" },
    { url: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=400", title: "Smart Classroom Setups" },
    { url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=400", title: "Digital Literacy Training" },
    { url: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&q=80&w=400", title: "Primary School Science Lab" },
  ];

  return (
    <div className="bg-transparent min-h-screen">
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden py-24 md:py-32 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900/95 text-white rounded-[36px] mx-4 sm:mx-6 lg:mx-8 my-6 border border-slate-800 shadow-2xl backdrop-blur-md">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(249,115,22,0.12),transparent_50%)]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Text */}
            <div className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center space-x-2 bg-orange-500/15 text-orange-400 border border-orange-500/20 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                <span className="flex h-2 w-2 rounded-full bg-orange-400 animate-pulse"></span>
                <span>Active NGO Aid Network</span>
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6.5xl font-extrabold tracking-tight leading-tight">
                Every Child Deserves <br />
                <span className="bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">
                  Quality Education
                </span>
              </h1>
              <p className="text-lg text-slate-300 max-w-2xl leading-relaxed">
                Connect directly with bright, motivated children from families of low income. Adopt a child's school fees, textbooks, and health checkups with 100% verified transparency.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  onClick={() => onOpenAuthModal("SPONSOR", true)}
                  className="group flex items-center justify-center space-x-2 bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-2xl font-bold tracking-wide transition duration-150 shadow-lg shadow-orange-500/20 cursor-pointer"
                >
                  <span>Become a Sponsor</span>
                  <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => onOpenAuthModal("STUDENT", true)}
                  className="flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/15 text-orange-300 hover:text-white px-8 py-4 rounded-2xl font-bold tracking-wide border border-orange-500/30 transition cursor-pointer"
                >
                  <span>Register as Student</span>
                </button>
              </div>
            </div>

            {/* Hero Feature Glassmorphism Card */}
            <div className="lg:col-span-5">
              <div className="backdrop-blur-xl bg-slate-950/45 border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl"></div>
                <div className="flex items-center justify-between border-b border-white/10 pb-6 mb-6">
                  <span className="text-white font-bold tracking-wide">Instant Sponsoring</span>
                  <span className="text-orange-400 font-bold text-xs uppercase tracking-widest bg-orange-500/10 px-2.5 py-1 rounded">
                    Direct Impact
                  </span>
                </div>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3.5">
                    <div className="p-2 bg-white/5 rounded-lg border border-white/10 text-orange-400 shrink-0">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">Full Kit Sponsorship</h4>
                      <p className="text-xs text-slate-300">Covers school fees, notebook bundles, school bag, and complete uniform kit for 1 academic year.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3.5">
                    <div className="p-2 bg-white/5 rounded-lg border border-white/10 text-orange-400 shrink-0">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">Progress Tracking</h4>
                      <p className="text-xs text-slate-300">Receive direct, digital progress cards, written letters, and grade updates twice a year via dashboard.</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3.5">
                    <div className="p-2 bg-white/5 rounded-lg border border-white/10 text-orange-400 shrink-0">
                      <Heart className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-white">80G Section Tax Savings</h4>
                      <p className="text-xs text-slate-300">All contributions are fully tax-exemptable under 80G Indian NGO guidelines.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-12 -mt-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statistics.map((stat, idx) => {
            const IconComp = stat.icon;
            // Map emerald-600 to orange-600, bg-emerald-50 to bg-orange-50, etc.
            const customColor = stat.color
              .replace(/emerald/g, "orange")
              .replace(/teal/g, "amber")
              .replace(/indigo/g, "blue");
            return (
              <div key={idx} className="bg-white/60 backdrop-blur-md rounded-2xl p-6 border border-white/60 shadow-sm flex items-center space-x-4 hover:-translate-y-1 transition duration-250">
                <div className={`p-3.5 rounded-xl border ${customColor}`}>
                  <IconComp className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">{stat.value}</h3>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works Diagram Flow */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-orange-600 font-bold text-xs uppercase tracking-widest bg-orange-50 px-3 py-1.5 rounded-full border border-orange-100/50">
            Operational Lifecycle
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            How Shiksha Sahayata Works
          </h2>
          <p className="text-sm sm:text-base text-slate-500">
            A secure, automated 6-step loop bridging bright child futures with kind sponsors under complete regulatory oversight.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6 relative">
          {[
            { step: "01", title: "Student Register", desc: "Child registers detailing school parameters." },
            { step: "02", title: "Admin Audit", desc: "Our field agents physically verify the student's status." },
            { step: "03", title: "Sponsor Register", desc: "Philanthropists set up a direct profile." },
            { step: "04", title: "Sponsor Selects", desc: "Sponsors search and request to link with a child." },
            { step: "05", title: "Admin Approval", desc: "Final match is cleared and linked to school accounts." },
            { step: "06", title: "Active Support", desc: "Yearly tuition is disbursed; progress reports uploaded." },
          ].map((item, idx) => (
            <div key={idx} className="bg-white/60 backdrop-blur-md border border-white/60 rounded-2xl p-5 shadow-xs relative flex flex-col justify-between hover:shadow-md transition duration-200">
              <span className="text-3xl font-black text-orange-200 block">{item.step}</span>
              <div className="mt-4">
                <h4 className="font-bold text-slate-800 text-sm">{item.title}</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
              </div>
              {idx < 5 && (
                <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 bg-orange-50 border border-orange-100 p-1 rounded-full text-orange-500">
                  <ArrowRight className="h-3 w-3" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us Features */}
      <section className="py-20 bg-orange-50/20 backdrop-blur-xs border-y border-orange-100/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-4 space-y-4">
              <span className="text-orange-600 font-bold text-xs uppercase tracking-widest">
                Our Core Pillars
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                Why Individual Sponsorship Matters
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed">
                Traditional NGOs mix funds into pools where administrative costs take a huge share. Shiksha Sahayata assigns a unique student to a unique sponsor, forging a lifelong bond of educational development.
              </p>
              <button
                onClick={() => onViewChange("about")}
                className="inline-flex items-center text-sm font-semibold text-orange-600 hover:text-orange-700 space-x-1.5 transition mt-2 cursor-pointer"
              >
                <span>Read more about our Vision</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {valueProps.map((prop, idx) => (
                <div key={idx} className="bg-white/60 backdrop-blur-md rounded-2xl overflow-hidden border border-white/60 shadow-xs hover:-translate-y-1 transition duration-200">
                  <img src={prop.image} alt={prop.title} className="w-full h-40 object-cover" />
                  <div className="p-5 space-y-2">
                    <h4 className="font-bold text-slate-800 text-sm leading-tight">{prop.title}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">{prop.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Success Stories & Gallery */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Success Stories */}
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Our Inspiring Alumni</h3>
              <p className="text-xs text-slate-500 font-medium">Real outcomes of direct micro-philanthropy.</p>
            </div>
            <div className="space-y-4">
              {successStories.map((story, idx) => (
                <div key={idx} className="bg-white/60 backdrop-blur-md rounded-2xl p-5 border border-white/60 shadow-xs flex space-x-4 items-center hover:shadow-md transition">
                  <img src={story.avatar} alt={story.name} className="w-16 h-16 rounded-full object-cover shrink-0 ring-2 ring-orange-100" />
                  <div className="space-y-1 flex-1">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-slate-800 text-sm">{story.name}</h4>
                      <span className="text-[10px] bg-orange-50 border border-orange-100/50 text-orange-700 font-semibold px-2 py-0.5 rounded-full">
                        {story.location}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 italic">"{story.story}"</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Testimonials */}
          <div className="space-y-6">
            <div className="space-y-2">
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">What Our Sponsors Say</h3>
              <p className="text-xs text-slate-500 font-medium">Honest feedback from people like you.</p>
            </div>
            <div className="bg-white/60 backdrop-blur-md rounded-3xl p-8 border border-white/60 shadow-xs relative">
              <span className="text-5xl text-orange-200 absolute top-4 left-4 font-serif leading-none">“</span>
              <p className="text-sm text-slate-600 leading-relaxed relative z-10 pt-4">
                Sponsoring Savitri's eighth-grade schooling was one of the most fulfilling actions of my career. The platform sends me high-contrast grade updates directly, making sure I know where every single rupee was spent. Excellent digital NGO structure!
              </p>
              <div className="flex items-center space-x-3 mt-6">
                <div className="h-10 w-10 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  SS
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Swarup Sampat</h4>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Global Director of Engineering • Sponsor Since 2024</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Gallery */}
        <div className="space-y-8">
          <div className="flex justify-between items-end border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">NGO Active Field Work</h3>
              <p className="text-xs text-slate-500 font-medium">Direct snaps from recent events and drives.</p>
            </div>
            <button
              onClick={() => onViewChange("about")}
              className="text-xs font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
            >
              <span>View operational workflow</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {galleryImages.map((img, idx) => (
              <div key={idx} className="group overflow-hidden rounded-2xl border border-white/60 shadow-xs relative">
                <img src={img.url} alt={img.title} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <p className="text-white text-xs font-bold">{img.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action panel */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900/95 text-white py-16 rounded-[36px] mx-4 sm:mx-6 lg:mx-8 mb-16 border border-slate-800 shadow-2xl relative overflow-hidden backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Ready to change a child's destiny?
          </h2>
          <p className="text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            The gift of education is permanent. Sponsor a verified student today, or register a child in your neighborhood who is in need of secondary education support.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
            <button
              onClick={() => onOpenAuthModal("SPONSOR", true)}
              className="bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-500/15 px-8 py-3 rounded-xl font-bold tracking-wide transition cursor-pointer"
            >
              Become Sponsor
            </button>
            <button
              onClick={() => onViewChange("sponsor-directory")}
              className="bg-white/10 hover:bg-white/15 text-orange-200 border border-orange-500/30 px-8 py-3 rounded-xl font-bold tracking-wide transition cursor-pointer"
            >
              Search Students
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
