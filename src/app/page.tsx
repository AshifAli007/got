import { Hero } from "@/components/sections/hero";
import { CinematicVideo } from "@/components/sections/cinematic-video";
import { Houses } from "@/components/sections/houses";
import { FooterCta } from "@/components/sections/footer-cta";

export default function Home() {
  return (
    <main className="relative">
      {/* Landing: the queen + frost-reveal dragon (our custom WebGL hero) */}
      <Hero />
      {/* The pre-rendered cinematic, scrubbed by scroll: book -> map -> Wall -> realms -> blades -> throne */}
      <CinematicVideo />
      {/* The great houses, then the call to enter */}
      <Houses />
      <FooterCta />
    </main>
  );
}
