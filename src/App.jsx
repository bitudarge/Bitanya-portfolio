import { useEffect, useRef, useState } from "react";
import "@fontsource-variable/newsreader";
import "./editorial.css";
import projects from "./data/projects.json";
import story from "./data/involvementStory.json";
import { getImageUrl } from "./utils";
import { Details } from "./sections/Details";

const FEATURED = [projects[0], projects[1], projects[2], projects[4], projects[3]];
const OTHER = projects.filter(p => !FEATURED.includes(p));
const TYPES = ["Product · Reading", "Product · Marketplace", "Research · Machine learning", "Analytics · Machine learning", "Creative coding · 3D"];
const NOTES = [
  { title: "What happens when the AI is taken away?", type: "Research", description: "An experiment on AI-assisted problem solving and what people retain when they work independently.", image: "journal/senior-inquiry/cover.jpg", href: "/journal/thinking-without-ai" },
  { title: "Building a data community from scratch", type: "Community", description: "How a student club grew into a community of about 140 people.", image: "involvement/dac-first-meeting.jpg", href: "/journal/starting-the-data-analytics-club" }
];
const Arrow = () => <span aria-hidden="true">↗</span>;

function Header() {
  return <header className="ed-header"><a className="ed-brand" href="#home">bitanya<span>.</span></a><nav aria-label="Main navigation"><a href="#projects">Work</a><a href="#about">About</a><a href="/journal">Journal</a><a className="ed-contact-link" href="#contact">Contact <Arrow /></a></nav></header>;
}

function Hero({ onOpen }) {
  return <section id="home" className="ed-hero ed-wrap">
    <div className="ed-hero-copy">
      <p className="ed-kicker">Data science · Neuroscience · Building things</p>
      <h1>Curious about<br/> <em>how things work.</em></h1>
      <p className="ed-intro">I’m Bitanya Darge. I work with data, build products, and study how people think.</p>
      <div className="ed-hero-links"><a className="ed-primary" href="#projects">Explore my work <span aria-hidden="true">↓</span></a><a href="/journal" className="ed-textlink">Read my journal <Arrow /></a></div>
    </div>
    <div className="ed-hero-art">
      <div className="ed-orbit" aria-hidden="true"><i/><i/><i/></div>
      <button type="button" className="ed-cover" onClick={() => onOpen(story[6])} aria-label="Read about my senior inquiry research">
        <img src={getImageUrl("journal/senior-inquiry/cover.jpg")} alt="Bitanya presenting her senior inquiry research"/>
        <span className="ed-cover-caption"><span>From my research journal</span><Arrow /></span>
      </button>
      <div className="ed-coordinate">Research, 2026</div>
    </div>
    <div className="ed-hero-foot"><span>Based in the U.S.</span><span>Selected work below <span aria-hidden="true">↓</span></span></div>
  </section>;
}

function Work({ onOpen }) {
  const section = useRef(null), track = useRef(null), sticky = useRef(null);
  const [progress, setProgress] = useState(0);
  const [horizontal, setHorizontal] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)");
    function choose() { setHorizontal(mq.matches); }
    choose(); mq.addEventListener("change", choose);
    return () => mq.removeEventListener("change", choose);
  }, []);
  useEffect(() => {
    const el = section.current, row = track.current, box = sticky.current;
    if (!horizontal) { el.style.removeProperty("height"); row.style.removeProperty("transform"); box.style.removeProperty("--travel"); setProgress(0); return; }
    let distance = 0, frame = 0;
    const draw = () => {
      frame = 0;
      const top = el.getBoundingClientRect().top;
      const offset = Math.max(0, Math.min(distance, 72 - top));
      row.style.transform = `translate3d(${-offset}px,0,0)`;
      const p = distance ? offset / distance : 0;
      box.style.setProperty("--travel", p);
      setProgress(p);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const measure = () => {
      distance = Math.max(0, row.scrollWidth - box.clientWidth + 2);
      el.style.height = `${box.offsetHeight + distance}px`;
      draw();
    };
    const ro = new ResizeObserver(measure); ro.observe(box); ro.observe(row);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure); measure();
    return () => { ro.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", measure); el.style.removeProperty("height"); row.style.removeProperty("transform"); };
  }, [horizontal]);
  const jump = (index) => {
    const el = section.current, row = track.current, box = sticky.current;
    const child = row.children[index]; if (!child) return;
    if (!horizontal) { child.scrollIntoView({ behavior: "smooth", block: "nearest" }); return; }
    const distance = Math.max(0, row.scrollWidth - box.clientWidth + 2);
    const offset = Math.min(distance, Math.max(0, child.offsetLeft - row.children[0].offsetLeft));
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 72 + offset, behavior: "smooth" });
  };
  const focus = (e) => {
    if (!horizontal) return;
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    if (r.left < -5 || r.right > window.innerWidth + 5) jump(Number(card.dataset.index));
  };
  const current = Math.round(progress * (FEATURED.length - 1));
  return <>
    <section ref={section} id="projects" className={`ed-work ${horizontal ? "ed-horizontal" : ""}`}>
      <div ref={sticky} className="ed-work-sticky">
        <div className="ed-work-head ed-wrap"><div><p className="ed-kicker">Selected projects</p><h2>Things I’ve made.</h2></div><div className="ed-work-controls"><span>{String(current + 1).padStart(2, "0")} / {String(FEATURED.length).padStart(2,"0")}</span><button type="button" aria-label="Previous project" onClick={() => jump(Math.max(0,current-1))} disabled={current===0}>←</button><button type="button" aria-label="Next project" onClick={() => jump(Math.min(FEATURED.length-1,current+1))} disabled={current===FEATURED.length-1}>→</button></div></div>
        <div className="ed-track" ref={track}>
          {FEATURED.map((p, i) => <article className={`ed-project ed-project-${i}`} key={p.title} data-index={i} onFocusCapture={focus}>
            <button type="button" className="ed-project-image" onClick={() => onOpen(p)} aria-label={`View ${p.title}`}><img loading={i===0?"eager":"lazy"} src={getImageUrl(p.imageSrc)} alt={`${p.title} project preview`}/><span className="ed-project-open"><Arrow /></span></button>
            <div className="ed-project-copy"><p className="ed-kicker">{TYPES[i]}</p><h3>{p.title}</h3><p>{p.description}</p><div className="ed-project-actions"><button type="button" className="ed-textlink" onClick={() => onOpen(p)}>View project <Arrow /></button>{p.demo && <a className="ed-textlink" href={p.demo} target="_blank" rel="noreferrer">Live site <Arrow /></a>}{!p.demo && p.source && <a className="ed-textlink" href={p.source} target="_blank" rel="noreferrer">Code <Arrow /></a>}</div></div>
          </article>)}
        </div>
        <div className="ed-work-foot ed-wrap"><div className="ed-progress" role="progressbar" aria-label="Project gallery progress" aria-valuenow={Math.round(progress*100)}><span style={{width:`${Math.max(9, progress*100)}%`}} /></div><span>Scroll to explore <span aria-hidden="true">→</span></span></div>
      </div>
    </section>
    <section className="ed-more ed-wrap" aria-label="More projects"><h2>More experiments</h2>{OTHER.map(p => <button className="ed-more-row" type="button" key={p.title} onClick={() => onOpen(p)}><img src={getImageUrl(p.imageSrc)} alt="" loading="lazy"/><span><strong>{p.title}</strong><small>{p.description}</small></span><Arrow /></button>)}</section>
  </>;
}

