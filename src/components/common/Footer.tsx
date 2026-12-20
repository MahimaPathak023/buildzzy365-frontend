import React, { useMemo } from "react";
import { Link } from "react-router";
import { Phone, Mail, ShieldCheck, MapPin, Truck } from "lucide-react";
import { useGetCategoriesQuery } from "../../services/catalogApi";
import { toCategoryViewModel } from "../../adapters/catalogAdapter";

export const Footer: React.FC = () => {
  const { data: apiCategories = [] } = useGetCategoriesQuery();
  const categories = useMemo(
    () =>
      apiCategories
        .filter((category) => category.active !== false)
        .slice(0, 5)
        .map((category) => toCategoryViewModel(category)),
    [apiCategories],
  );

  return (
    <footer className="bg-slate-900 text-slate-300 py-12 px-4 md:px-8 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
        
        {/* Brand & Purpose */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <span className="text-xl font-black text-[#D1F0DF]">Buildzzy</span>
            <span className="text-xl font-black text-[#F97316]">365</span>
          </div>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            Construction Materials, Delivered Locally. Build Smarter. Source Local. Build Together. Connecting builders, contractors, and certified building material stockists.
          </p>
          <div className="flex items-center space-x-2 text-[11px] text-emerald-400 font-semibold pt-1">
            <ShieldCheck className="w-4 h-4" />
            <span>100% Verified Local Yards & GST Invoicing</span>
          </div>
        </div>

        {/* Categories */}
        <div>
          <h5 className="text-white font-bold mb-3 text-xs uppercase tracking-wider">
            Material Categories
          </h5>
          <ul className="space-y-2 text-slate-400 text-[11px]">
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link
                  to={`/products?category=${cat.slug}`}
                  className="hover:text-white transition-colors"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/products" className="text-[#D1F0DF] hover:underline font-bold">
                View All Categories →
              </Link>
            </li>
          </ul>
        </div>

        {/* For Contractors & Builders */}
        <div>
          <h5 className="text-white font-bold mb-3 text-xs uppercase tracking-wider">
            For Contractors & Builders
          </h5>
          <ul className="space-y-2 text-slate-400 text-[11px]">
            <li>
              <Link to="/products" className="text-[#F97316] font-bold hover:underline">
                Upload BOQ for Quote
              </Link>
            </li>
            <li>
              <a href="#bulk" className="hover:text-white transition-colors">
                Wholesale Slab Discounts
              </a>
            </li>
            <li>
              <a href="#credit" className="hover:text-white transition-colors">
                Trade Credit & Working Capital
              </a>
            </li>
            <li>
              <a href="#tracking" className="hover:text-white transition-colors">
                Live Tipper & Crane Dispatch
              </a>
            </li>
            <li>
              <a href="#suppliers" className="hover:text-white transition-colors">
                Verified Stockist Directory
              </a>
            </li>
          </ul>
        </div>

        {/* Support & Contact */}
        <div>
          <h5 className="text-white font-bold mb-3 text-xs uppercase tracking-wider">
            Support & Help Desk
          </h5>
          <ul className="space-y-2.5 text-slate-400 text-[11px]">
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#D1F0DF]" />
              <span>1800-365-BUILD (Toll Free 8 AM - 8 PM)</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#D1F0DF]" />
              <span>support@buildzzy365.com</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#D1F0DF]" />
              <span>Bangalore Central Fulfillment Hub, Karnataka</span>
            </li>
            <li className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#F97316]" />
              <span>Express Delivery across 560001 - 560110 PIN codes</span>
            </li>
          </ul>
        </div>

      </div>

      <div className="max-w-7xl mx-auto pt-8 mt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between text-[11px] text-slate-500 gap-4">
        <div>
          © {new Date().getFullYear()} Buildzzy365 Technologies Pvt. Ltd. All rights reserved.
        </div>
        <div className="flex space-x-6">
          <a href="#terms" className="hover:underline">Terms of Trade</a>
          <a href="#privacy" className="hover:underline">Privacy Policy</a>
          <a href="#refund" className="hover:underline">Material Damage & Return Policy</a>
        </div>
      </div>
    </footer>
  );
};

