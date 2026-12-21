import { readStore } from "@/lib/store";
import { StoreProvider } from "@/components/StoreProvider";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { ManifestoSection } from "@/components/ManifestoSection";
import { CategoryCarousel } from "@/components/CategoryCarousel";
import { CatalogSection } from "@/components/CatalogSection";
import { ShowcaseSections } from "@/components/ShowcaseSections";
import { Footer } from "@/components/Footer";
import { ProductModal } from "@/components/ProductModal";
import { CartDrawer } from "@/components/CartDrawer";
import { UtilityModals } from "@/components/UtilityModals";
import { AdminModal } from "@/components/AdminModal";
import { CuteBackgroundAnimations } from "@/components/CuteBackgroundAnimations";
import { Preloader } from "@/components/Preloader";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const store = await readStore();
  return (
    <StoreProvider
      initialCategories={store.categories}
      initialProducts={store.products}
      initialSettings={store.settings}
    >
      <div className="relative min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[#0C0709] text-[#E8DCC6]">
        <Preloader />
        <CuteBackgroundAnimations />
        <Navbar />
        <main className="relative z-20 flex-1 w-full overflow-x-clip">
          <HeroSection />
          <ManifestoSection />
          <CategoryCarousel />
          <CatalogSection />
          <ShowcaseSections />
        </main>
        <div className="relative z-20">
          <Footer />
        </div>

        {/* Interactive Overlays */}
        <ProductModal />
        <CartDrawer />
        <UtilityModals />
        <AdminModal />
      </div>
    </StoreProvider>
  );
}
