import { AvatarHero } from "./components/AvatarHero";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Skills } from "./components/Skills";
import { Projects } from "./components/Projects";
import { Education } from "./components/Education";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { Spotlight } from "./components/Spotlight";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0c0d0e] text-[#f4f3ef] relative selection:bg-[#e65c24] selection:text-white">
      {/* Ambient Mouse Spotlight */}
      <Spotlight />
      
      {/* 3D Pixar Avatar Splash Screen Hero (Matching Screenshot 1) */}
      <AvatarHero />

      {/* Glass Navigation Bar */}
      <Navbar />

      {/* Main Technical HUD Hero (Matching Screenshot 2) */}
      <Hero />

      {/* About & Philosophy */}
      <About />

      {/* Technical Skills Matrix */}
      <Skills />

      {/* Projects Showcase */}
      <Projects />

      {/* Journey & Timeline */}
      <Education />

      {/* Contact & Connect */}
      <Contact />

      {/* Footer */}
      <Footer />
    </main>
  );
}
