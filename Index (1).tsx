import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Bot, Rocket, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, useInView, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

/* ─── Data ─── */
const agents = [
  { name: "Product Manager", icon: "📋", desc: "Defines scope & requirements", detail: "Analyzes your idea, breaks it into features, user stories, and acceptance criteria.", example: `{\n  "features": ["Auth", "Dashboard", "API"],\n  "priority": "MVP-first",\n  "stories": 12\n}` },
  { name: "Designer", icon: "🎨", desc: "Creates UI/UX designs", detail: "Generates component hierarchy, color tokens, layout system, and responsive breakpoints.", example: `{\n  "components": ["Navbar", "Hero", "Card"],\n  "theme": "dark-neon",\n  "breakpoints": [375, 768, 1280]\n}` },
  { name: "Frontend", icon: "🖥️", desc: "Builds the interface", detail: "Writes React + TypeScript + Tailwind code for every component with proper state management.", example: `export const Dashboard = () => {\n  const [data] = useQuery(...)\n  return <Layout>...</Layout>\n}` },
  { name: "Backend", icon: "⚙️", desc: "Powers the logic", detail: "Creates API routes, business logic, validation, and third-party integrations.", example: `app.post("/api/submit", async (req) => {\n  const validated = schema.parse(req.body)\n  return db.insert(validated)\n})` },
  { name: "Database", icon: "🗄️", desc: "Structures your data", detail: "Designs schemas, migrations, indexes, and relationships for optimal performance.", example: `CREATE TABLE projects (\n  id UUID PRIMARY KEY,\n  user_id UUID REFERENCES users(id),\n  status TEXT DEFAULT 'draft'\n);` },
  { name: "Auth", icon: "🔐", desc: "Secures user access", detail: "Implements authentication flows, JWT tokens, role-based access, and session management.", example: `{\n  "provider": "email+OAuth",\n  "roles": ["user", "admin"],\n  "session": "httpOnly cookie"\n}` },
  { name: "Payment", icon: "💳", desc: "Handles transactions", detail: "Integrates Stripe checkout, webhooks, subscription management, and invoice generation.", example: `const session = await stripe.checkout.create({\n  mode: "payment",\n  line_items: [{ price: "price_xxx" }]\n})` },
  { name: "QA", icon: "🧪", desc: "Tests everything", detail: "Runs unit tests, integration tests, accessibility checks, and performance audits.", example: `✓ 47 tests passed\n✓ Lighthouse: 96/100\n✓ a11y: 0 violations\n✓ Bundle: 142kb gzipped` },
  { name: "Deployment", icon: "🚀", desc: "Ships it live", detail: "Pushes to GitHub, deploys to Vercel, configures CI/CD, and sets up monitoring.", example: `{\n  "repo": "github.com/you/app",\n  "url": "app.vercel.app",\n  "ci": "GitHub Actions",\n  "status": "live ✓"\n}` },
];

const timelineNodes = [
  { icon: "📋", name: "PM", output: "Features, user stories, scope" },
  { icon: "🎨", name: "Design", output: "Components, layout, theme" },
  { icon: "🖥️", name: "Frontend", output: "React + Tailwind code" },
  { icon: "⚙️", name: "Backend", output: "API routes, logic" },
  { icon: "🗄️", name: "Database", output: "Schema, migrations" },
  { icon: "🔐", name: "Auth", output: "Login, roles, sessions" },
  { icon: "💳", name: "Payment", output: "Stripe, webhooks" },
  { icon: "🧪", name: "QA", output: "Tests, audits" },
  { icon: "🚀", name: "Deploy", output: "GitHub, Vercel, live URL" },
];

