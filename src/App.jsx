import { useState } from 'react'
import { Mail, Moon, Sun, ArrowUpRight, ExternalLink, Download, Menu, X, Code2, Server, Database, ShieldCheck } from 'lucide-react'
import profilePhoto from './assets/asma-profile.jpg'

const resumeAssets = import.meta.glob('./assets/Umme_AsmaSultana_Resume.pdf', { eager: true, query: '?url', import: 'default' })
const resumeUrl = Object.values(resumeAssets)[0]

const skills = [
  { title: 'Frontend Development', icon: Code2, technologies: ['Angular', 'React', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'SCSS', 'Bootstrap'] },
  { title: 'Backend & APIs', icon: Server, technologies: ['PHP', 'Node.js', 'REST APIs', 'MySQL', 'MongoDB', 'Supabase'] },
  { title: 'Tools & Platforms', icon: Database, technologies: ['Git', 'GitHub', 'VS Code', 'Postman', 'AWS Amplify', 'XAMPP'] },
  { title: 'Engineering Practices', icon: ShieldCheck, technologies: ['Agile / Scrum', 'Unit Testing', 'Code Reviews', 'Responsive Design', 'Performance Optimization'] },
]
const projectGroups = {
  professional: [
    { title: 'HP Dune – Enterprise Web Services (EWS)', description: 'Implemented enterprise UI workflows for HP Dune EWS using Angular and TypeScript, integrated REST APIs, and supported localized experiences.', technologies: ['Angular', 'TypeScript', 'REST APIs', 'Localization'] },
    { title: 'Epicor BisTrack', description: 'Enhanced Angular reporting workflows with RxJS and improved report performance.', technologies: ['Angular', 'RxJS', 'Reporting'] },
    { title: 'The Murgiwala', description: 'Developed responsive Angular e-commerce interfaces for product browsing and ordering, with a focus on a clear mobile shopping experience.', technologies: ['Angular', 'Responsive UI', 'E-commerce'] },
    { title: 'Direct-Buy', description: 'Contributed to an Angular buying platform, integrating REST APIs for product discovery and purchase flows.', technologies: ['Angular', 'REST APIs'] },
    { title: 'Dhaaji LMS', description: 'Developed Angular and NgRx features for a learning management system used by more than 3,000 users.', technologies: ['Angular', 'NgRx', 'Accessibility'] },
    { title: 'BESCOM IPGRS', description: 'Developed Angular and TypeScript interfaces for a public grievance application that tracks requests and resolutions.', technologies: ['Angular', 'TypeScript', 'APIs'] },
  ],
  personal: [
    {
      title: 'Personal Expense Tracker',
      description: 'A full-stack personal finance app for tracking daily spending, managing budgets, and reviewing monthly expenses.',
      technologies: ['PHP', 'MySQL', 'JavaScript', 'HTML5', 'CSS3'],
      features: ['Registration & authentication', 'Expense editing and categories', 'Budgets, monthly reports & charts'],
      links: [{ label: 'Live Demo', href: 'https://expense-tracker.infinityfree.me/' }, { label: 'GitHub', href: 'https://github.com/asmakashif/personal-expense-tracker' }],
    },
    {
      title: 'JobPilot AI',
      description: 'An Angular job-search platform for organizing applications, monitoring progress, and practicing interviews with a browser-based assistant.',
      technologies: ['Angular', 'TypeScript', 'Node.js', 'AI Integration'],
      features: ['Job application tracking', 'Application status dashboard', 'Browser-based interview assistant'],
    },
    {
      title: 'CRM Application',
      description: 'A modern customer management dashboard that organizes customer information and business interactions, backed by Supabase.',
      technologies: ['Next.js', 'React', 'TypeScript', 'Supabase', 'Tailwind CSS'],
      features: ['User authentication & password recovery', 'Customer management dashboard', 'Supabase integration'],
      links: [{ label: 'Live Demo', href: 'https://crm-password-recovery.amplify.app/login' }, { label: 'GitHub', href: 'https://github.com/asmakashif/crm-password-recovery' }],
    },
  ],
}

