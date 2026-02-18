"use client";
import dynamic from "next/dynamic";
import Hero from "@/components/Home/HeroSection";
import LogoSlider from "@/components/Home/LogoSlider";
import PromotionalBar from "@/components/Home/PromotionalBar";
import { PromoDrawer } from "@/components/Home/PromoDrawer";
import { useEffect, useState } from "react";

const AssistanceSteps = dynamic(() => import("@/components/Home/AssistentSection"));
const PopularCategories = dynamic(() => import("@/components/Home/CategoriesSection"));
const ClientReviews = dynamic(() => import("@/components/Home/ClientReviewsSection"));
const LocalVsFactory = dynamic(() => import("@/components/Home/LocalVsFactory"));
const PopularProducts = dynamic(() => import("@/components/Home/PopularProducts").then(mod => mod.PopularProducts));
const PopularProductsSlider = dynamic(() => import("@/components/Home/PopularProductsSlider"));
const ProjectForm = dynamic(() => import("@/components/Home/ProjectForm"), { ssr: false });
const WhyXpromo = dynamic(() => import("@/components/Home/WhyXpromo"));
// import { ChallengeQuoteSticky } from "@/components/Home/ChallengeQuoteSticky";




export default function Home() {
  const [showPromoDrawer, setShowPromoDrawer] = useState(false);
  const [hasShownDrawer, setHasShownDrawer] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (!hasShownDrawer && window.scrollY >= 500) {
        setShowPromoDrawer(true);
        setHasShownDrawer(true);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasShownDrawer]);

  const handleCloseDrawer = () => {
    setShowPromoDrawer(false);
  };

  // Dynamically import Lottie with SSR disabled
  return (
    <div className="min-h-[100vh] overflow-x-hidden">
      <Hero />
      <LogoSlider />
      <PromotionalBar />
      <div className="relative">
        <div
          className="absolute inset-0 pointer-events-none opacity-60 md:opacity-70 bg-fixed bg-no-repeat mix-blend-multiply"
          style={{
            backgroundImage: `url('/home/sun-tornado.svg')`,
            backgroundSize: '140%',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        />
        <div className="relative z-10">
          <PopularProductsSlider />
          <WhyXpromo />
          <LocalVsFactory />
          <PopularCategories />
          <ProjectForm />
          <PopularProducts />
          <AssistanceSteps />
          <ClientReviews />
        </div>
      </div>
      <PromoDrawer isOpen={showPromoDrawer} onClose={handleCloseDrawer} />
    </div >
  );
}