/* ─── Particle Canvas ─── */
const ParticleField = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const particles: { x: number; y: number; vx: number; vy: number; size: number; color: string; alpha: number }[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Create particles
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.3 + Math.sin(i * 0.1) * 0.2,
        size: Math.random() * 2 + 0.5,
        color: Math.random() > 0.3 ? "#00ff88" : "#ffffff",
        alpha: Math.random() * 0.6 + 0.1,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const time = Date.now() * 0.001;

      particles.forEach((p) => {
        p.x += p.vx + Math.sin(time + p.y * 0.01) * 0.3;
        p.y += p.vy + Math.cos(time + p.x * 0.01) * 0.1;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha * (0.5 + Math.sin(time * 2 + p.x * 0.01) * 0.5);
        ctx.fill();
      });

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-[1] pointer-events-none" />;
};

/* ─── Floating Geometric Shapes ─── */
const FloatingShapes = () => (
  <div className="fixed inset-0 z-[1] pointer-events-none overflow-hidden">
    {/* Wireframe cube */}
    <motion.div
      className="absolute"
      style={{ left: "80%", top: "25%", width: 60, height: 60, border: "1px solid rgba(0,255,136,0.12)", borderRadius: 4 }}
      animate={{ rotate: 360, y: [0, -30, 0] }}
      transition={{ rotate: { duration: 25, repeat: Infinity, ease: "linear" }, y: { duration: 8, repeat: Infinity, ease: "easeInOut" } }}
    />
    {/* Ring */}
    <motion.div
      className="absolute"
      style={{ left: "12%", top: "60%", width: 80, height: 80, border: "1px solid rgba(0,255,136,0.08)", borderRadius: "50%" }}
      animate={{ rotate: -360, scale: [1, 1.15, 1] }}
      transition={{ rotate: { duration: 30, repeat: Infinity, ease: "linear" }, scale: { duration: 6, repeat: Infinity, ease: "easeInOut" } }}
    />
    {/* Small cube */}
    <motion.div
      className="absolute"
      style={{ left: "65%", top: "70%", width: 35, height: 35, border: "1px solid rgba(0,255,136,0.1)", borderRadius: 2 }}
      animate={{ rotate: 180, x: [0, 20, 0] }}
      transition={{ rotate: { duration: 18, repeat: Infinity, ease: "linear" }, x: { duration: 10, repeat: Infinity, ease: "easeInOut" } }}
    />
    {/* Ring top */}
    <motion.div
      className="absolute"
      style={{ left: "30%", top: "15%", width: 50, height: 50, border: "1px solid rgba(0,255,136,0.06)", borderRadius: "50%" }}
      animate={{ rotate: 360 }}
      transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
    />
  </div>
);

/* ─── Floating Orb ─── */
const FloatingOrb = ({ delay, x, y, size }: { delay: number; x: string; y: string; size: number }) => (
  <motion.div
    className="absolute rounded-full pointer-events-none z-[1]"
    style={{
      width: size, height: size, left: x, top: y,
      background: "radial-gradient(circle, hsla(152, 100%, 50%, 0.15) 0%, transparent 70%)",
      filter: "blur(40px)",
    }}
    animate={{ x: [0, 60, -40, 20, 0], y: [0, -50, 30, -20, 0], scale: [1, 1.3, 0.9, 1.1, 1] }}
    transition={{ duration: 20, repeat: Infinity, delay, ease: "easeInOut" }}
  />
);

/* ─── Section wrapper ─── */
const FadeSection = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.section>
  );
};

/* ─── Typewriter ─── */
const Typewriter = ({ text, speed = 40 }: { text: string; speed?: number }) => {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    let i = 0;
    setDisplayed("");
    setDone(false);
    const interval = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(interval);
        setDone(true);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);

  return (
    <span>
      {displayed}
      {!done && <span className="animate-pulse text-primary">|</span>}
    </span>
  );
};

/* ─── Ripple Button Wrapper ─── */
const RippleButton = ({ children, className = "", ...props }: React.ComponentProps<typeof Button>) => {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setRipples((prev) => [...prev, { id, x, y }]);
    setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 600);
    props.onClick?.(e);
  };

  return (
    <Button {...props} className={`relative overflow-hidden ${className}`} onClick={handleClick}>
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="absolute rounded-full bg-white/30 animate-[rippleOut_0.6s_ease-out_forwards] pointer-events-none"
          style={{ left: r.x - 20, top: r.y - 20, width: 40, height: 40 }}
        />
      ))}
    </Button>
  );
};

