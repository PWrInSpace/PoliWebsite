import { About } from "@/components/home/about";
import { Hero } from "@/components/home/hero";
import { Lineup } from "@/components/home/lineup";
import { Partners } from "@/components/home/partners";
import { Projects } from "@/components/home/projects";
import { Record } from "@/components/home/record";
import { RevealOnScroll } from "@/components/home/reveal";
import { SiteFooter } from "@/components/home/site-footer";
import { Work } from "@/components/home/work";
import { OldLinkRedirect } from "@/components/layout/old-link-redirect";

export default function HomePage() {
  return (
    <>
      <OldLinkRedirect />
      <main id="main">
        <Hero />
        <About />
        <Projects />
        <Lineup />
        <Record />
        <Partners />
        <Work />
      </main>
      <SiteFooter />
      <RevealOnScroll />
    </>
  );
}
