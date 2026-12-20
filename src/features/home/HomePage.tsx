import React, { useState } from "react";
import { Header } from "../../components/common/Header";
import { CategoryNav } from "../../components/common/CategoryNav";
import { Footer } from "../../components/common/Footer";
import { MobileBottomNav } from "../../components/common/MobileBottomNav";
import { HeroSection } from "./HeroSection";
import { TrustBadges } from "./TrustBadges";
import { CategoryGrid } from "./CategoryGrid";
import { FeaturedProducts } from "./FeaturedProducts";
import { BoqModal } from "./BoqModal";
import { ProductDetailsModal } from "./ProductDetailsModal";
import { CartDrawer } from "../cart/CartDrawer";
import type { Product } from "../../types";

export const HomePage: React.FC = () => {
  const [isBoqModalOpen, setIsBoqModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col antialiased">
      {/* Global Navigation */}
      <Header />
      <CategoryNav />

      {/* Main Home Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-10 w-full pb-20 md:pb-12">
        {/* Hero Section */}
        <HeroSection onOpenBoqModal={() => setIsBoqModalOpen(true)} />

        {/* Trust Badges */}
        <TrustBadges />

        {/* Shop by Category */}
        <CategoryGrid />

        {/* Featured Products with Modal Trigger */}
        <FeaturedProducts onOpenDetails={(prod) => setSelectedProduct(prod)} />
      </main>

      {/* Global Modals & Drawers */}
      <BoqModal
        isOpen={isBoqModalOpen}
        onClose={() => setIsBoqModalOpen(false)}
      />

      <ProductDetailsModal
        key={selectedProduct?.id ?? "none"}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      <CartDrawer />

      <Footer />
      <MobileBottomNav />
    </div>
  );
};
