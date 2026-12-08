"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/**
 * Scroll choreography for the portfolio home page.
 * Lenis smooth scrolling wired into GSAP ScrollTrigger, line reveals,
 * image parallax, sticky project-panel stacking, counters, progress bar.
 * Fully disabled under prefers-reduced-motion.
 */
export default function ScrollExperience() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      document.documentElement.classList.add("reduced-motion");
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Anchor links glide through Lenis instead of jumping.
    const onAnchorClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>(
        'a[href^="#"]',
      );
      if (!anchor) return;
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -64, duration: 1.4 });
    };
    document.addEventListener("click", onAnchorClick);

    const ctx = gsap.context(() => {
      // Reading progress hairline.
      gsap.to(".scroll-progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
      });

      // Hero entrance: masked lines rise, meta fades in.
      gsap.to(".hero .line-inner", {
        yPercent: 0,
        duration: 1.15,
        ease: "power4.out",
        stagger: 0.09,
        delay: 0.1,
      });
      gsap.fromTo(
        ".hero-fade",
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.08, delay: 0.55 },
      );
      gsap.fromTo(
        ".hero-figure",
        { clipPath: "inset(100% 0 0 0)" },
        { clipPath: "inset(0% 0 0 0)", duration: 1.2, ease: "power4.inOut", delay: 0.35 },
      );

      // Hero recedes as you leave it.
      gsap.to(".hero-inner", {
        yPercent: -12,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      });

      // Masked line reveals outside the hero.
      gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((block) => {
        gsap.to(block.querySelectorAll(".line-inner"), {
          yPercent: 0,
          duration: 1,
          ease: "power4.out",
          stagger: 0.08,
          scrollTrigger: { trigger: block, start: "top 82%" },
        });
      });

      // Soft rises.
      gsap.utils.toArray<HTMLElement>("[data-fade]").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 44, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.95,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%" },
          },
        );
      });

      // Image parallax inside clipped frames.
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: img.closest(".frame") ?? img,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });

      // Oversized section words drift sideways.
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
        gsap.fromTo(
          el,
          { xPercent: 2 },
          {
            xPercent: -6,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });

      // Sticky project panels: each covered panel settles back.
      const panels = gsap.utils.toArray<HTMLElement>(".project-panel");
      panels.forEach((panel, i) => {
        if (i === panels.length - 1) return;
        gsap.to(panel, {
          scale: 0.93,
          filter: "brightness(0.72)",
          transformOrigin: "center top",
          ease: "none",
          scrollTrigger: {
            trigger: panels[i + 1],
            start: "top bottom",
            end: "top top+=96",
            scrub: true,
          },
        });
      });

      // Counters.
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const end = parseFloat(el.dataset.count ?? "0");
        const decimals = (el.dataset.count ?? "").includes(".") ? 2 : 0;
        const obj = { value: 0 };
        gsap.to(obj, {
          value: end,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
          onUpdate: () => {
            el.textContent = obj.value.toFixed(decimals);
          },
        });
      });
    });

    return () => {
      document.removeEventListener("click", onAnchorClick);
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true" />;
}
