import { About } from "@/components/home/about";
import { Hero } from "@/components/home/hero";
import { Lineup } from "@/components/home/lineup";
import { Partners } from "@/components/home/partners";
import { Projects } from "@/components/home/projects";
import { Record } from "@/components/home/record";
import { RevealOnScroll } from "@/components/home/reveal";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteNav } from "@/components/home/site-nav";
import { Work } from "@/components/home/work";

export default function Home() {
  return (
    <>
      <SiteNav />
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