/* ─── Agent Card with VFX ─── */
const AgentCard = ({ agent, index, onClick }: { agent: (typeof agents)[0]; index: number; onClick: () => void }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [burst, setBurst] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const x = ((e.clientY - cy) / (rect.height / 2)) * 2;
    const y = ((e.clientX - cx) / (rect.width / 2)) * -2;
    setTilt({ x, y });
  };

  const handleClick = () => {
    setBurst(true);
    setTimeout(() => setBurst(false), 500);
    onClick();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateX: 10 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      onClick={handleClick}
      className="group cursor-pointer rounded-2xl bg-white/[0.03] backdrop-blur-md p-6 transition-all duration-200 hover:translate-y-[-8px] hover:scale-[1.02] hover:shadow-[0_8px_40px_rgba(0,255,136,0.15)] min-h-[140px] relative overflow-hidden agent-card-border"
      style={{
        transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: "transform 0.2s ease-out",
      }}
    >
      {/* Particle burst */}
      {burst && (
        <div className="absolute inset-0 z-20 pointer-events-none">
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={i}
              className="absolute w-1.5 h-1.5 rounded-full bg-primary animate-[particleBurst_0.5s_ease-out_forwards]"
              style={{
                left: "50%", top: "50%",
                transform: `rotate(${i * 45}deg)`,
                animationDelay: `${i * 0.02}s`,
              }}
            />
          ))}
        </div>
      )}
      {/* Ripple on click */}
      {burst && (
        <div className="absolute inset-0 z-10 pointer-events-none">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-0 h-0 rounded-full bg-primary/10 animate-[rippleOut_0.6s_ease-out_forwards]" />
        </div>
      )}
      <div className="text-[48px] mb-3 leading-none relative z-10">{agent.icon}</div>
      <h3 className="font-display font-semibold text-foreground mb-1 text-base relative z-10">{agent.name}</h3>
      <p className="text-sm text-muted-foreground relative z-10">{agent.desc}</p>
    </motion.div>
  );
};

/* ─── Custom Cursor ─── */
const CustomCursor = () => {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const move = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
    };
    const over = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      setHovering(!!(target.closest("button") || target.closest("a") || target.closest("[role='button']") || target.closest(".cursor-pointer")));
    };
    const leave = () => setVisible(false);

    window.addEventListener("mousemove", move);
    window.addEventListener("mouseover", over);
    window.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
      window.removeEventListener("mouseleave", leave);
    };
  }, []);

  // Hide on mobile/touch
  if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) return null;

  return (
    <motion.div
      className="fixed z-[9999] pointer-events-none rounded-full mix-blend-screen"
      style={{
        background: "radial-gradient(circle, rgba(0,255,136,0.8) 0%, rgba(0,255,136,0) 70%)",
      }}
      animate={{
        x: pos.x - (hovering ? 20 : 10),
        y: pos.y - (hovering ? 20 : 10),
        width: hovering ? 40 : 20,
        height: hovering ? 40 : 20,
        opacity: visible ? 1 : 0,
      }}
      transition={{ type: "spring", stiffness: 500, damping: 30, mass: 0.5 }}
    />
  );
};

