"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import ContactAmbientBg from "@/components/ContactAmbientBg";
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

function ResnMetricDial({
  label,
  value,
  href,
  icon,
}: {
  label: string;
  value: string | number;
  href: string;
  icon: React.ReactNode;
}) {
  const dialRef = React.useRef<HTMLAnchorElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [displayValue, setDisplayValue] = useState<string>("0");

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
      className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center select-none cursor-pointer group"
    >
      {/* Magnetic Wrapper for Outer Ring */}
      <div
        style={{
          transform: `translate(${offset.x * 0.5}px, ${offset.y * 0.5}px)`,
        }}
        className="absolute inset-0 w-full h-full transition-transform duration-300 ease-out pointer-events-none"
      >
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
        className="w-[150px] h-[150px] sm:w-[178px] sm:h-[178px] rounded-full border border-white/75 group-hover:border-amber-400 bg-slate-950/65 group-hover:bg-slate-900/90 backdrop-blur-md transition-all duration-300 ease-out flex flex-col items-center justify-center text-center px-4 shadow-[0_0_25px_rgba(0,0,0,0.6)]"
      >
        <div className="mb-1.5 text-amber-400 group-hover:text-amber-300 transition-colors">
          {icon}
        </div>
        <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] text-amber-300 group-hover:text-amber-400 transition-colors leading-tight">
          {label}
        </span>
        <span className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mt-1 tabular-nums">
          {displayValue}
        </span>
      </div>
    </a>
  );
}

interface PartnerItem {
  id: number;
  name: string;
  logo: string | null;
}

