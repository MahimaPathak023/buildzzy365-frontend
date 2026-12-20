import React from "react";
import { Link } from "react-router";
import { ArrowRight, FileText, ChevronRight } from "lucide-react";

interface HeroSectionProps {
  onOpenBoqModal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenBoqModal }) => {
  return (
    <section className="w-full">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        
        {/* Main Hero Banner (2/3 width) */}
        <div className="lg:col-span-2 rounded-3xl bg-gradient-to-r from-[#086B3A] via-[#06562f] to-[#043d21] text-white p-8 md:p-10 flex flex-col justify-between shadow-xl relative overflow-hidden">
          <div className="max-w-md z-10 space-y-3.5">
            <span className="inline-block bg-[#D1F0DF]/20 text-[#D1F0DF] border border-[#D1F0DF]/30 text-[11px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
              Direct Supplier Pricing
            </span>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-black leading-tight tracking-tight">
              Everything You Need for Your Next Build
            </h1>
            <p className="text-emerald-100 text-xs md:text-sm leading-relaxed font-normal">
              Quality construction materials from trusted local suppliers. Competitive prices. Fast delivery. All in one place.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-3">
              <Link
                to="/products"
                className="bg-[#F97316] hover:bg-[#ea580c] text-white px-6 py-3 rounded-xl font-bold text-xs shadow-md transition-all flex items-center space-x-2 group"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button
                type="button"
                onClick={onOpenBoqModal}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/30 px-5 py-3 rounded-xl font-semibold text-xs backdrop-blur-xs transition-all flex items-center gap-1.5"
              >
                <FileText className="w-4 h-4 text-[#D1F0DF]" />
                <span>Instant BOQ Quote</span>
              </button>
            </div>
          </div>

          {/* Architectural Concrete Framework Background Graphic */}
          <div className="absolute right-0 bottom-0 top-0 w-2/5 opacity-35 lg:opacity-70 pointer-events-none flex items-center justify-end pr-6">
            <svg
              className="w-72 h-72 text-emerald-300"
              viewBox="0 0 300 300"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="30" y="40" width="240" height="230" rx="8" stroke="currentColor" strokeDasharray="6,4" />
              <line x1="30" y1="120" x2="270" y2="120" />
              <line x1="30" y1="200" x2="270" y2="200" />
              <line x1="110" y1="40" x2="110" y2="270" />
              <line x1="190" y1="40" x2="190" y2="270" />
              <path d="M 60 40 L 150 10 L 240 40" stroke="#F97316" strokeWidth="3" />
              <circle cx="150" cy="10" r="5" fill="#F97316" />
            </svg>
          </div>
        </div>

        {/* Side Stack (1/3 width, 2 Cards) */}
        <div className="flex flex-col gap-4 justify-between">
          
          {/* Side Card 1: Bulk Deals */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50/70 border border-amber-200 rounded-3xl p-5 md:p-6 flex items-center justify-between shadow-xs hover:shadow-md transition-shadow">
            <div className="space-y-1.5 max-w-[65%]">
              <span className="text-[9px] uppercase tracking-wider font-extrabold text-amber-800 bg-amber-200/60 px-2 py-0.5 rounded">
                Wholesale
              </span>
              <h3 className="text-base font-bold text-[#1F2937] leading-snug">
                Build More Save More
              </h3>
              <p className="text-xs text-[#6B7280]">
                Get best deals on bulk orders for builders & contractors.
              </p>
              <Link
                to="/products?category=cement-concrete"
                className="inline-flex items-center space-x-1 text-xs font-bold text-[#086B3A] hover:underline pt-1 group"
              >
                <span>View Offers</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
            <div className="w-20 h-20 rounded-2xl bg-amber-100 border-2 border-amber-300 flex flex-col items-center justify-center text-amber-900 font-black text-[10px] text-center shadow-xs">
              <span>CEMENT</span>
              <span className="text-[#F97316]">50kg</span>
              <span>STACKS</span>
            </div>
          </div>

          {/* Side Card 2: AI BOQ Tool */}
          <div className="bg-gradient-to-br from-emerald-50 to-[#D1F0DF]/40 border border-emerald-200 rounded-3xl p-5 md:p-6 flex items-center justify-between shadow-xs hover:shadow-md transition-shadow">
            <div className="space-y-1.5 max-w-[65%]">
              <span className="text-[9px] uppercase tracking-wider font-extrabold text-[#086B3A] bg-[#D1F0DF] px-2 py-0.5 rounded">
                AI Assisted
              </span>
              <h3 className="text-base font-bold text-[#1F2937] leading-snug">
                Need a Quote?
              </h3>
              <p className="text-xs text-[#6B7280]">
                Upload your BOQ and get quotes from multiple suppliers.
              </p>
              <button
                type="button"
                onClick={onOpenBoqModal}
                className="mt-1 bg-[#086B3A] hover:bg-[#06522c] text-white text-xs font-bold px-3.5 py-1.5 rounded-xl flex items-center space-x-1 transition-colors shadow-xs"
              >
                <span>Upload BOQ</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="w-20 h-20 rounded-2xl bg-[#D1F0DF] border-2 border-emerald-300 flex flex-col items-center justify-center text-[#086B3A] font-extrabold text-[10px] text-center shadow-xs">
              <FileText className="w-6 h-6 mb-0.5" />
              <span>BOQ DOC</span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

