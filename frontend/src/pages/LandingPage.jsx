import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

/* ─── Animated 3‑D tooth canvas ────────────────────────────────────────── */
function ToothCanvas() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animId;
        let t = 0;

        const resize = () => {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        // Floating particles
        const particles = Array.from({ length: 80 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: Math.random() * 2 + 0.5,
            dx: (Math.random() - 0.5) * 0.4,
            dy: (Math.random() - 0.5) * 0.4,
            alpha: Math.random() * 0.5 + 0.1,
            hue: Math.random() > 0.5 ? 199 : 262,
        }));

        // Grid lines data
        const gridLines = 12;

        function drawGrid() {
            ctx.save();
            const w = canvas.width;
            const h = canvas.height;
            for (let i = 0; i <= gridLines; i++) {
                const x = (w / gridLines) * i;
                const y = (h / gridLines) * i;
                const wave = Math.sin(t * 0.8 + i * 0.3) * 12;
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x + wave, h);
                ctx.strokeStyle = `rgba(14,165,233,0.04)`;
                ctx.lineWidth = 1;
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(w, y + wave);
                ctx.strokeStyle = `rgba(124,58,237,0.04)`;
                ctx.lineWidth = 1;
                ctx.stroke();
            }
            ctx.restore();
        }

        function drawRings() {
            const cx = canvas.width * 0.72;
            const cy = canvas.height * 0.42;
            for (let i = 3; i >= 1; i--) {
                const r = 90 + i * 55 + Math.sin(t * 0.5 + i) * 10;
                const alpha = 0.03 + 0.015 * i;
                ctx.beginPath();
                ctx.arc(cx, cy, r, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(14,165,233,${alpha})`;
                ctx.lineWidth = 1.5;
                ctx.stroke();
            }
        }

        function drawTooth(cx, cy, scale) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(scale, scale);

            const grd = ctx.createRadialGradient(-18, -30, 5, 0, -10, 80);
            grd.addColorStop(0, 'rgba(99,210,255,0.85)');
            grd.addColorStop(0.4, 'rgba(14,165,233,0.6)');
            grd.addColorStop(1, 'rgba(124,58,237,0.3)');

            // tooth shape
            ctx.beginPath();
            ctx.moveTo(0, -60);
            ctx.bezierCurveTo(30, -70, 55, -50, 50, -10);
            ctx.bezierCurveTo(55, 20, 35, 40, 20, 75);
            ctx.lineTo(-20, 75);
            ctx.bezierCurveTo(-35, 40, -55, 20, -50, -10);
            ctx.bezierCurveTo(-55, -50, -30, -70, 0, -60);
            ctx.closePath();

            ctx.fillStyle = grd;
            ctx.fill();

            // inner shine
            const shine = ctx.createLinearGradient(-20, -55, 10, 0);
            shine.addColorStop(0, 'rgba(255,255,255,0.25)');
            shine.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = shine;
            ctx.fill();

            // outline
            ctx.strokeStyle = 'rgba(99,210,255,0.6)';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.restore();
        }

        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            t += 0.016;

            drawGrid();
            drawRings();

            // Main tooth
            const floatY = Math.sin(t * 0.8) * 12;
            const cx = canvas.width * 0.72;
            const cy = canvas.height * 0.44 + floatY;
            drawTooth(cx, cy, 1.1);

            // Ghost teeth
            drawTooth(canvas.width * 0.15, canvas.height * 0.3 + Math.sin(t * 0.6 + 1) * 8, 0.45);
            drawTooth(canvas.width * 0.88, canvas.height * 0.72 + Math.sin(t * 0.7 + 2) * 6, 0.35);

            // Particles
            particles.forEach(p => {
                p.x += p.dx;
                p.y += p.dy;
                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width) p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `hsla(${p.hue},90%,70%,${p.alpha})`;
                ctx.fill();
            });

            // AI scan line
            const scanY = ((Math.sin(t * 0.5) + 1) / 2) * canvas.height;
            const scanGrd = ctx.createLinearGradient(0, scanY - 2, 0, scanY + 2);
            scanGrd.addColorStop(0, 'rgba(14,165,233,0)');
            scanGrd.addColorStop(0.5, 'rgba(14,165,233,0.15)');
            scanGrd.addColorStop(1, 'rgba(14,165,233,0)');
            ctx.fillStyle = scanGrd;
            ctx.fillRect(0, scanY - 2, canvas.width, 4);

            animId = requestAnimationFrame(draw);
        }

        draw();
        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener('resize', resize);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
            style={{ pointerEvents: 'none' }}
        />
    );
}

/* ─── Feature card ─────────────────────────────────────────────────────── */
function FeatureCard({ icon, title, desc, delay }) {
    return (
        <div
            className="feature-card group"
            style={{ animationDelay: `${delay}ms` }}
        >
            <div className="feature-icon-wrap">{icon}</div>
            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors duration-300">{title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
        </div>
    );
}

/* ─── Stat bubble ──────────────────────────────────────────────────────── */
function StatBubble({ value, label, color }) {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let start = 0;
        const end = parseInt(value);
        if (start === end) return;
        const timer = setInterval(() => {
            start += Math.ceil(end / 50);
            if (start >= end) { setCount(end); clearInterval(timer); } else setCount(start);
        }, 30);
        return () => clearInterval(timer);
    }, [value]);

    return (
        <div className="stat-bubble" style={{ '--accent': color }}>
            <div className="stat-value" style={{ color }}>{count}{value.includes('%') ? '%' : '+'}</div>
            <div className="stat-label">{label}</div>
        </div>
    );
}

/* ─── Main LandingPage ─────────────────────────────────────────────────── */
export default function LandingPage() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const features = [
        {
            icon: (
                <svg className="w-7 h-7 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                        d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
            ),
            title: 'AI Dental Diagnostics',
            desc: 'Multi-condition detection engine analyzes X-rays and oral images with 94%+ accuracy using our MC-DDE pipeline.',
            delay: 0,
        },
        {
            icon: (
                <svg className="w-7 h-7 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            ),
            title: 'Smart Appointments',
            desc: 'Real-time availability, automatic reminders, and intelligent slot management for patients and doctors.',
            delay: 100,
        },
        {
            icon: (
                <svg className="w-7 h-7 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            ),
            title: 'Digital Prescriptions',
            desc: 'Doctors issue tamper-proof digital prescriptions linked to patient records, instantly accessible anywhere.',
            delay: 200,
        },
        {
            icon: (
                <svg className="w-7 h-7 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                        d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
            ),
            title: 'E-Payment & Pharmacy',
            desc: 'Stripe-powered secure payment gateway with integrated pharmacy ordering and delivery tracking.',
            delay: 300,
        },
        {
            icon: (
                <svg className="w-7 h-7 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
            ),
            title: 'Real-time Alerts',
            desc: 'Emergency contact system with instant in-app and email notifications for critical health events.',
            delay: 400,
        },
        {
            icon: (
                <svg className="w-7 h-7 text-cyan-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            ),
            title: 'Predictive Analytics',
            desc: 'Disease progression simulation and trend analysis powered by aggregated patient feedback data.',
            delay: 500,
        },
    ];

    return (
        <>
            {/* ─── Inline styles for landing-only classes ─── */}
            <style>{`
        .landing-page { background: #020817; color: #f1f5f9; font-family: 'Inter', sans-serif; overflow-x: hidden; }
        
        /* Navbar */
        .landing-nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          padding: 1rem 2rem;
          transition: all 0.4s ease;
        }
        .landing-nav.scrolled {
          background: rgba(2,8,23,0.85);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.07);
          padding: 0.6rem 2rem;
        }
        .nav-inner { max-width: 1200px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; }
        .nav-logo { display: flex; align-items: center; gap: 0.6rem; text-decoration: none; }
        .nav-logo-icon {
          width: 40px; height: 40px; border-radius: 12px;
          background: linear-gradient(135deg, #0ea5e9, #7c3aed);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 0 20px rgba(14,165,233,0.4);
        }
        .nav-logo-text { font-size: 1.3rem; font-weight: 800; background: linear-gradient(135deg, #38bdf8, #a78bfa); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .nav-links { display: flex; align-items: center; gap: 1rem; }
        .nav-link { color: #94a3b8; font-size: 0.9rem; font-weight: 500; text-decoration: none; padding: 0.4rem 0.8rem; border-radius: 8px; transition: all 0.2s; }
        .nav-link:hover { color: #fff; background: rgba(255,255,255,0.07); }
        .nav-btn-login {
          color: #38bdf8; border: 1px solid rgba(56,189,248,0.35); border-radius: 10px;
          padding: 0.45rem 1.1rem; font-size: 0.9rem; font-weight: 600;
          text-decoration: none; transition: all 0.25s;
          background: rgba(14,165,233,0.08);
        }
        .nav-btn-login:hover { background: rgba(14,165,233,0.2); border-color: rgba(56,189,248,0.6); color: #fff; }
        .nav-btn-signup {
          background: linear-gradient(135deg, #0ea5e9, #7c3aed);
          color: #fff; border-radius: 10px; padding: 0.45rem 1.2rem;
          font-size: 0.9rem; font-weight: 600; text-decoration: none;
          transition: all 0.25s; box-shadow: 0 4px 14px rgba(14,165,233,0.35);
        }
        .nav-btn-signup:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(14,165,233,0.5); }

        /* Hero */
        .hero-section {
          position: relative; min-height: 100vh;
          display: flex; align-items: center;
          padding: 7rem 2rem 4rem;
        }
        .hero-inner { max-width: 1200px; margin: 0 auto; width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; align-items: center; }
        @media (max-width: 768px) { .hero-inner { grid-template-columns: 1fr; } .hero-canvas-wrap { height: 300px; } }
        
        .hero-badge {
          display: inline-flex; align-items: center; gap: 0.5rem;
          background: rgba(14,165,233,0.1); border: 1px solid rgba(14,165,233,0.25);
          border-radius: 999px; padding: 0.35rem 1rem; font-size: 0.78rem;
          color: #38bdf8; font-weight: 600; margin-bottom: 1.5rem;
          animation: fadeInUp 0.6s ease-out forwards;
        }
        .badge-dot { width: 6px; height: 6px; border-radius: 50%; background: #10b981; box-shadow: 0 0 6px #10b981; animation: pulse 2s infinite; }
        
        .hero-title {
          font-size: clamp(2.6rem, 5vw, 4.2rem);
          font-weight: 900; line-height: 1.08; letter-spacing: -0.02em;
          color: #f1f5f9; margin-bottom: 1.4rem;
          animation: fadeInUp 0.6s 0.1s ease-out both;
        }
        .hero-title-accent {
          background: linear-gradient(135deg, #38bdf8 0%, #818cf8 50%, #c084fc 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          display: block;
        }
        .hero-desc {
          font-size: 1.08rem; color: #94a3b8; line-height: 1.75;
          margin-bottom: 2.2rem; max-width: 480px;
          animation: fadeInUp 0.6s 0.2s ease-out both;
        }
        .hero-cta-group { display: flex; gap: 1rem; flex-wrap: wrap; animation: fadeInUp 0.6s 0.3s ease-out both; }
        .cta-primary {
          display: inline-flex; align-items: center; gap: 0.6rem;
          background: linear-gradient(135deg, #0ea5e9, #7c3aed);
          color: #fff; padding: 0.85rem 2rem; border-radius: 14px;
          font-weight: 700; font-size: 1rem; text-decoration: none;
          box-shadow: 0 8px 24px rgba(14,165,233,0.4);
          transition: all 0.3s; position: relative; overflow: hidden;
        }
        .cta-primary::before {
          content: ''; position: absolute; inset: 0;
          background: linear-gradient(135deg, #38bdf8, #a78bfa);
          opacity: 0; transition: opacity 0.3s;
        }
        .cta-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(14,165,233,0.55); }
        .cta-primary:hover::before { opacity: 1; }
        .cta-primary span { position: relative; }
        .cta-secondary {
          display: inline-flex; align-items: center; gap: 0.6rem;
          background: rgba(255,255,255,0.06); color: #e2e8f0;
          padding: 0.85rem 1.8rem; border-radius: 14px;
          font-weight: 600; font-size: 1rem; text-decoration: none;
          border: 1px solid rgba(255,255,255,0.12);
          transition: all 0.3s;
        }
        .cta-secondary:hover { background: rgba(255,255,255,0.1); border-color: rgba(255,255,255,0.25); transform: translateY(-2px); }

        /* Canvas wrap */
        .hero-canvas-wrap {
          position: relative; height: 520px;
          border-radius: 24px; overflow: hidden;
          background: radial-gradient(ellipse at 60% 40%, rgba(14,165,233,0.08) 0%, rgba(124,58,237,0.06) 50%, transparent 80%);
          border: 1px solid rgba(255,255,255,0.06);
          animation: fadeInRight 0.8s 0.2s ease-out both;
        }
        /* floating HUD card */
        .hud-card {
          position: absolute; background: rgba(2,8,23,0.75);
          backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 16px; padding: 0.9rem 1.2rem;
          color: #f1f5f9; font-size: 0.8rem; pointer-events: none;
        }
        .hud-card.top-left { top: 24px; left: 24px; }
        .hud-card.bottom-right { bottom: 24px; right: 24px; min-width: 160px; }
        .hud-row { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem; }
        .hud-dot { width: 8px; height: 8px; border-radius: 50%; }
        .hud-bar { height: 4px; border-radius: 2px; background: rgba(255,255,255,0.08); margin-top: 6px; overflow: hidden; }
        .hud-bar-fill { height: 100%; border-radius: 2px; background: linear-gradient(90deg, #0ea5e9, #7c3aed); animation: fillBar 2.5s ease-out forwards; }
        @keyframes fillBar { from { width: 0; } to { width: 94%; } }

        /* Stats section */
        .stats-section { padding: 4rem 2rem; }
        .stats-inner { max-width: 1000px; margin: 0 auto; display: flex; justify-content: center; gap: 2.5rem; flex-wrap: wrap; }
        .stat-bubble {
          text-align: center; padding: 1.8rem 2.2rem;
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px; min-width: 160px;
          transition: all 0.3s; cursor: default;
          position: relative; overflow: hidden;
        }
        .stat-bubble::before {
          content: ''; position: absolute; inset: 0; opacity: 0;
          background: radial-gradient(circle at 50% 0%, var(--accent, #0ea5e9) 0%, transparent 70%);
          opacity: 0.05; transition: opacity 0.3s;
        }
        .stat-bubble:hover { transform: translateY(-4px); border-color: rgba(255,255,255,0.15); }
        .stat-bubble:hover::before { opacity: 0.12; }
        .stat-value { font-size: 2.6rem; font-weight: 900; letter-spacing: -0.03em; }
        .stat-label { font-size: 0.82rem; color: #64748b; margin-top: 0.3rem; font-weight: 500; }

        /* Features section */
        .features-section { padding: 5rem 2rem; }
        .section-label {
          display: inline-block; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.12em;
          text-transform: uppercase; color: #38bdf8;
          background: rgba(14,165,233,0.1); border: 1px solid rgba(14,165,233,0.2);
          padding: 0.3rem 0.9rem; border-radius: 999px; margin-bottom: 1rem;
        }
        .section-title {
          font-size: clamp(1.8rem, 3vw, 2.6rem); font-weight: 800;
          color: #f1f5f9; letter-spacing: -0.02em; margin-bottom: 0.6rem;
        }
        .section-sub { color: #64748b; font-size: 1rem; max-width: 520px; line-height: 1.7; }
        .features-grid {
          max-width: 1200px; margin: 3rem auto 0;
          display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.5rem;
        }
        .feature-card {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px; padding: 1.8rem; cursor: default;
          transition: all 0.35s; animation: fadeInUp 0.6s ease-out both;
          position: relative; overflow: hidden;
        }
        .feature-card::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(14,165,233,0.4), transparent);
          opacity: 0; transition: opacity 0.3s;
        }
        .feature-card:hover { transform: translateY(-6px); border-color: rgba(255,255,255,0.14); background: rgba(255,255,255,0.05); box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
        .feature-card:hover::before { opacity: 1; }
        .feature-icon-wrap {
          width: 52px; height: 52px; border-radius: 14px;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 1.1rem; transition: all 0.3s;
        }
        .feature-card:hover .feature-icon-wrap { background: rgba(14,165,233,0.1); border-color: rgba(14,165,233,0.25); transform: scale(1.08) rotate(-3deg); }

        /* How it works */
        .hiw-section { padding: 5rem 2rem; position: relative; }
        .hiw-inner { max-width: 1000px; margin: 0 auto; }
        .hiw-steps { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1.5rem; margin-top: 3rem; }
        .hiw-step {
          text-align: center; padding: 2rem 1.5rem;
          background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px; transition: all 0.3s; position: relative;
        }
        .hiw-step:hover { transform: translateY(-4px); border-color: rgba(14,165,233,0.3); }
        .hiw-num {
          width: 48px; height: 48px; border-radius: 50%; margin: 0 auto 1.2rem;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.1rem; font-weight: 800;
          background: linear-gradient(135deg, rgba(14,165,233,0.2), rgba(124,58,237,0.2));
          border: 1px solid rgba(14,165,233,0.3); color: #38bdf8;
        }
        .hiw-step h4 { font-size: 0.95rem; font-weight: 700; color: #e2e8f0; margin-bottom: 0.5rem; }
        .hiw-step p { font-size: 0.82rem; color: #64748b; line-height: 1.6; }

        /* CTA section */
        .cta-section {
          padding: 6rem 2rem; text-align: center;
          background: radial-gradient(ellipse at 50% 0%, rgba(14,165,233,0.1) 0%, transparent 60%);
        }
        .cta-inner { max-width: 700px; margin: 0 auto; }
        .cta-section h2 { font-size: clamp(2rem, 4vw, 3rem); font-weight: 900; letter-spacing: -0.02em; color: #f1f5f9; margin-bottom: 1.2rem; }
        .cta-section p { color: #94a3b8; font-size: 1.05rem; line-height: 1.7; margin-bottom: 2.5rem; }
        .cta-big {
          display: inline-flex; align-items: center; gap: 0.8rem;
          background: linear-gradient(135deg, #0ea5e9, #7c3aed);
          color: #fff; padding: 1.1rem 2.8rem; border-radius: 16px;
          font-weight: 800; font-size: 1.1rem; text-decoration: none;
          box-shadow: 0 12px 36px rgba(14,165,233,0.45);
          transition: all 0.3s;
        }
        .cta-big:hover { transform: translateY(-3px) scale(1.02); box-shadow: 0 18px 44px rgba(14,165,233,0.6); }

        /* Footer */
        .landing-footer {
          border-top: 1px solid rgba(255,255,255,0.06);
          padding: 2rem; text-align: center; color: #475569; font-size: 0.82rem;
        }
        .landing-footer a { color: #38bdf8; text-decoration: none; }

        /* Animations */
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInRight {
          from { opacity: 0; transform: translateX(40px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; } 50% { opacity: 0.4; }
        }

        /* Role badge row */
        .role-row { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 1.8rem; animation: fadeInUp 0.6s 0.4s ease-out both; }
        .role-badge {
          display: flex; align-items: center; gap: 0.4rem;
          font-size: 0.78rem; font-weight: 600;
          padding: 0.3rem 0.75rem; border-radius: 8px; border: 1px solid;
        }
        .role-patient { background: rgba(14,165,233,0.1); border-color: rgba(14,165,233,0.3); color: #38bdf8; }
        .role-doctor  { background: rgba(124,58,237,0.1); border-color: rgba(124,58,237,0.3); color: #a78bfa; }
        .role-admin   { background: rgba(16,185,129,0.1); border-color: rgba(16,185,129,0.3); color: #34d399; }
      `}</style>

            <div className="landing-page">
                {/* ── Navbar ── */}
                <nav className={`landing-nav ${scrolled ? 'scrolled' : ''}`}>
                    <div className="nav-inner">
                        <Link to="/" className="nav-logo">
                            <div className="nav-logo-icon">
                                <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                            </div>
                            <span className="nav-logo-text">DentAI</span>
                        </Link>
                        <div className="nav-links">
                            <a href="#features" className="nav-link">Features</a>
                            <a href="#how-it-works" className="nav-link">How It Works</a>
                            <Link to="/login" className="nav-btn-login">Sign In</Link>
                            <Link to="/register" className="nav-btn-signup">Get Started</Link>
                        </div>
                    </div>
                </nav>

                {/* ── Hero ── */}
                <section className="hero-section">
                    <div className="hero-inner">
                        {/* Left copy */}
                        <div>
                            <div className="hero-badge">
                                <span className="badge-dot" />
                                Powered by AI · MC-DDE Engine
                            </div>
                            <h1 className="hero-title">
                                The Future of
                                <span className="hero-title-accent">Dental Care</span>
                                Is Here.
                            </h1>
                            <p className="hero-desc">
                                DentAI combines cutting-edge artificial intelligence with comprehensive dental management.
                                From AI-powered diagnostics to seamless appointments and prescriptions — all in one secure platform.
                            </p>
                            <div className="hero-cta-group">
                                <Link to="/register" className="cta-primary">
                                    <span>Start for Free</span>
                                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                    </svg>
                                </Link>
                                <Link to="/login" className="cta-secondary">
                                    Sign In
                                </Link>
                            </div>
                            <div className="role-row">
                                <span className="role-badge role-patient">
                                    <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><circle cx="10" cy="7" r="4" /><path d="M2 18c0-4 3.6-7 8-7s8 3 8 7" /></svg>
                                    For Patients
                                </span>
                                <span className="role-badge role-doctor">
                                    <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path d="M9 12H7v2H5v-2H3v-2h2V8h2v2h2v2zm7-1a4 4 0 11-8 0 4 4 0 018 0zM1 18a9 9 0 0118 0H1z" /></svg>
                                    For Doctors
                                </span>
                                <span className="role-badge role-admin">
                                    <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20"><path d="M11 17a1 1 0 11-2 0 1 1 0 012 0zm-1-3a6 6 0 100-12 6 6 0 000 12z" /></svg>
                                    For Admins
                                </span>
                            </div>
                        </div>

                        {/* Right: 3D Canvas */}
                        <div className="hero-canvas-wrap">
                            <ToothCanvas />

                            {/* HUD overlays */}
                            <div className="hud-card top-left">
                                <div className="hud-row">
                                    <div className="hud-dot" style={{ background: '#10b981' }} />
                                    <span style={{ color: '#94a3b8', fontSize: '0.72rem' }}>AI Scan Active</span>
                                </div>
                                <div style={{ color: '#38bdf8', fontWeight: 700, fontSize: '1.1rem', marginBottom: 2 }}>94.2%</div>
                                <div style={{ color: '#64748b', fontSize: '0.7rem' }}>Detection Accuracy</div>
                                <div className="hud-bar"><div className="hud-bar-fill" /></div>
                            </div>

                            <div className="hud-card bottom-right">
                                <div style={{ color: '#94a3b8', fontSize: '0.7rem', marginBottom: '0.4rem' }}>Conditions Detected</div>
                                {['Cavity', 'Plaque', 'Gingivitis'].map((c, i) => (
                                    <div key={c} className="hud-row" style={{ marginBottom: 2 }}>
                                        <div className="hud-dot" style={{ background: ['#10b981', '#f59e0b', '#ef4444'][i] }} />
                                        <span style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>{c}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Stats ── */}
                <section className="stats-section">
                    <div className="stats-inner">
                        <StatBubble value="94" label="AI Accuracy %" color="#38bdf8" />
                        <StatBubble value="12000" label="Scans Processed" color="#a78bfa" />
                        <StatBubble value="6" label="Active Modules" color="#34d399" />
                        <StatBubble value="99" label="Uptime %" color="#fb923c" />
                    </div>
                </section>

                {/* ── Features ── */}
                <section className="features-section" id="features">
                    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
                        <span className="section-label">Platform Features</span>
                        <h2 className="section-title">Everything You Need,<br />Powered by AI</h2>
                        <p className="section-sub">A complete dental ecosystem designed for the modern era — intelligent, secure, and beautifully simple.</p>
                    </div>
                    <div className="features-grid">
                        {features.map(f => (
                            <FeatureCard key={f.title} {...f} />
                        ))}
                    </div>
                </section>

                {/* ── How It Works ── */}
                <section className="hiw-section" id="how-it-works">
                    <div className="hiw-inner">
                        <div style={{ textAlign: 'center' }}>
                            <span className="section-label">How It Works</span>
                            <h2 className="section-title">From Sign-Up to Diagnosis<br />in Minutes</h2>
                        </div>
                        <div className="hiw-steps">
                            {[
                                { n: '01', title: 'Create Account', desc: 'Register as a Patient, Doctor, or Admin. Secure JWT authentication with role-based access.' },
                                { n: '02', title: 'Complete Profile', desc: 'Upload your profile photo to Firebase Storage and set your medical details.' },
                                { n: '03', title: 'Book Appointment', desc: 'Browse doctor availability and book a real-time slot with instant confirmation.' },
                                { n: '04', title: 'AI Diagnosis', desc: 'Upload dental images and let the MC-DDE pipeline detect conditions with confidence scores.' },
                                { n: '05', title: 'Get Prescription', desc: 'Doctors issue digital prescriptions directly tied to your diagnosis report.' },
                                { n: '06', title: 'Order & Pay', desc: 'Order medications from the pharmacy and pay securely via Stripe gateway.' },
                            ].map(step => (
                                <div key={step.n} className="hiw-step">
                                    <div className="hiw-num">{step.n}</div>
                                    <h4>{step.title}</h4>
                                    <p>{step.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── CTA Banner ── */}
                <section className="cta-section">
                    <div className="cta-inner">
                        <h2>Ready to Transform<br />Dental Care?</h2>
                        <p>
                            Join thousands of patients and healthcare professionals already using DentAI.
                            Your first AI diagnostic scan is completely free.
                        </p>
                        <Link to="/register" className="cta-big">
                            <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                            Get Started — It's Free
                        </Link>
                    </div>
                </section>

                {/* ── Footer ── */}
                <footer className="landing-footer">
                    <p>© 2025 DentAI · AI-Powered Dental Diagnostics Platform · Built with ❤️ by the Y2S2 Team</p>
                    <p style={{ marginTop: '0.4rem' }}>
                        <Link to="/login" style={{ color: '#38bdf8' }}>Sign In</Link>
                        {' · '}
                        <Link to="/register" style={{ color: '#38bdf8' }}>Register</Link>
                        {' · '}
                        <a href="#features" style={{ color: '#475569' }}>Features</a>
                    </p>
                </footer>
            </div>
        </>
    );
}
