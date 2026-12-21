"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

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

interface DivisionDetail {
  id: number;
  name: string;
  slug: string;
  industry: string;
  short_description: string;
  description?: string;
  logo: string | null;
  services?: ServiceItem[];
}

function DivisionDetailContent() {
  const params = useParams();
  const slug = params?.slug as string;

  const [division, setDivision] = useState<DivisionDetail | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;

    Promise.all([
      fetch(`${API_BASE}/api/divisions/${slug}/`)
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
      fetch(`${API_BASE}/api/homepage/`)
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
    ]).then(([divData, homeData]) => {
      if (divData) {
        setDivision(divData);
      } else if (homeData?.sister_concerns) {
        const found = homeData.sister_concerns.find(
          (d: DivisionDetail) => d.slug === slug
        );
        setDivision(found || null);
      }

      if (divData?.services && divData.services.length > 0) {
        setServices(divData.services);
      } else if (homeData?.services) {
        const filtered = homeData.services.filter(
          (s: ServiceItem) => s.sister_concern_slug === slug
        );
        setServices(filtered);
      }

      setLoading(false);
    });
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-slate-900">
        <p className="text-sm font-semibold uppercase tracking-widest animate-pulse">
          Loading...
        </p>
      </div>
    );
  }

  if (!division) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white text-slate-900 px-6">
        <h1 className="text-2xl font-bold mb-3">Division Not Found</h1>
        <Link
          href="/"
          className="px-5 py-2.5 bg-slate-950 text-white text-sm font-medium rounded-lg"
        >
          ← Back to Home
        </Link>
      </div>
    );
  }

  // Primary service for this division (e.g., Manpower for Matco Enterprise)
  const primaryService = services[0];
  const isManpower =
    slug === "matco-enterprise" ||
    primaryService?.title?.toLowerCase().includes("manpower");

  const pageHeading = isManpower ? "MATCO MANPOWER" : division.name.toUpperCase();

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 font-sans">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            href="/#services"
            className="text-sm font-semibold text-slate-700 hover:text-slate-950 transition"
          >
            ← Back to Services
          </Link>
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-600">
            MATCO ENTERPRISE GROUP
          </span>
        </div>
      </header>

      {/* Main Content: 1. Heading -> 2. Image -> 3. Text Paragraph */}
      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* 1. Title */}
        <p className="text-xs font-mono font-semibold uppercase tracking-widest text-amber-600 mb-2">
          {primaryService?.category || division.industry}
        </p>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950">
          {pageHeading}
        </h1>
        {division.short_description && (
          <p className="text-base sm:text-lg text-slate-600 mt-3 max-w-3xl">
            {division.short_description}
          </p>
        )}

{/* 2. Image — Sharp Rectangular Frame (No Radius) */}
        {primaryService?.image && (
          <div className="mt-8 w-full p-2 border border-slate-300 bg-white">
            <img
              src={primaryService.image}
              alt={pageHeading}
              className="w-full h-[300px] sm:h-[420px] object-cover block"
            />
          </div>
        )}

        {/* 3. Text Paragraph */}
        <div className="mt-8 space-y-5 text-base sm:text-lg text-slate-700 leading-relaxed">
          {primaryService?.description ? (
            <p>{primaryService.description}</p>
          ) : (
            <p>{division.description || division.short_description}</p>
          )}
        </div>

        {/* If this division has more than 1 service, show them below */}
        {services.length > 1 && (
          <div className="mt-14 pt-10 border-t border-slate-200">
            <h2 className="text-2xl font-bold text-slate-950 mb-6">
              More Services Under {pageHeading}
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              {services.slice(1).map((srv) => (
                <div
                  key={srv.id}
                  className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50/50"
                >
                  {srv.image && (
                    <img
                      src={srv.image}
                      alt={srv.title}
                      className="w-full h-52 object-cover border-b border-slate-200"
                    />
                  )}
                  <div className="p-6">
                    <span className="text-xs font-mono font-semibold text-amber-600">
                      {srv.category}
                    </span>
                    <h3 className="text-xl font-bold text-slate-950 mt-1 mb-2">
                      {srv.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {srv.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function DivisionDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white text-slate-600">
          Loading details...
        </div>
      }
    >
      <DivisionDetailContent />
    </Suspense>
  );
}