function PartnersSection({ partners }: { partners?: PartnerItem[] }) {
  const defaultPartners: PartnerItem[] = [
    { id: 1, name: "Partner 1", logo: null },
    { id: 2, name: "Partner 2", logo: null },
    { id: 3, name: "Partner 3", logo: null },
  ];

  const items = partners && partners.length > 0 ? partners : defaultPartners;
  const totalSlides = items.length;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (currentIndex >= totalSlides && totalSlides > 0) {
      setCurrentIndex(0);
    }
  }, [currentIndex, totalSlides]);

  // প্রতি ৩ সেকেন্ড পরপর ১টি করে স্লাইড পরিবর্তন হবে
  useEffect(() => {
    if (totalSlides <= 1 || paused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, 3000);
    return () => clearInterval(timer);
  }, [totalSlides, paused]);

  const goPrev = () =>
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  const goNext = () => setCurrentIndex((prev) => (prev + 1) % totalSlides);

  return (
    <section
      id="partners"
      className="w-full bg-[#fafafa] py-20 border-t border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight leading-tight max-w-md mt-2">
              Partnering with leading global brands.
            </h2>
          </div>
          {totalSlides > 1 && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous partner slide"
                className="w-10 h-10 rounded-full border border-slate-300 bg-white text-slate-800 hover:bg-slate-950 hover:text-white hover:border-slate-950 transition-colors flex items-center justify-center text-lg cursor-pointer"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next partner slide"
                className="w-10 h-10 rounded-full border border-slate-300 bg-white text-slate-800 hover:bg-slate-950 hover:text-white hover:border-slate-950 transition-colors flex items-center justify-center text-lg cursor-pointer"
              >
                ›
              </button>
            </div>
          )}
        </div>

        {/* Single Image Slider (1 per slide, 3 seconds interval) */}
        <div
          className="mt-12 overflow-hidden"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div
            className="flex transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {items.map((partner) => {
              const logoSrc = partner.logo
                ? partner.logo.startsWith("http") ||
                  partner.logo.startsWith("/partners/")
                  ? partner.logo
                  : `${API_BASE}${partner.logo}`
                : null;

              return (
                <div
                  key={partner.id}
                  className="w-full shrink-0 flex items-center justify-center px-2"
                >
                  <div className="w-full max-w-xl h-56 sm:h-64 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col items-center justify-center gap-4 p-8 hover:shadow-md hover:border-slate-300 transition-all duration-300">
                    {logoSrc ? (
                      <img
                        src={logoSrc}
                        alt={partner.name}
                        className="max-h-32 sm:max-h-36 max-w-[280px] sm:max-w-[340px] w-auto object-contain drop-shadow-[0_1px_2px_rgba(15,23,42,0.25)] transition-transform duration-300 hover:scale-105"
                      />
                    ) : (
                      <span className="text-xl sm:text-2xl font-bold tracking-wider uppercase text-slate-500">
                        {partner.name}
                      </span>
                    )}
                    <p className="text-sm sm:text-base font-semibold text-slate-700 tracking-wide">
                      {partner.name}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Pagination Dots */}
        {totalSlides > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2.5">
            {items.map((partner, idx) => (
              <button
                key={partner.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Partner slide ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentIndex
                    ? "w-7 bg-slate-950"
                    : "w-2.5 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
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
  partners?: PartnerItem[];
}

export default function HomePage() {
  const [data, setData] = useState<HomepageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedAccolade, setSelectedAccolade] = useState<AccoladeItem | null>(null);
  const [scrolled, setScrolled] = useState(false);

  // Form State
  const [formState, setFormState] = useState({
    full_name: "",
    email: "",
    phone: "",
    company_or_trade: "",
    message: "",
  });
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
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
    }, 3500);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const formData = new FormData();
    formData.append("inquiry_type", "general");
    formData.append("full_name", formState.full_name || "Website Visitor");
    formData.append("email", formState.email);
    formData.append("phone", formState.phone);
    formData.append("company_or_trade", formState.company_or_trade);
    formData.append("message", formState.message);

    try {
      const res = await fetch(`${API_BASE}/api/inquiries/`, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        setFeedback("Thank you! Your submission has been received by MATCO ENTERPRISE.");
        setFormState({ full_name: "", email: "", phone: "", company_or_trade: "", message: "" });
        setTimeout(() => {
          setFeedback(null);
        }, 3000);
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
      {/* Overlay Navbar (BSRM Style: Transparent over Hero, Solid White on Scroll) */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 w-full transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-sm text-slate-950"
            : "bg-gradient-to-b from-black/65 via-black/30 to-transparent text-white"
        }`}
      >
        {/* Top Utility Strip (Social Icons + Quick Info) */}
        <div
          className={`hidden md:block border-b transition-colors ${
            scrolled ? "border-slate-200/80" : "border-white/20"
          }`}
        >
          <div className="w-full px-6 md:px-14 h-9 flex items-center justify-between text-xs">
            {/* Left Social Icons */}
            <div className="flex items-center gap-4 opacity-90">
              <a href="#contact" aria-label="Facebook" className="hover:text-amber-400 transition">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a href="#contact" aria-label="Instagram" className="hover:text-amber-400 transition">
                <svg className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a href="#contact" aria-label="LinkedIn" className="hover:text-amber-400 transition">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a href="#contact" aria-label="YouTube" className="hover:text-amber-400 transition">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33zM9.75 15.02V8.48L15.5 11.75l-5.75 3.27z" />
                </svg>
              </a>
            </div>

            {/* Right Help / Contact Strip */}
            <div className="flex items-center gap-5 opacity-90">
              <span>Est. {metrics?.founded || 1988} · Bangladesh</span>
              {settings?.contact_email && (
                <a href="#contact" className="hover:text-amber-400 transition">
                  Need Help? {settings.contact_email}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Main Navigation Bar */}
        <div className="w-full px-6 md:px-14 h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div
              className={`flex items-center justify-center rounded-lg transition-all duration-300 ${
                scrolled
                  ? "bg-transparent p-0"
                  : "bg-white/95 px-2 py-1 shadow-md backdrop-blur-sm"
              }`}
            >
              <img
                src="/logo.png"
                alt="MATCO Logo"
                className="h-9 sm:h-11 w-auto object-contain"
              />
            </div>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            <a
              href="#about"
              aria-label="Home"
              className={`flex items-center gap-1.5 pb-1 border-b-2 transition ${
                scrolled
                  ? "border-amber-500 text-slate-950"
                  : "border-white text-white"
              }`}
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
              </svg>
            </a>
            <a
              href="#services"
              className={`hover:text-amber-400 transition ${
                scrolled ? "text-slate-700" : "text-white/95"
              }`}
            >
              Services
            </a>
            <a
              href="#accolades"
              className={`hover:text-amber-400 transition ${
                scrolled ? "text-slate-700" : "text-white/95"
              }`}
            >
              Accolades
            </a>
            <a
              href="#divisions"
              className={`hover:text-amber-400 transition ${
                scrolled ? "text-slate-700" : "text-white/95"
              }`}
            >
              Divisions
            </a>
            <a
              href="#presence"
              className={`hover:text-amber-400 transition ${
                scrolled ? "text-slate-700" : "text-white/95"
              }`}
            >
              Global Presence
            </a>
            <a
              href="#partners"
              className={`hover:text-amber-400 transition ${
                scrolled ? "text-slate-700" : "text-white/95"
              }`}
            >
              Partners
            </a>
            <a
              href="#contact"
              className={`hover:text-amber-400 transition ${
                scrolled ? "text-slate-700" : "text-white/95"
              }`}
            >
              Contact Us
            </a>
            <a
              href="#contact"
              className={`ml-1 px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded transition ${
                scrolled
                  ? "bg-slate-950 text-white hover:bg-slate-800"
                  : "bg-white/15 hover:bg-white hover:text-slate-950 text-white border border-white/40 backdrop-blur-sm"
              }`}
            >
              Enquire
            </a>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
            className={`md:hidden p-2 rounded border cursor-pointer ${
              scrolled
                ? "border-slate-300 text-slate-900"
                : "border-white/40 text-white bg-black/30"
            }`}
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* Mobile Dropdown Links */}
        {mobileMenuOpen && (
          <nav className="md:hidden bg-slate-950/95 backdrop-blur-md text-white border-t border-white/15 px-6 py-4 flex flex-col gap-3 text-sm font-medium">
            <a href="#about" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-amber-400">Home</a>
            <a href="#services" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-amber-400">Services</a>
            <a href="#accolades" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-amber-400">Accolades</a>
            <a href="#divisions" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-amber-400">Divisions</a>
            <a href="#presence" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-amber-400">Global Presence</a>
            <a href="#partners" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-amber-400">Partners</a>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="py-1.5 hover:text-amber-400">Contact Us</a>
          </nav>
        )}
      </header>

      {/* Full-Screen Edge-to-Edge Hero Slider (BSRM Style) */}
      <section id="about" className="relative w-full h-[82vh] sm:h-screen bg-slate-950 overflow-hidden">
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
            {/* Bottom Title Overlay */}
            {slide.title && (
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/25 flex items-end px-6 md:px-14 pb-10 sm:pb-14">
                <div className="max-w-3xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-400 mb-2">
                    MATCO ENTERPRISE · EST. {metrics?.founded || 1988}
                  </p>
                  <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight drop-shadow">
                    {slide.title}
                  </h1>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* Square Left / Right Navigation Buttons (Like BSRM) */}
        <button
          onClick={() =>
            setCurrentSlide((prev) => (prev - 1 + activeSlides.length) % activeSlides.length)
          }
          aria-label="Previous Slide"
          className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 bg-black/55 hover:bg-black/85 text-white flex items-center justify-center text-lg transition cursor-pointer"
        >
          ‹
        </button>
        <button
          onClick={() => setCurrentSlide((prev) => (prev + 1) % activeSlides.length)}
          aria-label="Next Slide"
          className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 bg-black/55 hover:bg-black/85 text-white flex items-center justify-center text-lg transition cursor-pointer"
        >
          ›
        </button>

        {/* Bottom Indicator Dots */}
        <div className="absolute bottom-6 right-6 md:right-14 z-20 flex gap-2">
          {activeSlides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === currentSlide ? "w-7 bg-amber-400" : "w-2 bg-white/60"
              }`}
            />
          ))}
        </div>
      </section>

      {/* Key Metrics Bar — About the Group + Full-Width Animated babul.gif Background & Auto-Rotating Dials */}
      <section className="w-full mt-3 bg-white">
        {/* About the Group Header */}
        <div className="max-w-4xl mx-auto px-6 py-14 sm:py-16 text-center">
          <div className="flex items-center justify-center gap-4 mb-5">
            <span className="h-[1.5px] w-8 bg-slate-800" />
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-600">
              About The Group
            </span>
            <span className="h-[1.5px] w-8 bg-slate-800" />
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.18]">
            MATCO <span className="text-amber-600">Enterprise</span> is one of Bangladesh&apos;s leading diversified conglomerates.
          </h2>

          <div className="flex items-center justify-center gap-3 my-6">
            <span className="h-[1px] w-14 bg-slate-300" />
            <span className="w-2 h-2 rotate-45 bg-slate-800 inline-block" />
            <span className="h-[1px] w-14 bg-slate-300" />
          </div>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {settings?.hero_subtitle ||
              "From global manpower recruitment and infrastructure construction to marine shipping, ship building, aviation, agro-fisheries, and technical training, we deliver excellence worldwide."}
          </p>
        </div>

        <div className="relative w-full rounded-none overflow-hidden bg-gradient-to-b from-black/85 via-black/75 to-black/90 backdrop-blur-xl border-y border-black/30 py-10 sm:py-12 px-6 md:px-12 shadow-[0_18px_45px_rgba(0,0,0,0.55),inset_0_0_60px_rgba(0,0,0,0.6)]">
          <div className="absolute inset-0 bg-slate-950/45 pointer-events-none" />

          <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-6 place-items-center">
            <ResnMetricDial
              label="Founded"
              value={metrics?.founded || 1988}
              href="#about"
              icon={
                <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              }
            />
            <ResnMetricDial
              label="Employees"
              value={metrics?.employees || "225+"}
              href="#presence"
              icon={
                <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              }
            />
            <ResnMetricDial
              label="Sister Concerns"
              value={metrics?.sister_concerns_count || 9}
              href="#divisions"
              icon={
                <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              }
            />
            <ResnMetricDial
              label="Services"
              value={metrics?.services_count || 8}
              href="#services"
              icon={
                <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              }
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
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {service.description}
                    </p>
                    {service.description.length > 90 && (
                      <Link
                        href={`/divisions/${service.sister_concern_slug}`}
                        className="inline-block mt-1.5 text-xs font-semibold text-amber-600 hover:text-amber-700 hover:underline"
                      >
                        Read more →
                      </Link>
                    )}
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

      {/* Section 03 / Sister Concerns — Black Glass Shadow Grid */}
      <section
        id="divisions"
        className="relative w-full bg-[#06080f] py-24 border-t border-white/10 overflow-hidden"
      >
        {/* Subtle Background Glass Glow */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-blue-600/15 blur-[120px] rounded-full" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
          {/* Centered Header */}
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Sister Concerns
            </h2>
            <p className="text-slate-300 mt-3 text-sm sm:text-base leading-relaxed">
              Here at MATCO ENTERPRISE, we focus on a diverse array of markets focusing on innovation to unlock long-term value and drive economic growth.
            </p>
          </div>

          {/* Dynamic Logo Cards Grid — Black Glass Shadow */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-7 mt-14">
            {data?.sister_concerns.map((div) => {
              const logoSrc = div.logo
                ? div.logo.startsWith("http")
                  ? div.logo
                  : `${API_BASE}${div.logo}`
                : null;

              return (
                <Link
                  key={div.id}
                  href={`/divisions/${div.slug}`}
                  className="group flex flex-col items-center text-center"
                >
                  {/* Outer Black Glass Card */}
                  <div className="relative w-full aspect-square bg-white/[0.06] backdrop-blur-xl rounded-xl border border-white/15 group-hover:border-lime-400/60 shadow-[0_20px_50px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.18)] group-hover:shadow-[0_24px_60px_rgba(0,0,0,0.95),0_0_25px_rgba(163,230,53,0.15)] transition-all duration-300 flex items-center justify-center p-3 overflow-hidden">
                    {/* Inner Soft White Plate so dark MATCO logos stay crisp */}
                    <div className="w-full h-full bg-white/95 rounded-lg flex items-center justify-center p-4 shadow-inner">
                      {logoSrc ? (
                        <img
                          src={logoSrc}
                          alt={div.name}
                          className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center transition-transform duration-500 group-hover:scale-110">
                          <span className="text-2xl font-extrabold tracking-wider text-[#1e2265]">
                            MATCO
                          </span>
                          <span className="mt-1 px-2.5 py-0.5 bg-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                            {div.industry}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-[3px] opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-5 text-left">
                      <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                        <h3 className="text-lg sm:text-xl font-bold text-white leading-tight">
                          {div.industry || div.name}
                        </h3>

                        <div className="w-full h-[2px] bg-lime-400 my-2.5" />

                        <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed line-clamp-3">
                          {div.short_description ||
                            `${div.name} is a flagship concern of MATCO ENTERPRISE specializing in ${div.industry}.`}
                        </p>

                        <span className="inline-block mt-3 text-xs font-bold text-white group-hover:text-lime-300 transition-colors">
                          Learn More →
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Company Name Below Card */}
                  <h3 className="mt-3.5 text-sm sm:text-[15px] font-bold text-slate-100 group-hover:text-lime-400 transition-colors leading-snug">
                    {div.name}
                  </h3>
                </Link>
              );
            })}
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

      {/* Section 05 / Partnering with Leading Global Brands */}
      <PartnersSection partners={data?.partners} />

      {/* Section 06 / Contact */}
      <section
        id="contact"
        className="relative w-full overflow-hidden bg-[#04060b] py-20 sm:py-24 border-t border-slate-800"
      >
        <ContactAmbientBg />

        <div className="relative z-10 max-w-6xl mx-auto px-6 md:px-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400 mb-6">
            Section 06 / Contact
          </p>

          <div className="grid md:grid-cols-2 gap-12 items-start">
            {/* Left Column: Send Message Us */}
            <div>
              <h2 className="text-3xl font-bold text-rose-500">Send Message Us</h2>
              <div className="w-16 h-[3px] bg-blue-500 mt-2 mb-7" />

              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <input
                  type="text"
                  required
                  value={formState.full_name}
                  onChange={(e) => setFormState({ ...formState, full_name: e.target.value })}
                  placeholder="Your Name"
                  className="w-full px-4 py-3 rounded-sm bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />

                <input
                  type="email"
                  required
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  placeholder="Your Email"
                  className="w-full px-4 py-3 rounded-sm bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />

                <input
                  type="text"
                  value={formState.company_or_trade}
                  onChange={(e) => setFormState({ ...formState, company_or_trade: e.target.value })}
                  placeholder="Subject"
                  className="w-full px-4 py-3 rounded-sm bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />

                <textarea
                  rows={5}
                  required
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  placeholder="Message"
                  className="w-full px-4 py-3 rounded-sm bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />

                {feedback && (
                  <p className="text-sm font-medium text-emerald-300 bg-emerald-950/70 border border-emerald-500/30 p-3 rounded-lg">
                    {feedback}
                  </p>
                )}

                <div className="pt-2 flex justify-center">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-9 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-medium transition cursor-pointer shadow-lg"
                  >
                    {submitting ? "Sending..." : "Send Message"}
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column: Get in Touch */}
            <div>
              <h2 className="text-3xl font-bold text-rose-500">Get in Touch</h2>
              <div className="w-16 h-[3px] bg-blue-500 mt-2 mb-7" />

              <p className="text-slate-200 text-base leading-relaxed">
                Sincerely thank you for wanting to contact MATCO ENTERPRISE and giving your valuable time.
              </p>

              <ul className="mt-7 space-y-4 text-sm sm:text-base text-slate-200">
                <li className="flex items-start gap-3.5">
                  <svg className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>{settings?.office_address || "Dhaka, Bangladesh"}</span>
                </li>

                <li className="flex items-center gap-3.5">
                  <svg className="w-5 h-5 text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>{settings?.contact_phone || "+880 2-0000000"}</span>
                </li>

                <li className="flex items-center gap-3.5">
                  <svg className="w-5 h-5 text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>{settings?.contact_email || "info@matcoenterprise.com"}</span>
                </li>
              </ul>

              {/* Social Icons */}
              <div className="mt-8 flex items-center gap-4">
                <a
                  href="#contact"
                  aria-label="Facebook"
                  className="w-11 h-11 rounded-full border-2 border-emerald-500 text-rose-500 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M13.5 9H16V6h-2.5C11.57 6 10 7.57 10 9.5V11H8v3h2v7h3v-7h2.5l.5-3H13V9.5c0-.28.22-.5.5-.5z" />
                  </svg>
                </a>
                <a
                  href="#contact"
                  aria-label="Instagram"
                  className="w-11 h-11 rounded-full border-2 border-emerald-500 text-rose-500 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
                <a
                  href="#contact"
                  aria-label="Twitter"
                  className="w-11 h-11 rounded-full border-2 border-emerald-500 text-rose-500 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22 5.92a8.24 8.24 0 01-2.36.65 4.12 4.12 0 001.81-2.27 8.2 8.2 0 01-2.6 1 4.1 4.1 0 00-7 3.74A11.65 11.65 0 013.39 4.7a4.1 4.1 0 001.27 5.47 4.07 4.07 0 01-1.86-.51v.05a4.1 4.1 0 003.29 4.02 4.1 4.1 0 01-1.85.07 4.1 4.1 0 003.83 2.85A8.23 8.23 0 012 18.41a11.62 11.62 0 006.29 1.84c7.55 0 11.68-6.25 11.68-11.67 0-.18 0-.35-.01-.53A8.35 8.35 0 0022 5.92z" />
                  </svg>
                </a>
                <a
                  href="#contact"
                  aria-label="LinkedIn"
                  className="w-11 h-11 rounded-full border-2 border-emerald-500 text-rose-500 hover:bg-emerald-500 hover:text-white flex items-center justify-center transition"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.36 8.22 13.48 9.21 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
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