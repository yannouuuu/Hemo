import { Component, onMount, onCleanup } from 'solid-js';
import Nav from '../components/Nav';
import Footer from '../components/Footer';
import Hero from '../components/landing/Hero';
import Modules from '../components/landing/Modules';
import Integration from '../components/landing/Integration';
import Modularity from '../components/landing/Modularity';
import LocomotiveScroll from 'locomotive-scroll';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import '../styles/components.css';
import '../styles/landing.css';

gsap.registerPlugin(ScrollTrigger);

const Landing: Component = () => {
  let scrollRef!: HTMLDivElement;
  let locoScroll: LocomotiveScroll | null = null;

  onMount(() => {
    // Initialize LocomotiveScroll
    locoScroll = new LocomotiveScroll({
      el: scrollRef,
      smooth: true,
      lerp: 0.1,
      multiplier: 1,
      smartphone: {
        smooth: true,
      },
      tablet: {
        smooth: true,
      },
    });

    // Connect LocomotiveScroll to GSAP ScrollTrigger
    locoScroll.on('scroll', ScrollTrigger.update);

    ScrollTrigger.scrollerProxy(scrollRef, {
      scrollTop(value) {
        return arguments.length
          ? locoScroll!.scrollTo(value, { duration: 0, disableLerp: true })
          : locoScroll!.scroll.instance.scroll.y;
      },
      getBoundingClientRect() {
        return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
      },
      pinType: scrollRef.style.transform ? 'transform' : 'fixed',
    });

    ScrollTrigger.addEventListener('refresh', () => locoScroll!.update());
    ScrollTrigger.refresh();

    // Add data-scroll-section to each section
    scrollRef.querySelectorAll('section, header, footer').forEach((el) => {
      el.setAttribute('data-scroll-section', '');
    });
  });

  onCleanup(() => {
    locoScroll?.destroy();
  });

  return (
    <div ref={scrollRef} data-scroll-container>
      <Nav />
      <main>
        <Hero />
        <Modules />
        <Integration />
        <Modularity />
      </main>
      <Footer />
    </div>
  );
};

export default Landing;
