import React from "react";
import { ShieldCheck, Percent, Truck, RotateCcw } from "lucide-react";
import { TRUST_BADGES } from "../../data/mockData";

export const TrustBadges: React.FC = () => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "ShieldCheck":
        return <ShieldCheck className="w-5 h-5 text-[#086B3A]" />;
      case "Percent":
        return <Percent className="w-5 h-5 text-[#F97316]" />;
      case "Truck":
        return <Truck className="w-5 h-5 text-sky-700" />;
      case "RotateCcw":
        return <RotateCcw className="w-5 h-5 text-emerald-700" />;
      default:
        return <ShieldCheck className="w-5 h-5 text-[#086B3A]" />;
    }
  };

  const getBgClass = (iconName: string) => {
    switch (iconName) {
      case "ShieldCheck":
        return "bg-[#D1F0DF]";
      case "Percent":
        return "bg-orange-100";
      case "Truck":
        return "bg-sky-100";
      case "RotateCcw":
        return "bg-emerald-100";
      default:
        return "bg-[#D1F0DF]";
    }
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {TRUST_BADGES.map((badge) => (
        <div
          key={badge.id}
          className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center space-x-3.5 shadow-2xs hover:shadow-sm transition-shadow"
        >
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${getBgClass(
              badge.icon
            )}`}
          >
            {getIcon(badge.icon)}
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#1F2937]">{badge.title}</h4>
            <p className="text-[11px] text-[#6B7280]">{badge.subtitle}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

