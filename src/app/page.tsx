import { SiteHeader } from "@/components/home/SiteHeader";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { StyleGallery } from "@/components/home/StyleGallery";
import { CtaBanner } from "@/components/home/CtaBanner";
import { SiteFooter } from "@/components/home/SiteFooter";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <StyleGallery />
        <CtaBanner />
      </main>
      <SiteFooter />
    </>
  );
}