/* ─── Loading Screen ─── */
const LoadingScreen = ({ onDone }: { onDone: () => void }) => {
  const [phase, setPhase] = useState(0);
  const [activeAgent, setActiveAgent] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 800);
    const t2 = setTimeout(() => setPhase(2), 2200);
    const t3 = setTimeout(() => onDone(), 3000);

    const agentInterval = setInterval(() => {
      setActiveAgent((prev) => (prev < 8 ? prev + 1 : prev));
    }, 180);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearInterval(agentInterval);
    };
  }, [onDone]);

  const loadingTexts = ["Initializing AgentSpark...", "Loading 9 agents...", "Ready."];

  return (
    <motion.div
      className="fixed inset-0 z-[10000] bg-background flex flex-col items-center justify-center gap-8"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex gap-3">
        {agents.map((a, i) => (
          <motion.span
            key={a.name}
            className="text-2xl"
            initial={{ opacity: 0.15, scale: 0.8 }}
            animate={i <= activeAgent ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.2 }}
          >
            {a.icon}
          </motion.span>
        ))}
      </div>
      <motion.p
        key={phase}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-mono text-sm text-primary tracking-wider"
      >
        {loadingTexts[phase]}
      </motion.p>
      <div className="w-48 h-0.5 bg-secondary rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-primary rounded-full"
          initial={{ width: "0%" }}
          animate={{ width: phase === 2 ? "100%" : phase === 1 ? "70%" : "30%" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
    </motion.div>
  );
};

/* ─── Parallax Hero Text ─── */
const ParallaxText = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      setOffset({
        x: (e.clientX - cx) * 0.015,
        y: (e.clientY - cy) * 0.015,
      });
    };
    window.addEventListener("mousemove", handleMouse);
    return () => window.removeEventListener("mousemove", handleMouse);
  }, []);

  return (
    <motion.div
      className={className}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: "spring", stiffness: 150, damping: 20 }}
    >
      {children}
    </motion.div>
  );
};

/* ─── Sparkle on timeline lines ─── */
const SparkleOnLine = ({ horizontal }: { horizontal: boolean }) => (
  <motion.div
    className="absolute rounded-full bg-primary"
    style={{ width: 4, height: 4, filter: "blur(1px)", boxShadow: "0 0 6px hsl(var(--primary))" }}
    animate={
      horizontal
        ? { left: ["0%", "100%"], opacity: [0, 1, 1, 0] }
        : { top: ["0%", "100%"], opacity: [0, 1, 1, 0] }
    }
    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
  />
);

