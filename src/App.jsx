import { useEffect, useRef } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { MotionConfig } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./App.module.css";
import { Navbar } from "./components/Navbar/Navbar";
import { Hero } from "./components/Hero/Hero";
import { About } from "./components/About/About";
import { Experience } from "./components/Experience/Experience";
import { Projects } from "./components/Projects/Projects";
import { Involvement } from "./components/Involvement/Involvement";
import { Footer } from "./components/Footer/Footer";
import { Morph } from "./components/Morph/Morph";

gsap.registerPlugin(ScrollTrigger);
gsap.ticker.lagSmoothing(0);
ScrollTrigger.config({ ignoreMobileResize: true });

function LenisScrollTriggerBridge() {
  useLenis(() => ScrollTrigger.update());
  return null;
}

function App() {
  const lenisRef = useRef(null);

  useEffect(() => {
    // Drive Lenis from GSAP's ticker (autoRaf: false below) so smooth
    // scrolling and ScrollTrigger read the same scroll position each frame.
    function update(time) {
      lenisRef.current?.lenis?.raf(time * 1000);
    }
    gsap.ticker.add(update);
    return () => gsap.ticker.remove(update);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis
        root
        ref={lenisRef}
        options={{ autoRaf: false, lerp: 0.1, duration: 1.1, anchors: true }}
      >
        <LenisScrollTriggerBridge />
        <Morph />
        <div className={styles.App}>
          <Navbar />
          <Hero />
          <About />
          <Experience />
          <Projects />
          <Involvement />
          <Footer />
        </div>
      </ReactLenis>
    </MotionConfig>
  );
}

export default App;
