import { Heart, Target, Sparkles, CheckSquare, GraduationCap, CheckCircle } from "lucide-react";

export default function AboutView() {
  const objectives = [
    "Identify brilliant children whose education is halted due to severe family cash constraints.",
    "Independently audit and certify every child's academic details, school fees parameters, and household income.",
    "Form a highly engaging, transparent channel linking each child with an individual, dedicated sponsor.",
    "Directly transfer school fees from sponsor-cleared funds directly to verified school bank records with 100% transparency.",
    "Support secondary and higher vocational education, unlocking long-term self-reliance."
  ];

  const workflowSteps = [
    {
      title: "Student Registration",
      desc: "Financially weak students submit their family income parameters, school information, class, and a breakdown of their yearly fee structure.",
      color: "bg-orange-500 text-white border-orange-500",
    },
    {
      title: "Admin Verification",
      desc: "Shiksha Sahayata's local field agents physically visit the student's residence and school to audit and verify details, upgrading their status to 'Verified'.",
      color: "bg-amber-500 text-white border-amber-500",
    },
    {
      title: "Sponsor Registration",
      desc: "Kind individual sponsors register, providing their professional parameters, and select a verified child to support from our open, search-indexed directory.",
      color: "bg-blue-500 text-white border-blue-500",
    },
    {
      title: "Sponsor Selects Student",
      desc: "By clicking the 'Sponsor' button on the child's card, a formal, transparent 'SponsorshipRequest' entry is logged in our databases.",
      color: "bg-purple-500 text-white border-purple-500",
    },
    {
      title: "Admin Approval",
      desc: "Our NGO administrative core reviews the request, verifies the fund allocation channel, and issues formal approval.",
      color: "bg-emerald-500 text-white border-emerald-500",
    },
    {
      title: "Education Sponsorship",
      desc: "The sponsorship activates! The child's status changes to 'Sponsored', and progress reports are regularly shared on the sponsor's dashboard.",
      color: "bg-rose-500 text-white border-rose-500",
    }
  ];

  return (
    <div className="bg-transparent min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Banner */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-orange-600 font-bold text-xs uppercase tracking-widest bg-orange-50 px-3 py-1 rounded-full border border-orange-100/50">
            About Our Organization
          </span>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl">
            Empowering the Future, <br />
            <span className="bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
              One Child at a Time
            </span>
          </h1>
          <p className="text-slate-500 text-base">
            Shiksha Sahayata (Child Education Support System) is a registered non-profit network dedicated to solving secondary school dropout rates caused by extreme micro-poverty.
          </p>
        </div>

        {/* Mission and Vision Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
          <div className="bg-white/60 backdrop-blur-md rounded-3xl p-8 border border-white/60 shadow-xs space-y-4 hover:shadow-md transition">
            <div className="h-12 w-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600 border border-orange-100/50">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Our Mission</h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              To prevent any underprivileged student in India from being forced to drop out of secondary school due to an inability to pay minor yearly fees. We aim to construct an open, automated, high-trust peer-to-peer sponsorship directory that guarantees 100% financial and academic transparency.
            </p>
          </div>

          <div className="bg-white/60 backdrop-blur-md rounded-3xl p-8 border border-white/60 shadow-xs space-y-4 hover:shadow-md transition">
            <div className="h-12 w-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 border border-amber-100/50">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Our Vision</h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              An India where quality primary and secondary education is fully accessible to every child, regardless of their family’s financial or societal baseline. We envision a society driven by proactive individual philanthropy, ensuring stable educational pathways for all.
            </p>
          </div>
        </div>

        {/* Objectives Section */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900/95 rounded-[36px] p-8 md:p-12 text-white grid grid-cols-1 lg:grid-cols-12 gap-10 items-center border border-slate-800 shadow-2xl backdrop-blur-md">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-orange-400 font-bold text-xs uppercase tracking-widest">
              Tactical Initiatives
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight">
              Our Specific NGO Objectives
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              By deploying state-of-the-art administrative tools, we audit each request carefully to make sure funds deliver measurable, life-changing educational impact.
            </p>
          </div>
          <div className="lg:col-span-7 bg-slate-950/45 border border-white/10 rounded-2xl p-6 md:p-8 space-y-4">
            {objectives.map((obj, idx) => (
              <div key={idx} className="flex items-start space-x-3.5">
                <div className="bg-orange-500/10 p-1.5 rounded-lg text-orange-400 border border-orange-500/20 shrink-0">
                  <CheckSquare className="h-4.5 w-4.5" />
                </div>
                <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">{obj}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Workflow Diagram */}
        <div className="space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              The Sponsorship Pipeline Workflow
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              A transparent, audited progression ensuring secure support routing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workflowSteps.map((ws, idx) => (
              <div key={idx} className="bg-white/60 backdrop-blur-md border border-white/60 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:shadow-md transition">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <span className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs ${ws.color}`}>
                      {idx + 1}
                    </span>
                    <h3 className="text-sm font-bold text-slate-800 tracking-tight">{ws.title}</h3>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{ws.desc}</p>
                </div>
                <div className="pt-4 flex items-center text-xs font-semibold text-orange-600 gap-1 mt-2">
                  <CheckCircle className="h-3.5 w-3.5" />
                  <span>Verified stage</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