/* ═══════════ MAIN COMPONENT ═══════════ */
const Index = () => {
  const navigate = useNavigate();
  const [selectedAgent, setSelectedAgent] = useState<(typeof agents)[0] | null>(null);
  const [loaded, setLoaded] = useState(() => {
    return sessionStorage.getItem("agentspark-loaded") === "true";
  });

  const handleLoadDone = useCallback(() => {
    setLoaded(true);
    sessionStorage.setItem("agentspark-loaded", "true");
  }, []);

  return (
    <>
      <AnimatePresence>{!loaded && <LoadingScreen onDone={handleLoadDone} />}</AnimatePresence>

      <CustomCursor />

      <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
        {/* Dynamic gradient mesh background */}
        <div className="fixed inset-0 pointer-events-none z-0 animate-[gradientMesh_20s_ease-in-out_infinite]" style={{
          background: "linear-gradient(135deg, #0a0a2a 0%, #000000 30%, #000000 50%, rgba(0,255,136,0.04) 100%)",
        }} />

        {/* Noise overlay */}
        <div className="fixed inset-0 pointer-events-none z-[2] opacity-[0.03]" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "128px 128px",
        }} />

        {/* Glowing grid */}
        <div className="fixed inset-0 pointer-events-none z-[1] opacity-[0.04]" style={{
          backgroundImage: "linear-gradient(hsl(var(--primary) / 0.15) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary) / 0.15) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          animation: "gridPulse 4s ease-in-out infinite",
        }} />

        <ParticleField />
        <FloatingShapes />
        <FloatingOrb delay={0} x="10%" y="20%" size={300} />
        <FloatingOrb delay={5} x="70%" y="15%" size={250} />
        <FloatingOrb delay={10} x="50%" y="60%" size={200} />
        <FloatingOrb delay={3} x="85%" y="70%" size={180} />

        {/* Nav */}
        <nav className="border-b border-border/30 backdrop-blur-md sticky top-0 z-50 bg-background/60">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="h-7 w-7 text-primary" />
              <span className="font-display text-xl font-bold text-foreground">AgentSpark</span>
            </div>
            <RippleButton
              className="bg-primary text-primary-foreground font-semibold hover:bg-primary/90 hover:shadow-[0_0_20px_hsl(var(--primary)/0.4)] transition-all duration-200 hover:scale-[1.02] min-h-[44px] px-6"
              onClick={() => navigate("/auth")}
            >
              Start Building
            </RippleButton>
          </div>
        </nav>

        {/* ═══════════ HERO ═══════════ */}
        <section className="relative z-10 pt-20 md:pt-32 pb-24">
          <div className="container mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 backdrop-blur px-5 py-2 mb-8"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              <span className="text-xs font-mono text-primary font-medium tracking-wider">
                9 AGENTS WORKING IN PARALLEL
              </span>
            </motion.div>

            <ParallaxText>
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.15 }}
                className="max-w-5xl mx-auto rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl shadow-2xl p-8 md:p-14 mb-10"
              >
                <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
                  <span className="text-foreground">9 AI Agents Work Together</span>
                  <br />
                  <span className="text-foreground">to Build Your Full-Stack App</span>
                  <br />
                  <span className="text-transparent bg-clip-text" style={{
                    backgroundImage: "linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(152, 71%, 40%) 50%, hsl(152, 80%, 70%) 100%)",
                  }}>
                    in Minutes
                  </span>
                </h1>

                <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto font-body leading-relaxed">
                  <Typewriter text="No coding. No monthly fees. One-time $49." speed={35} />
                  <br className="hidden sm:block" />
                  From idea to GitHub push in 30 seconds.
                </p>
              </motion.div>
            </ParallaxText>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <RippleButton
                className="relative bg-primary text-primary-foreground font-bold text-base px-10 py-6 rounded-xl hover:bg-primary/90 hover:shadow-[0_0_40px_hsl(var(--primary)/0.5)] transition-all duration-200 hover:scale-[1.02] min-h-[52px] group glow-button"
                onClick={() => navigate("/auth")}
              >
                <Rocket className="h-5 w-5 mr-2" />
                Start Building — Free Credit
              </RippleButton>
              <RippleButton
                variant="outline"
                className="border-white/20 text-muted-foreground hover:text-foreground hover:border-white/40 bg-transparent backdrop-blur text-base px-8 py-6 rounded-xl min-h-[52px] transition-all duration-200 hover:scale-[1.02]"
              >
                <Play className="h-4 w-4 mr-2" />
                Watch Demo (1 min)
              </RippleButton>
            </motion.div>
          </div>
        </section>

        {/* ═══════════ AGENTS GRID ═══════════ */}
        <FadeSection className="relative z-10 py-24">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4">
                Meet Your{" "}
                <span className="text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(135deg, hsl(var(--primary)), hsl(152, 71%, 40%))" }}>
                  AI Team
                </span>
              </h2>
              <p className="text-muted-foreground max-w-lg mx-auto text-lg">
                Each agent specializes in one part of the build process, working together seamlessly.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
              {agents.map((agent, i) => (
                <AgentCard key={agent.name} agent={agent} index={i} onClick={() => setSelectedAgent(agent)} />
              ))}
            </div>
          </div>
        </FadeSection>

        {/* Agent detail modal */}
        <Dialog open={!!selectedAgent} onOpenChange={(o) => !o && setSelectedAgent(null)}>
          <DialogContent className="bg-card border-border backdrop-blur-xl max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3 text-xl font-display">
                <span className="text-4xl">{selectedAgent?.icon}</span>
                {selectedAgent?.name}
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-base pt-2">
                {selectedAgent?.detail}
              </DialogDescription>
            </DialogHeader>
            <div className="mt-2">
              <p className="text-xs font-mono text-primary mb-2 uppercase tracking-wider">Example Output</p>
              <pre className="bg-background/60 border border-border rounded-lg p-4 text-sm font-mono text-muted-foreground overflow-x-auto whitespace-pre-wrap">
                {selectedAgent?.example}
              </pre>
            </div>
          </DialogContent>
        </Dialog>

        {/* ═══════════ WORKFLOW TIMELINE ═══════════ */}
        <FadeSection className="relative z-10 py-24 overflow-hidden">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4">
                How 9 Agents{" "}
                <span className="text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(135deg, hsl(var(--primary)), hsl(160, 80%, 50%))" }}>
                  Work Together
                </span>
              </h2>
              <p className="text-muted-foreground max-w-lg mx-auto text-lg">
                A seamless pipeline from idea to production.
              </p>
            </div>

            {/* Desktop horizontal */}
            <div className="hidden md:block">
              <div className="relative max-w-5xl mx-auto">
                <div className="absolute top-10 left-[5%] right-[5%] h-[2px] overflow-hidden">
                  <div className="h-full w-full rounded-full animate-[flowingGradient_3s_linear_infinite]" style={{
                    background: "linear-gradient(90deg, transparent, hsl(var(--primary)), hsl(180, 70%, 50%), hsl(var(--primary)), transparent)",
                    backgroundSize: "200% 100%",
                  }} />
                  <SparkleOnLine horizontal />
                </div>

                <div className="flex justify-between relative">
                  {timelineNodes.map((node, i) => (
                    <motion.div
                      key={node.name}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1, duration: 0.4 }}
                      className="group flex flex-col items-center relative"
                    >
                      <div className="w-20 h-20 rounded-full border border-border bg-white/[0.03] backdrop-blur flex items-center justify-center text-3xl transition-all duration-200 group-hover:scale-110 group-hover:border-primary/50 group-hover:shadow-[0_0_25px_hsl(var(--primary)/0.2)] timeline-node-pulse">
                        {node.icon}
                      </div>
                      <span className="mt-3 text-xs font-mono text-muted-foreground group-hover:text-foreground transition-colors">
                        {node.name}
                      </span>
                      <motion.div
                        className="absolute -bottom-14 left-1/2 -translate-x-1/2 pointer-events-none whitespace-nowrap"
                        initial={{ opacity: 0, y: -4 }}
                        whileHover={{ opacity: 1, y: 0 }}
                      >
                        <div className="bg-background/90 border border-border rounded-lg px-3 py-1.5 text-xs font-mono text-primary opacity-0 group-hover:opacity-100 transition-all duration-200 group-hover:translate-y-0 translate-y-[-4px]">
                          {node.output}
                        </div>
                      </motion.div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Mobile vertical */}
            <div className="md:hidden max-w-sm mx-auto">
              <div className="relative pl-12">
                <div className="absolute left-[19px] top-0 bottom-0 w-[2px] rounded-full overflow-hidden" style={{
                  background: "linear-gradient(180deg, transparent, hsl(var(--primary)) 20%, hsl(var(--primary)) 80%, transparent)",
                }}>
                  <SparkleOnLine horizontal={false} />
                </div>

                {timelineNodes.map((node, i) => (
                  <motion.div
                    key={node.name}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08, duration: 0.4 }}
                    className="flex items-center gap-4 mb-6 relative"
                  >
                    <div className="absolute left-[-12px] w-10 h-10 rounded-full border border-border bg-background flex items-center justify-center text-lg shrink-0 timeline-node-pulse">
                      {node.icon}
                    </div>
                    <div className="ml-4">
                      <span className="font-display font-semibold text-foreground text-sm">{node.name}</span>
                      <p className="text-xs text-muted-foreground">{node.output}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </FadeSection>

        {/* ═══════════ PRICING ═══════════ */}
        <FadeSection className="relative z-10 py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-md mx-auto rounded-3xl border border-primary/20 bg-white/[0.02] backdrop-blur-xl p-10 text-center relative overflow-hidden">
              <div className="absolute inset-0 pointer-events-none" style={{
                background: "radial-gradient(ellipse at top, hsl(var(--primary) / 0.06) 0%, transparent 60%)",
              }} />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-4 py-1.5 mb-6">
                  <span className="text-xs font-mono text-primary font-medium tracking-wider">LIFETIME ACCESS</span>
                </div>
                <div className="mb-3">
                  <span className="font-display text-7xl font-bold text-foreground">$49</span>
                </div>
                <p className="text-muted-foreground text-sm mb-8">One-time payment. No subscriptions. Ever.</p>
                <ul className="text-sm text-muted-foreground space-y-3 mb-10 text-left">
                  {["All 9 AI agents", "Unlimited projects", "Export source code", "GitHub + Vercel deploy", "Priority support", "Future updates included"].map((f, i) => (
                    <motion.li
                      key={f}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.06 }}
                      className="flex items-center gap-3"
                    >
                      <span className="text-primary text-sm">✦</span>
                      <span className="text-foreground/80">{f}</span>
                    </motion.li>
                  ))}
                </ul>
                <RippleButton
                  className="w-full bg-primary text-primary-foreground font-bold text-base py-6 rounded-xl hover:bg-primary/90 hover:shadow-[0_0_40px_hsl(var(--primary)/0.5)] transition-all duration-200 hover:scale-[1.02] min-h-[52px] glow-button"
                  onClick={() => navigate("/auth")}
                >
                  Start Building Now
                </RippleButton>
              </div>
            </div>
          </div>
        </FadeSection>

        {/* Footer */}
        <footer className="relative z-10 border-t border-border/30 py-8">
          <div className="container mx-auto px-4 text-center text-sm text-muted-foreground font-mono">
            © 2026 AgentSpark. Build faster with AI.
          </div>
        </footer>

        {/* Global keyframe styles */}
        <style>{`
          @keyframes gradientMesh {
            0%, 100% { background-position: 0% 50%; opacity: 0.8; }
            25% { background: linear-gradient(135deg, #0a0015 0%, #000000 40%, rgba(0,255,136,0.05) 100%); }
            50% { background: linear-gradient(135deg, #000000 0%, #000508 40%, rgba(0,255,136,0.03) 100%); opacity: 1; }
            75% { background: linear-gradient(135deg, #050a0a 0%, #000000 40%, rgba(0,200,100,0.04) 100%); }
          }
          @keyframes gridPulse {
            0%, 100% { opacity: 0.03; }
            50% { opacity: 0.06; }
          }
          @keyframes flowingGradient {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
          @keyframes rippleOut {
            0% { transform: scale(0); opacity: 0.5; }
            100% { transform: scale(8); opacity: 0; width: 40px; height: 40px; }
          }
          @keyframes particleBurst {
            0% { transform: rotate(var(--angle, 0deg)) translateX(0); opacity: 1; }
            100% { transform: rotate(var(--angle, 0deg)) translateX(60px); opacity: 0; }
          }
          .agent-card-border {
            border: 1px solid rgba(255,255,255,0.1);
            animation: neonBorderCycle 3s ease-in-out infinite;
          }
          .agent-card-border:hover {
            border-color: hsl(var(--primary));
          }
          @keyframes neonBorderCycle {
            0%, 100% { border-color: rgba(0,255,136,0.15); }
            50% { border-color: rgba(0,204,102,0.25); }
          }
          .glow-button {
            animation: glowPulse 2s ease-in-out infinite;
          }
          @keyframes glowPulse {
            0%, 100% { box-shadow: 0 0 15px hsl(var(--primary) / 0.2); }
            50% { box-shadow: 0 0 25px hsl(var(--primary) / 0.35); }
          }
          .timeline-node-pulse {
            animation: nodePulse 3s ease-in-out infinite;
          }
          @keyframes nodePulse {
            0%, 100% { box-shadow: 0 0 0 0 hsl(var(--primary) / 0); }
            50% { box-shadow: 0 0 12px 2px hsl(var(--primary) / 0.12); }
          }
        `}</style>
      </div>
    </>
  );
};

export default Index;