function About() {
  return <section id="about" className="ed-about"><div className="ed-wrap ed-about-inner"><div className="ed-about-top"><div><p className="ed-kicker">A bit about me</p><h2>Data, people, and<br/><em>the things in between.</em></h2></div><p>I recently graduated from Augustana College with degrees in Data Science and Neuroscience. I’m drawn to the intersection of analytical work, building useful products, and understanding how people think. I like getting my hands dirty with a problem and figuring out what makes it tick.</p></div>
    <div id="experience" className="ed-experience"><div><p className="ed-kicker">John Deere · Data Analyst</p><strong>80<span>%</span></strong><p>Reduction in part-number search time after automating a manual lookup with SQL and Databricks.</p></div><div><p className="ed-kicker">Institutional Research · Augustana</p><strong>85<span>%</span></strong><p>Accuracy predicting student outcomes with a model designed to help staff reach students earlier.</p></div><div><p className="ed-kicker">Data Analytics Club · Founder</p><strong>140</strong><p>Members in a student-led community for data analytics and learning together.</p><a href="/journal/starting-the-data-analytics-club">Read the story <Arrow /></a></div></div>
    <div className="ed-skills"><span>What I work with</span><p>Python, SQL, React, Databricks, Power BI, Tableau, machine learning, experimental research.</p></div>
  </div></section>;
}

function Journal({ onOpen }) {
  const photos = [story[1], story[2], story[4], story[5], story[3], story[7]];
  return <section id="involvement" className="ed-journal ed-wrap"><div className="ed-section-head"><div><p className="ed-kicker">Journal</p><h2>Things I’m thinking about.</h2></div><a className="ed-textlink" href="/journal">All writing <Arrow /></a></div><div className="ed-notes">{NOTES.map(n => <a className="ed-note" key={n.title} href={n.href}><div className="ed-note-image"><img src={getImageUrl(n.image)} loading="lazy" alt=""/></div><p className="ed-kicker">{n.type}</p><h3>{n.title} <Arrow /></h3><p>{n.description}</p></a>)}</div><div className="ed-moments"><h3>Outside the screen</h3><div className="ed-photo-row">{photos.map(p => <button type="button" key={p.title} onClick={() => onOpen(p)}><img src={getImageUrl(p.src)} alt="" loading="lazy"/><span>{p.title}</span></button>)}</div></div></section>;
}

function Footer() {
  return <footer id="contact" className="ed-footer"><div className="ed-wrap"><p className="ed-kicker">Get in touch</p><h2>Let’s make<br/><em>something useful.</em></h2><a className="ed-mail" href="mailto:bitanyadarge@gmail.com">bitanyadarge@gmail.com <Arrow /></a><div className="ed-footer-bottom"><span>Bitanya Darge</span><nav aria-label="Social links"><a href="https://linkedin.com/in/bitanya-darge" target="_blank" rel="noreferrer">LinkedIn <Arrow /></a><a href="https://github.com/bitudarge" target="_blank" rel="noreferrer">GitHub <Arrow /></a><a href="/journal">Journal <Arrow /></a></nav><a href="#home">Back to top ↑</a></div></div></footer>;
}

export default function App() {
  const [item, setItem] = useState(null);
  return <div className="editorial"><Header/><main><Hero onOpen={setItem}/><Work onOpen={setItem}/><About/><Journal onOpen={setItem}/></main><Footer/><Details item={item} onClose={() => setItem(null)}/></div>;
}
