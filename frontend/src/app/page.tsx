"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import ContactAmbientBg from "@/components/ContactAmbientBg";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

function ResnMetricDial({
  label,
  value,
  href,
}: {
  label: string;
  value: string | number;
  href: string;
}) {
  const dialRef = React.useRef<HTMLAnchorElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [displayValue, setDisplayValue] = useState<string>("0");

  // Detect when the dial enters the screen to trigger number animation
  useEffect(() => {
    const el = dialRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Smooth count-up animation for numbers (e.g., 1988, 225+, 9, 8)
  useEffect(() => {
    const raw = String(value);
    const match = raw.match(/^([^\d]*)(\d+)(.*)$/);

    if (!match) {
      setDisplayValue(raw);
      return;
    }

    const prefix = match[1] || "";
    const target = parseInt(match[2], 10);
    const suffix = match[3] || "";

    if (!inView) {
      setDisplayValue(`${prefix}0${suffix}`);
      return;
    }

    const duration = 1600;
    let startTime: number | null = null;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);

      setDisplayValue(`${prefix}${current}${suffix}`);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      }
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [value, inView]);

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!dialRef.current) return;
    const rect = dialRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = (e.clientX - centerX) * 0.14;
    const deltaY = (e.clientY - centerY) * 0.14;
    setOffset({ x: deltaX, y: deltaY });
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setOffset({ x: 0, y: 0 });
  };

  return (
    <a
      ref={dialRef}
      href={href}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center select-none cursor-pointer group"
    >
      {/* Magnetic Wrapper for Outer Ring */}
      <div
        style={{
          transform: `translate(${offset.x * 0.5}px, ${offset.y * 0.5}px)`,
        }}
        className="absolute inset-0 w-full h-full transition-transform duration-300 ease-out pointer-events-none"
      >
        {/* Continuously Auto-Rotating SVG Ring */}
        <svg
          viewBox="0 0 160 160"
          style={{
            animationDuration: hovered ? "3s" : "8s",
          }}
          className="w-full h-full animate-spin"
        >
          <circle
            cx="80"
            cy="80"
            r="75"
            fill="none"
            stroke="rgba(255, 255, 255, 0.22)"
            strokeWidth="1.2"
          />
          <circle
            cx="80"
            cy="80"
            r="75"
            fill="none"
            stroke={hovered ? "#fbbf24" : "#ffffff"}
            strokeWidth="2"
            strokeDasharray="250 220"
            strokeLinecap="round"
            className="transition-colors duration-300"
          />
        </svg>
      </div>

      {/* Inner Magnetic Circle */}
      <div
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${hovered ? 1.04 : 1})`,
        }}
        className="w-[122px] h-[122px] sm:w-[134px] sm:h-[134px] rounded-full border border-white/75 group-hover:border-amber-400 bg-slate-950/65 group-hover:bg-slate-900/90 backdrop-blur-md transition-all duration-300 ease-out flex flex-col items-center justify-center text-center px-3 shadow-[0_0_25px_rgba(0,0,0,0.6)]"
      >
        <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] text-amber-300 group-hover:text-amber-400 transition-colors leading-tight">
          {label}
        </span>
        <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-1 tabular-nums">
          {displayValue}
        </span>
      </div>
    </a>
  );
}

interface SiteSettings {
  hero_title: string;
  hero_subtitle: string;
  hero_image: string | null;
  founded_year: number;
  employee_count: string;
  office_address: string;
  contact_email: string;
  contact_phone: string;
}

interface HeroSlideItem {
  id: number;
  order: number;
  title: string;
  image: string;
}

interface ServiceItem {
  id: number;
  order: number;
  category: string;
  title: string;
  description: string;
  image: string | null;
  sister_concern_name: string;
  sister_concern_slug: string;
}

interface SisterConcernItem {
  id: number;
  order: number;
  name: string;
  slug: string;
  industry: string;
  short_description: string;
  logo: string | null;
}

interface AccoladeItem {
  id: number;
  order: number;
  award_type: string;
  title: string;
  description: string;
  certificate_image: string | null;
  sister_concern_name: string;
  sister_concern_slug: string;
}

interface GlobalPresenceItem {
  id: number;
  country_name: string;
  country_code: string;
  active_sectors: string;
  image: string | null;
  address: string;
  google_map_url: string | null;
}

interface HomepageData {
  settings: SiteSettings | null;
  metrics: {
    founded: number;
    employees: string;
    sister_concerns_count: number;
    services_count: number;
  };
  slides?: HeroSlideItem[];
  services: ServiceItem[];
  sister_concerns: SisterConcernItem[];
  accolades: AccoladeItem[];
  global_presence: GlobalPresenceItem[];
}

export default function HomePage() {
  const [data, setData] = useState<HomepageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedAccolade, setSelectedAccolade] = useState<AccoladeItem | null>(null);

  // Modal & Form State
  const [modalType, setModalType] = useState<"hire_worker" | "find_work" | null>(null);
  const [formState, setFormState] = useState({
    full_name: "",
    email: "",
    phone: "",
    company_or_trade: "",
    message: "",
  });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const defaultSlides = [
    {
      id: 1,
      title: "MATCO ENTERPRISE · Global Manpower & Recruitment",
      image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=80",
    },
    {
      id: 2,
      title: "Infrastructure, Bridges & River Bank Construction",
      image: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1600&q=80",
    },
    {
      id: 3,
      title: "Marine Logistics, Cargo Shipping & Dockyard Facilities",
      image: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1600&q=80",
    },
  ];

  const activeSlides = data?.slides && data.slides.length > 0 ? data.slides : defaultSlides;

  useEffect(() => {
    fetch(`${API_BASE}/api/homepage/`)
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        console.error("API Fetch Error:", err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % activeSlides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  const handleInquirySubmit = async (
    e: React.FormEvent,
    type: "general" | "hire_worker" | "find_work"
  ) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const formData = new FormData();
    formData.append("inquiry_type", type);
    formData.append("full_name", formState.full_name || "Website Visitor");
    formData.append("email", formState.email);
    formData.append("phone", formState.phone);
    formData.append("company_or_trade", formState.company_or_trade);
    formData.append("message", formState.message);
    if (cvFile && type === "find_work") {
      formData.append("cv_file", cvFile);
    }

    try {
      const res = await fetch(`${API_BASE}/api/inquiries/`, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        setFeedback("Thank you! Your submission has been received by MATCO ENTERPRISE.");
        setFormState({ full_name: "", email: "", phone: "", company_or_trade: "", message: "" });
        setCvFile(null);
        setTimeout(() => {
          setModalType(null);
          setFeedback(null);
        }, 2000);
      } else {
        setFeedback("Submission failed. Please check all required fields.");
      }
    } catch {
      setFeedback("Network error. Ensure the Python backend server is running.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <p className="text-lg tracking-widest uppercase animate-pulse">Loading MATCO ENTERPRISE...</p>
      </div>
    );
  }

  const settings = data?.settings;
  const metrics = data?.metrics;

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 font-sans selection:bg-slate-900 selection:text-white">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="w-full px-6 md:px-12 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <span className="text-lg sm:text-xl font-bold tracking-tight text-slate-950">
              MATCO ENTERPRISE
            </span>
            <span className="hidden sm:inline-block text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
              Est. {metrics?.founded || 1988}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#about" className="hover:text-slate-950 transition">About</a>
            <a href="#services" className="hover:text-slate-950 transition">Services</a>
            <a href="#accolades" className="hover:text-slate-950 transition">Accolades</a>
            <a href="#divisions" className="hover:text-slate-950 transition">Divisions</a>
            <a href="#presence" className="hover:text-slate-950 transition">Global Presence</a>
            <a href="#contact" className="hover:text-slate-950 transition">Contact</a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="#contact"
              className="px-4 sm:px-5 py-2 sm:py-2.5 text-sm font-medium bg-slate-950 text-white rounded-lg hover:bg-slate-800 transition"
            >
              Enquire
            </a>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              className="md:hidden p-2 rounded-lg border border-slate-300 text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Links */}
        {mobileMenuOpen && (
          <nav className="md:hidden bg-white border-b border-slate-200 px-6 py-4 flex flex-col gap-3 text-sm font-medium text-slate-700">
            <a href="#about" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-slate-950">About</a>
            <a href="#services" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-slate-950">Services</a>
            <a href="#accolades" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-slate-950">Accolades</a>
            <a href="#divisions" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-slate-950">Divisions</a>
            <a href="#presence" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-slate-950">Global Presence</a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-slate-950">Contact</a>
          </nav>
        )}
      </header>

      {/* Hero Section */}
      <section id="about" className="w-full px-6 md:px-12 pt-3 pb-12">
        <div className="max-w-5xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 mb-1">
            Est. {metrics?.founded || 1988} · Bangladesh
          </p>
         <h1 className="inline-block text-3xl sm:text-5xl font-bold tracking-tight text-slate-950 leading-[1.08] mb-2 pb-0.5 border-b-[3px] border-amber-500">
            {settings?.hero_title || "Welcome to Matco Enterprise"}
          </h1>
          
        </div>

        {/* Hero 3-Second Auto Slider (Full Width) */}
       <div className="mt-4 w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 h-[450px] sm:h-[650px] lg:h-[850px] relative group">
          {activeSlides.map((slide, index) => (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
              }`}
            >
              <img
                src={slide.image}
                alt={slide.title || "MATCO ENTERPRISE"}
                className="w-full h-full object-cover"
              />
              {slide.title && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent flex items-end p-6 sm:p-10">
                  <p className="text-white text-base sm:text-xl font-semibold tracking-wide">
                    {slide.title}
                  </p>
                </div>
              )}
            </div>
          ))}

          {/* Left / Right Arrows */}
          <button
            onClick={() =>
              setCurrentSlide((prev) => (prev - 1 + activeSlides.length) % activeSlides.length)
            }
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 text-white hover:bg-black/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
          >
            ‹
          </button>
          <button
            onClick={() => setCurrentSlide((prev) => (prev + 1) % activeSlides.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/40 text-white hover:bg-black/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
          >
            ›
          </button>

          {/* Bottom Indicator Dots */}
          <div className="absolute bottom-5 right-6 z-20 flex gap-2">
            {activeSlides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === currentSlide ? "w-6 bg-amber-400" : "w-2 bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Key Metrics Bar — Animated babul.gif Background & Auto-Rotating Dials */}
        <div
          style={{
            backgroundImage: "url('/babul.gif')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          className="relative mt-8 w-full rounded-2xl overflow-hidden border border-slate-800 py-7 sm:py-9 px-6 md:px-12 shadow-lg"
        >
          {/* Subtle Dark Overlay for Crisp Contrast */}
          <div className="absolute inset-0 bg-slate-950/45 pointer-events-none" />

          <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-6 place-items-center">
            <ResnMetricDial
              label="Founded"
              value={metrics?.founded || 1988}
              href="#about"
            />
            <ResnMetricDial
              label="Employees"
              value={metrics?.employees || "225+"}
              href="#presence"
            />
            <ResnMetricDial
              label="Sister Concerns"
              value={metrics?.sister_concerns_count || 9}
              href="#divisions"
            />
            <ResnMetricDial
              label="Services"
              value={metrics?.services_count || 8}
              href="#services"
            />
          </div>
        </div>
      </section>

      {/* Section 01 / Services */}
      <section id="services" className="w-full bg-slate-50 py-20 border-t border-slate-200">
        <div className="w-full px-6 md:px-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
            Section 01 / Services
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-2">Services</h2>
          <p className="text-slate-600 mt-3 max-w-2xl">
            MATCO ENTERPRISE offers a diverse range of services across multiple industries.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {data?.services.map((service) => (
              <div
                key={service.id}
                className="bg-white rounded-xl border border-slate-200 hover:border-slate-400 transition overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {service.image && (
                    <div className="w-full h-48 bg-slate-100 overflow-hidden border-b border-slate-100">
                      <img
                        src={service.image}
                        alt={service.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                  )}

                  <div className="p-6 pb-2">
                    <div className="text-xs font-mono font-semibold text-amber-600 mb-3">
                      {String(service.order).padStart(2, "0")} / {service.category}
                    </div>
                    <h3 className="text-xl font-bold text-slate-950 mb-2">{service.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{service.description}</p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-4 mt-4 border-t border-slate-100">
                  <Link
                    href={`/divisions/${service.sister_concern_slug}`}
                    className="text-xs font-semibold text-slate-900 hover:underline"
                  >
                    {service.sister_concern_name} →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 02 / Recognition */}
      <section id="accolades" className="w-full py-20 border-t border-slate-200">
        <div className="w-full px-6 md:px-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
            Section 02 / Recognition
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-2">Accolades</h2>
          <p className="text-slate-600 mt-3 max-w-2xl">
            Over the years, MATCO ENTERPRISE has received an array of accolades in various industries that reflect the quality of our services.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mt-12">
            {data?.accolades.map((acc) => (
              <div
                key={acc.id}
                onClick={() => acc.certificate_image && setSelectedAccolade(acc)}
                className={`rounded-xl border border-slate-200 bg-slate-50/50 overflow-hidden flex flex-col justify-between transition hover:border-slate-400 ${
                  acc.certificate_image ? "cursor-pointer group" : ""
                }`}
              >
                <div>
                  {acc.certificate_image && (
                    <div className="w-full h-56 bg-slate-100 overflow-hidden border-b border-slate-200 relative">
                      <img
                        src={acc.certificate_image}
                        alt={acc.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute bottom-3 right-3 text-xs bg-black/70 text-white px-2.5 py-1 rounded-md">
                        Click to view
                      </span>
                    </div>
                  )}

                  <div className="p-6 pb-3">
                    <span className="text-xs font-mono font-semibold text-amber-600">
                      {String(acc.order).padStart(2, "0")} / {acc.award_type}
                    </span>
                    <h3 className="text-lg font-bold text-slate-950 mt-2">{acc.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{acc.description}</p>
                  </div>
                </div>

                {acc.sister_concern_name && (
                  <div className="px-6 pb-6 pt-3 flex items-center justify-between">
                    {acc.sister_concern_slug ? (
                      <Link
                        href={`/divisions/${acc.sister_concern_slug}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs font-semibold text-slate-800 hover:underline"
                      >
                        {acc.sister_concern_name} →
                      </Link>
                    ) : (
                      <p className="text-xs font-semibold text-slate-800">{acc.sister_concern_name}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 03 / Sister Concerns */}
      <section id="divisions" className="w-full bg-slate-950 text-white py-20">
        <div className="w-full px-6 md:px-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            Section 03 / Group
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold mt-2">Sister Concerns</h2>
          <p className="text-slate-400 mt-3 max-w-2xl">
            Here at MATCO ENTERPRISE, we focus on a diverse array of markets focusing on innovation to unlock long-term value and drive economic growth.
          </p>

          <div className="divide-y divide-slate-800 mt-12 border-t border-b border-slate-800">
            {data?.sister_concerns.map((div) => (
              <div
                key={div.id}
                className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-900/60 px-4 transition rounded-lg"
              >
                <div className="flex items-baseline gap-6">
                  <span className="font-mono text-sm text-amber-400">
                    {String(div.order).padStart(2, "0")}
                  </span>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-slate-400 block">
                      {div.industry}
                    </span>
                    <h3 className="text-xl font-semibold text-white">{div.name}</h3>
                  </div>
                </div>

                <Link
                  href={`/divisions/${div.slug}`}
                  className="text-sm font-medium text-amber-400 hover:text-amber-300 transition"
                >
                  View service line →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 04 / Global Presence */}
      <section id="presence" className="w-full py-20 border-t border-slate-200">
        <div className="w-full px-6 md:px-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
            Section 04 / Presence
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 mt-2">Our Global Presence</h2>

          <div className="mt-10 rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 shadow-sm">
            <img
              src="/global-presence.jpg"
              alt="MATCO ENTERPRISE Global Presence"
              className="w-full h-auto object-contain"
            />
          </div>
        </div>
      </section>

      {/* Section 05 / Contact */}
      <section
        id="contact"
        className="relative w-full overflow-hidden bg-[#04060b] py-24 border-t border-slate-800"
      >
        <ContactAmbientBg />

        <div className="relative z-10 max-w-3xl mx-auto px-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
            Section 05 / Contact
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mt-2">Get In Touch</h2>
          <p className="text-slate-300 mt-2">
            Got a question? Fill out the form below and we will respond to you as soon as possible.
          </p>

          <form
            onSubmit={(e) => handleInquirySubmit(e, "general")}
            className="mt-8 space-y-5 bg-slate-950/60 backdrop-blur-xl p-8 rounded-2xl border border-white/15 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.85)]"
          >
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">Your Name</label>
              <input
                type="text"
                required
                value={formState.full_name}
                onChange={(e) => setFormState({ ...formState, full_name: e.target.value })}
                placeholder="Enter your full name"
                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:border-sky-400/70 transition"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">Your Email</label>
              <input
                type="email"
                required
                value={formState.email}
                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                placeholder="you@company.com"
                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:border-sky-400/70 transition"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">Your Message</label>
              <textarea
                rows={4}
                required
                value={formState.message}
                onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                placeholder="How can MATCO ENTERPRISE assist you?"
                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:border-sky-400/70 transition"
              />
            </div>

            {feedback && !modalType && (
              <p className="text-sm font-medium text-emerald-300 bg-emerald-950/70 border border-emerald-500/30 p-3 rounded-lg">
                {feedback}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-white text-slate-950 font-semibold rounded-lg hover:bg-slate-200 transition cursor-pointer shadow-[0_0_25px_rgba(255,255,255,0.2)]"
            >
              {submitting ? "Sending..." : "Send message"}
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full bg-slate-950 text-slate-400 py-14 border-t border-slate-800">
        <div className="w-full px-6 md:px-12 grid md:grid-cols-3 gap-10">
          <div>
            <h3 className="text-white font-bold text-lg">MATCO ENTERPRISE</h3>
            <p className="text-sm mt-2">Est. {metrics?.founded || 1988} · Bangladesh</p>
            <p className="text-sm mt-4">{settings?.office_address}</p>
            <p className="text-sm mt-1">{settings?.contact_email}</p>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">Services</h4>
            <ul className="space-y-2 text-sm">
              {data?.services.map((s) => (
                <li key={s.id}>{s.title}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">Group</h4>
            <ul className="space-y-2 text-sm">
              {data?.sister_concerns.map((d) => (
                <li key={d.id}>
                  <Link href={`/divisions/${d.slug}`} className="hover:text-white transition">
                    {d.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="w-full px-6 md:px-12 mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between text-xs gap-4">
          <p>© {new Date().getFullYear()} MATCO ENTERPRISE. All rights reserved.</p>
          <div className="flex gap-6">
            <a href={`${API_BASE}/admin/`} target="_blank" rel="noopener noreferrer" className="hover:text-white">
              Admin Portal
            </a>
            <span>Privacy Policy</span>
          </div>
        </div>
      </footer>

      {/* Modal for Hire Workers / Find Work */}
      {modalType && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 relative shadow-2xl">
            <button
              onClick={() => setModalType(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-900 text-xl cursor-pointer"
            >
              ✕
            </button>

            <h3 className="text-2xl font-bold text-slate-950">
              {modalType === "hire_worker" ? "Hire Workers" : "Find Work"}
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              {modalType === "hire_worker"
                ? "Submit your company's manpower requirements."
                : "Submit your details and CV for international job opportunities."}
            </p>

            <form
              onSubmit={(e) => handleInquirySubmit(e, modalType)}
              className="mt-6 space-y-4"
            >
              <input
                type="text"
                required
                placeholder={modalType === "hire_worker" ? "Contact Person Name" : "Your Full Name"}
                value={formState.full_name}
                onChange={(e) => setFormState({ ...formState, full_name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={formState.email}
                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300"
              />
              <input
                type="text"
                required
                placeholder="Phone Number (with country code)"
                value={formState.phone}
                onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300"
              />
              <input
                type="text"
                required
                placeholder={
                  modalType === "hire_worker"
                    ? "Company Name & Country"
                    : "Your Trade / Skill (e.g., Welder, Electrician, Driver)"
                }
                value={formState.company_or_trade}
                onChange={(e) => setFormState({ ...formState, company_or_trade: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300"
              />

              {modalType === "find_work" && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Upload CV / Resume (PDF or DOC)
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                    className="w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-slate-100 file:text-slate-900"
                  />
                </div>
              )}

              <textarea
                rows={3}
                required
                placeholder={
                  modalType === "hire_worker"
                    ? "Number of workers needed, categories, and timeline..."
                    : "Briefly describe your work experience..."
                }
                value={formState.message}
                onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300"
              />

              {feedback && (
                <p className="text-sm font-medium text-emerald-700 bg-emerald-50 p-3 rounded-lg">
                  {feedback}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-slate-950 text-white font-medium rounded-lg hover:bg-slate-800 transition cursor-pointer"
              >
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Certificate / Accolade Image Preview Modal */}
      {selectedAccolade && selectedAccolade.certificate_image && (
        <div
          onClick={() => setSelectedAccolade(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl relative"
          >
            <button
              onClick={() => setSelectedAccolade(null)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/70 text-white hover:bg-black flex items-center justify-center cursor-pointer"
            >
              ✕
            </button>
            <img
              src={selectedAccolade.certificate_image}
              alt={selectedAccolade.title}
              className="w-full max-h-[75vh] object-contain bg-slate-950"
            />
            <div className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-amber-600">{selectedAccolade.award_type}</p>
                <h4 className="text-lg font-bold text-slate-950">{selectedAccolade.title}</h4>
              </div>
              <span className="text-xs font-semibold text-slate-600">
                {selectedAccolade.sister_concern_name}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}