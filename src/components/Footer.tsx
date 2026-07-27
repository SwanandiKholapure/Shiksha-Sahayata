import { Heart, Mail, Phone, MapPin, Globe, Facebook, Twitter, Instagram, Linkedin } from "lucide-react";

interface FooterProps {
  onViewChange: (view: string) => void;
}

export default function Footer({ onViewChange }: FooterProps) {
  return (
    <footer id="footer" className="bg-slate-950 text-slate-300 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Column 1: Organization Intro */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="bg-orange-500/10 p-2 rounded-xl border border-orange-500/20">
                <Heart className="h-6 w-6 text-orange-500 fill-orange-500" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Shiksha Sahayata
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              We connect financially underprivileged children across India with direct sponsors to secure school fees, uniform kits, and textbooks. 100% of your contributions go directly to the student's tuition.
            </p>
            <div className="flex space-x-3 pt-2">
              <a href="#" className="p-2 bg-slate-900 hover:bg-orange-500 rounded-lg text-slate-400 hover:text-white transition duration-200">
                <Facebook className="h-4.5 w-4.5" />
              </a>
              <a href="#" className="p-2 bg-slate-900 hover:bg-orange-500 rounded-lg text-slate-400 hover:text-white transition duration-200">
                <Twitter className="h-4.5 w-4.5" />
              </a>
              <a href="#" className="p-2 bg-slate-900 hover:bg-orange-500 rounded-lg text-slate-400 hover:text-white transition duration-200">
                <Instagram className="h-4.5 w-4.5" />
              </a>
              <a href="#" className="p-2 bg-slate-900 hover:bg-orange-500 rounded-lg text-slate-400 hover:text-white transition duration-200">
                <Linkedin className="h-4.5 w-4.5" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-slate-200 tracking-wider uppercase mb-6">
              Navigation
            </h3>
            <ul className="space-y-3.5 text-sm">
              <li>
                <button onClick={() => onViewChange("home")} className="hover:text-orange-400 transition text-left cursor-pointer">
                  Home Landing Page
                </button>
              </li>
              <li>
                <button onClick={() => onViewChange("about")} className="hover:text-orange-400 transition text-left cursor-pointer">
                  About Our Mission
                </button>
              </li>
              <li>
                <button onClick={() => onViewChange("sponsor-directory")} className="hover:text-orange-400 transition text-left cursor-pointer">
                  Sponsor Directory
                </button>
              </li>
              <li>
                <button onClick={() => onViewChange("contact")} className="hover:text-orange-400 transition text-left cursor-pointer">
                  Contact Support
                </button>
              </li>
              <li>
                <button onClick={() => onViewChange("java-code-center")} className="hover:text-orange-400 font-semibold transition text-left text-orange-500 flex items-center gap-1 cursor-pointer">
                  <span>Java Source Project</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Info */}
          <div>
            <h3 className="text-sm font-semibold text-slate-200 tracking-wider uppercase mb-6">
              Get in Touch
            </h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-orange-500 shrink-0 mt-0.5" />
                <span className="text-slate-400 leading-relaxed">
                  12/A, Mahatma Gandhi Marg, Sector 6, Dwarka, New Delhi - 110075, India
                </span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-orange-500" />
                <span className="text-slate-400">+91 11 4987 3200</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-orange-500" />
                <span className="text-slate-400">support@shikshasahayata.org</span>
              </li>
              <li className="flex items-center space-x-3">
                <Globe className="h-4 w-4 text-orange-500" />
                <span className="text-slate-400">www.shikshasahayata.org</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Quick Support Google Map Embed */}
          <div>
            <h3 className="text-sm font-semibold text-slate-200 tracking-wider uppercase mb-6">
              Our Headquarters
            </h3>
            <div className="w-full h-32 rounded-xl overflow-hidden border border-slate-900 shadow-inner group relative">
              <iframe
                src="https://www.google.com/maps/embed?pb=!11m18!1m12!1m3!1d3503.491223908866!2d77.06202487630248!3d28.585025975691062!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390d1b19af26e79b%3s0x390d1bc719af33ff%2sDwarka%20Sector%209%20Metro%20Station!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer"
              ></iframe>
            </div>
            <p className="text-[11px] text-slate-500 mt-2 text-right italic">
              New Delhi National Coordination Office
            </p>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-slate-900 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
          <p>© 2026 Shiksha Sahayata Foundation. All Rights Reserved. Fully Certified 80G Registered NGO.</p>
          <div className="flex space-x-4 mt-4 sm:mt-0">
            <a href="#" className="hover:text-slate-400 transition">Privacy Policy</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-400 transition">Terms of Use</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-400 transition">80G Tax Exemption</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
