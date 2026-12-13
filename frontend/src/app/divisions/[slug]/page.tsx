"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

interface DivisionDetail {
  name: string;
  industry: string;
  short_description: string;
  full_content: string;
  banner_image: string | null;
  website_url: string | null;
  services: {
    id: number;
    order: number;
    category: string;
    title: string;
    description: string;
  }[];
}

function DivisionContent() {
  const params = useParams();
  const slug = params?.slug;
  const [division, setDivision] = useState<DivisionDetail | null>(null);

  useEffect(() => {
    if (!slug) return;
    fetch(`${API_BASE}/api/divisions/${slug}/`)
      .then((res) => res.json())
      .then((data) => setDivision(data));
  }, [slug]);

  if (!division) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Loading Division Details...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="font-bold text-lg text-slate-950">
            ← MATCO ENTERPRISE
          </Link>
          <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 bg-slate-100 rounded-full">
            {division.industry}
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold text-slate-950">{division.name}</h1>
        <p className="text-lg text-slate-600 mt-4 leading-relaxed">{division.short_description}</p>

        {division.banner_image && (
          <img
            src={division.banner_image}
            alt={division.name}
            className="w-full h-80 object-cover rounded-2xl mt-8 border border-slate-200"
          />
        )}

        <div className="mt-10 prose max-w-none text-slate-700 leading-relaxed whitespace-pre-line">
          {division.full_content}
        </div>

        {division.services?.length > 0 && (
          <div className="mt-14 pt-10 border-t border-slate-200">
            <h2 className="text-2xl font-bold text-slate-950 mb-6">Services Under {division.name}</h2>
            <div className="grid sm:grid-cols-2 gap-6">
              {division.services.map((srv) => (
                <div key={srv.id} className="p-6 rounded-xl border border-slate-200 bg-slate-50">
                  <span className="text-xs font-mono text-amber-600">{srv.category}</span>
                  <h3 className="text-lg font-bold mt-1">{srv.title}</h3>
                  <p className="text-sm text-slate-600 mt-2">{srv.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function DivisionPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-slate-500">Loading Division Details...</p>
        </div>
      }
    >
      <DivisionContent />
    </Suspense>
  );
}