function ProjectGrid({ items }) {
  return <div className="project-grid">{items.map((project, i) => <article className="project-card" key={project.title}>
    <div className={`project-visual visual-${(i % 6) + 1}`} role="img" aria-label={`${project.title} project cover`}><span>0{i + 1}</span><b>{project.title}</b><i>✳</i></div>
    <div className="project-body">
      <div className="project-title"><h3>{project.title}</h3><ArrowUpRight size={19} /></div>
      <p>{project.description}</p>
      {project.features?.length > 0 && <ul className="project-features">{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>}
      {project.technologies?.length > 0 && <div className="chips">{project.technologies.map(technology => <span key={technology}>{technology}</span>)}</div>}
      {project.links?.length > 0 && <div className="project-links">{project.links.map(link => <a className="project-link" href={link.href} key={link.label} target="_blank" rel="noopener noreferrer">{link.label} <ExternalLink size={14} /></a>)}</div>}
    </div>
  </article>)}</div>
}

function ProjectTabs({ active, onChange }) {
  return <div className="project-tabs" role="tablist" aria-label="Project category">
    <button className={`project-tab${active === 'professional' ? ' active' : ''}`} type="button" role="tab" aria-selected={active === 'professional'} onClick={() => onChange('professional')}>Professional Work</button>
    <button className={`project-tab${active === 'personal' ? ' active' : ''}`} type="button" role="tab" aria-selected={active === 'personal'} onClick={() => onChange('personal')}>Personal Projects</button>
  </div>
}

export default function App() {
  const [dark, setDark] = useState(true)
  const [menu, setMenu] = useState(false)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [projectCategory, setProjectCategory] = useState(() => new URLSearchParams(window.location.search).get('category') === 'personal' ? 'personal' : 'professional')
  const tone = dark ? 'dark' : 'light'
  const projectsOnly = window.location.pathname.endsWith('/projects.html')
  const activeProjects = projectGroups[projectCategory]

  function changeProjectCategory(category) {
    setProjectCategory(category)
    if (projectsOnly) {
      const url = new URL(window.location.href)
      url.searchParams.set('category', category)
      window.history.replaceState({}, '', url)
    }
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setStatus('')
    const form = e.currentTarget
    const raw = Object.fromEntries(new FormData(form).entries())
    const data = { ...raw, phone: raw.phone || '', consent: raw.consent === 'on' }
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'WhatsApp could not send your message.')
      form.reset()
      setStatus('Thanks! Your message was sent to Umme on WhatsApp.')
    } catch (error) {
      setStatus(error.message || 'WhatsApp could not send your message. Please try again later.')
    } finally {
      setBusy(false)
    }
  }

  if (projectsOnly) return <main className={`site ${tone}`}>
    <header className="nav-wrap project-nav"><nav className="nav"><a className="brand" href={import.meta.env.BASE_URL}>Portfolio<span>.</span></a><a className="text-link" href={import.meta.env.BASE_URL}>← Back to portfolio</a></nav></header>
    <section className="section projects-only"><div className="section-kicker">03 / SELECTED WORK</div><div className="section-head"><h2>Featured <span>Projects</span></h2><p>A showcase of my professional experience and personal development work.</p></div><ProjectTabs active={projectCategory} onChange={changeProjectCategory} /><h3 className="project-category-heading">{projectCategory === 'professional' ? 'Professional Work' : 'Personal Projects'}</h3><ProjectGrid items={activeProjects} /></section>
    <footer className="footer"><a className="brand" href={import.meta.env.BASE_URL}>Umme Asma<span>.</span></a><span>Senior Software Developer · Bengaluru</span><span>© {new Date().getFullYear()}</span></footer>
  </main>

  return <main className={`site ${tone}`}>
    <header className="nav-wrap"><nav className="nav">
      <a className="brand" href="#home">Portfolio<span>.</span></a>
      <div className={`navlinks ${menu ? 'open' : ''}`}>
        {['Home', 'About', 'Skills', 'Projects', 'Contact'].map(x => <a key={x} onClick={() => setMenu(false)} href={`#${x.toLowerCase()}`}>{x}</a>)}
      </div>
      <div className="nav-actions"><button className="icon-btn" onClick={() => setDark(!dark)} aria-label="Toggle theme">{dark ? <Sun /> : <Moon />}</button><a className="hire" href="#contact">Hire Me</a><button className="icon-btn mobile-menu" onClick={() => setMenu(!menu)} aria-label="Toggle menu">{menu ? <X /> : <Menu />}</button></div>
    </nav></header>

    <section className="hero section" id="home"><div className="hero-copy">
      <div className="social"><a href="https://www.linkedin.com/in/umme-asma-sultana-49b392187/" target="_blank" rel="noreferrer">LinkedIn ↗</a><a href="https://github.com/asmakashif" target="_blank" rel="noreferrer">GitHub ↗</a></div>
      <p className="eyebrow">Bengaluru, India · 8+ years of experience</p>
      <h1>Hi, I’m <span>Umme Asma Sultana</span></h1><h2>Senior Software Developer</h2>
      <p className="intro">"Building scalable web applications, intuitive user experiences and reliable backend solutions using modern frontend and backend technologies."</p>
      <div className="hero-buttons">
        <a className="button primary" href="#projects">Explore my work <ArrowUpRight size={18} /></a>
        <a className="button outline" href="#contact"><Mail size={18} /> Contact Me</a>
        {resumeUrl && <a className="button primary" href={resumeUrl} download="Umme_AsmaSultana_Resume.pdf"><Download size={18} /> Download CV</a>}
      </div>
    </div><div className="hero-art"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="portrait"><img src={profilePhoto} alt="Umme Asma Sultana" /></div><span className="float-tag tag-top">Angular · React</span><span className="float-tag tag-bottom">Building for people</span></div></section>

    <section className="section about" id="about"><div className="section-kicker">01 / ABOUT</div><div className="about-grid"><div className="about-art"><div className="about-frame"><span>AS</span><small>Software with purpose.</small></div></div><article><h2>About <span>Me</span></h2><p>I’m a Senior Software Developer with 8+ years of experience creating and improving web applications. I enjoy solving real product problems, shaping responsive interfaces, and collaborating across teams to deliver quality software.</p><p>My work spans enterprise platforms, e-commerce, learning tools, and public service applications. I care about clean code, thoughtful user experiences, and measurable outcomes.</p><div className="stats"><div><b>8+</b><small>Years Experience</small></div><div><b>5+</b><small>Projects Completed</small></div></div><a className="text-link" href="https://www.linkedin.com/in/umme-asma-sultana-49b392187/" target="_blank" rel="noreferrer">More about my experience ↗</a></article></div></section>

    <section className="section shaded" id="skills"><div className="section-kicker">02 / WHAT I DO</div><div className="section-head"><h2>Skills & <span>Tools</span></h2><p>Technologies and practices I use to deliver production-ready applications.</p></div><div className="skill-grid">{skills.map(({ title, icon: Icon, technologies }) => <article className="skill-card" key={title}><div className="skill-mark"><Icon size={25} strokeWidth={1.8} /></div><h3>{title}</h3><div className="chips">{technologies.map(technology => <span key={technology}>{technology}</span>)}</div></article>)}</div></section>

    <section className="section" id="projects"><div className="section-kicker">03 / SELECTED WORK</div><div className="section-head"><h2>Featured <span>Projects</span></h2><p>A showcase of my professional experience and personal development work.</p></div><ProjectTabs active={projectCategory} onChange={changeProjectCategory} /><ProjectGrid items={activeProjects.slice(0, 3)} />{activeProjects.length > 3 && <a className="button primary projects-more" href={`${import.meta.env.BASE_URL}projects.html?category=${projectCategory}`}>View all {projectCategory === 'professional' ? 'professional work' : 'personal projects'} <ArrowUpRight size={18} /></a>}</section>

    <section className="section contact shaded" id="contact"><div className="section-kicker">04 / LET’S CONNECT</div><div className="contact-grid"><div><h2>Have a project in <span>mind?</span></h2><p>I’m open to conversations about meaningful software and new opportunities. Send me a note and I’ll get back to you.</p><a className="email-link" href="mailto:asmakashif204@gmail.com">asmakashif204@gmail.com ↗</a><p className="contact-note">You can also reach me on <a href="https://www.linkedin.com/in/umme-asma-sultana-49b392187/" target="_blank" rel="noreferrer">LinkedIn</a>.</p></div>{window.location.hostname !== 'asmakashif.github.io' && <form className="contact-form" onSubmit={submit}><div className="form-row"><label>Name<input name="name" required maxLength="100" placeholder="Your name" /></label><label>Email<input type="email" name="email" required maxLength="254" placeholder="you@example.com" /></label></div><label>Phone <span className="optional">(optional)</span><input type="tel" name="phone" maxLength="30" placeholder="Your phone number" /></label><label>Subject<input name="subject" required maxLength="160" placeholder="What would you like to discuss?" /></label><label>Message<textarea name="message" required minLength="10" maxLength="3000" rows="5" placeholder="Tell me a little about what you have in mind…" /></label><label className="consent"><input type="checkbox" name="consent" required /> I agree that my details may be used to respond to this message.</label><input className="hp" type="text" name="website" tabIndex="-1" autoComplete="off" /><button className="button primary" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send message'} <ArrowUpRight size={18} /></button>{status && <p className="form-status" role="status">{status}</p>}<small className="privacy">Your details are used only to respond to your message.</small></form>}</div></section>

    <footer className="footer"><a className="brand" href="#home">Umme Asma<span>.</span></a><span>Senior Software Developer · Bengaluru</span><span>© {new Date().getFullYear()}</span></footer>
  </main>
}
