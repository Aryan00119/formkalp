'use client';

import React, { useState, useMemo } from 'react';
import {
  ArrowUpRight,
  ArrowDown,
  X,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  Building2,
} from 'lucide-react';

interface ArchProject {
  id: string;
  number: string;
  title: string;
  category: 'construction' | 'visualisation' | 'commercial';
  type: string;
  location: string;
  area: string;
  scope: string;
  summary: string;
  image: string;
}

const ARCH_PROJECTS: ArchProject[] = [
  {
    id: 'cantilevered-home',
    number: '01',
    title: 'Cantilevered Courtyard Home',
    category: 'construction',
    type: 'Residential Architecture',
    location: 'South Delhi',
    area: '6,400 sq ft',
    scope: 'Stone & Glass Facade · Structural Detailing · Site Execution',
    summary:
      'A modern cantilevered stone and glass residence balancing passive daylight, shaded courtyard integration, and crisp structural clarity.',
    image: '/images/hero-architecture.jpg',
  },
  {
    id: 'minimalist-living',
    number: '02',
    title: 'Minimalist Living Interior',
    category: 'visualisation',
    type: 'Interior Architecture',
    location: 'Gurugram',
    area: '3,800 sq ft',
    scope: 'Interior Architecture · Bespoke Furniture · Lighting Study',
    summary:
      'Warm timber, raw lime plaster, and quiet spatial composition paired with custom 3D printed ambient luminaires for calm modern living.',
    image: '/images/project-living.jpg',
  },
  {
    id: 'timber-villa',
    number: '03',
    title: 'Timber & Glass Villa',
    category: 'construction',
    type: 'Residential Architecture',
    location: 'Alibaug',
    area: '8,200 sq ft',
    scope: 'Villa Architecture · Indoor-Outdoor Living · Landscape Integration',
    summary:
      'A contemporary coastal villa connecting double-height living volumes directly with landscaped terraces, deep overhangs, and timber soffits.',
    image: '/images/luxury-feature-interior.jpg',
  },
  {
    id: 'studio-pavilion',
    number: '04',
    title: 'Studio & Lounge Pavilion',
    category: 'commercial',
    type: 'Commercial Architecture',
    location: 'Bengaluru',
    area: '4,500 sq ft',
    scope: 'Commercial Studio · Acoustic Detailing · Custom Lighting',
    summary:
      'A boutique architectural studio and lounge shaped around acoustic comfort, sculptural seating, and precision-fabricated luminaires.',
    image: '/images/project-chair.jpg',
  },
  {
    id: 'parametric-model',
    number: '05',
    title: 'Parametric Facade & Scale Model',
    category: 'visualisation',
    type: '3D Visualisation & Prototyping',
    location: 'New Delhi',
    area: '1:50 Scale',
    scope: 'FormLab CAD · 0.16mm Scale Model · Daylight Simulation',
    summary:
      'A computational form study pairing in-browser FormLab 3D modeling with high-precision 3D printed physical presentation models.',
    image: '/images/project-bonsai.jpg',
  },
  {
    id: 'glazed-terrace',
    number: '06',
    title: 'Panoramic Glazed Terrace',
    category: 'commercial',
    type: 'Hospitality Architecture',
    location: 'Jaipur',
    area: '5,100 sq ft',
    scope: 'Hospitality Terrace · Curtain Wall · Evening Lighting Design',
    summary:
      'An elevated hospitality terrace designed for effortless circulation, framed skyline views, and restrained warm evening illumination.',
    image: '/images/project-terrace.jpg',
  },
];

const FILTERS = [
  { id: 'all', label: 'All Work' },
  { id: 'construction', label: 'Homes & Built' },
  { id: 'visualisation', label: '3D Visualisation' },
  { id: 'commercial', label: 'Commercial' },
] as const;

export default function LazyRchitectSection() {
  const [activeFilter, setActiveFilter] = useState<'all' | 'construction' | 'visualisation' | 'commercial'>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const visibleProjects = useMemo(() => {
    if (activeFilter === 'all') return ARCH_PROJECTS;
    return ARCH_PROJECTS.filter((p) => p.category === activeFilter);
  }, [activeFilter]);

  const activeProject = selectedIndex !== null ? visibleProjects[selectedIndex] || null : null;

  const moveProject = (dir: -1 | 1) => {
    if (selectedIndex === null || visibleProjects.length === 0) return;
    setSelectedIndex((selectedIndex + dir + visibleProjects.length) % visibleProjects.length);
  };

  return (
    <div className="combined-page bg-white text-[#051F20]" id="lazy-rchitect" hidden>
      {/* HERO */}
      <section className="max-w-[1220px] mx-auto px-6 sm:px-10 pt-[96px] pb-10">
        <div className="relative rounded-3xl overflow-hidden min-h-[440px] sm:min-h-[500px] flex items-end shadow-[0_24px_60px_rgba(5,31,32,0.12)]">
          <img
            src="/images/hero-architecture.jpg"
            alt="FormKalp Architecture & Interiors"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#051F20]/90 via-[#0B2B26]/50 to-transparent" />

          <div className="relative z-10 w-full p-7 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] uppercase tracking-[0.2em] font-semibold text-[#DAF1DE]">
                FormKalp / Architecture &amp; Interiors
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.06] tracking-tight text-white">
                Homes, Villas &amp;{' '}
                <span className="italic font-serif font-normal text-[#DAF1DE]">
                  Built Forms
                </span>
              </h1>
              <p className="text-sm sm:text-base text-white/85 max-w-xl leading-relaxed">
                Residential architecture, bespoke interiors, 3D visualization, and 0.16mm physical
                scale models — designed end-to-end in New Delhi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="#arch-portfolio"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#DAF1DE] hover:bg-white text-[#051F20] text-xs font-semibold transition"
              >
                <span>Explore Projects</span>
                <ArrowDown size={14} />
              </a>
              <a
                href="#formlab"
                data-open-page="formlab"
                data-open-tab="studio"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white text-xs font-semibold transition"
              >
                <span>Open FormLab 3D</span>
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* METRICS */}
      <section className="max-w-[1220px] mx-auto px-6 sm:px-10 py-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-6 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE]">
            <div className="text-3xl sm:text-4xl font-semibold text-[#051F20] tabular-nums">24+</div>
            <p className="text-xs text-[#235347] mt-1.5">
              Years across residential homes &amp; spatial design
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-[#051F20] border border-[#051F20] text-white">
            <div className="text-3xl sm:text-4xl font-semibold text-white tabular-nums">1,400+</div>
            <p className="text-xs text-[#DAF1DE]/85 mt-1.5">
              Homes, 3D printed models &amp; CAD studies delivered
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE]">
            <div className="text-3xl sm:text-4xl font-semibold text-[#051F20] tabular-nums">
              0.16mm
            </div>
            <p className="text-xs text-[#235347] mt-1.5">
              3D printed architectural scale model precision
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE]">
            <div className="text-3xl sm:text-4xl font-semibold text-[#051F20] tabular-nums">12</div>
            <p className="text-xs text-[#235347] mt-1.5">
              Awards in architecture &amp; computational craft
            </p>
          </div>
        </div>
      </section>

      {/* FILTERABLE PORTFOLIO */}
      <section id="arch-portfolio" className="max-w-[1220px] mx-auto px-6 sm:px-10 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#235347]">
              Selected Architecture
            </span>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#051F20]">
              Spaces &amp;{' '}
              <span className="italic font-serif font-normal text-[#235347]">Built Reality</span>
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {FILTERS.map((f) => {
              const active = activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setActiveFilter(f.id);
                    setSelectedIndex(null);
                  }}
                  className={`shrink-0 px-4 py-2 rounded-xl text-xs font-semibold border transition ${
                    active
                      ? 'bg-[#163832] border-[#163832] text-white'
                      : 'bg-[#F7FBF8] border-[#8EB69B]/45 text-[#235347] hover:bg-[#DAF1DE] hover:text-[#051F20]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleProjects.map((project, idx) => (
            <article
              key={project.id}
              onClick={() => setSelectedIndex(idx)}
              className="group cursor-pointer rounded-2xl border border-[#8EB69B]/35 bg-white hover:border-[#163832] overflow-hidden transition-all duration-300 shadow-[0_4px_20px_rgba(5,31,32,0.04)] hover:shadow-[0_18px_40px_rgba(5,31,32,0.1)] hover:-translate-y-1 flex flex-col"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#F4F7F4]">
                <img
                  src={project.image}
                  alt={project.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/90 backdrop-blur-md text-[10px] font-semibold font-mono text-[#051F20]">
                  {project.number}
                </span>
                <span className="absolute bottom-3 right-3 w-9 h-9 rounded-xl bg-white/90 backdrop-blur-md flex items-center justify-center text-[#051F20] opacity-0 group-hover:opacity-100 transition">
                  <ArrowUpRight size={16} />
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.16em] text-[#235347] font-semibold mb-1">
                    {project.type}
                  </div>
                  <h3 className="text-lg font-semibold text-[#051F20] group-hover:text-[#163832] transition">
                    {project.title}
                  </h3>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#DAF1DE] text-xs text-[#235347]">
                  <span>{project.location}</span>
                  <span className="font-semibold text-[#051F20]">{project.area}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3-STEP WORKFLOW */}
      <section className="max-w-[1220px] mx-auto px-6 sm:px-10 py-12">
        <div className="mb-8 space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#235347]">
            Our Workflow
          </span>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#051F20]">
            From Sketch to{' '}
            <span className="italic font-serif font-normal text-[#235347]">Built Space</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-7 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE] space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#235347]">01 / CONCEPT</span>
              <span className="w-10 h-10 rounded-xl bg-[#DAF1DE] text-[#163832] flex items-center justify-center">
                <Compass size={18} />
              </span>
            </div>
            <h3 className="text-xl font-semibold text-[#051F20]">Site &amp; 3D Massing</h3>
            <p className="text-sm text-[#235347] leading-relaxed">
              Terrain contour survey analysis and rapid 3D spatial massing in FormLab Studio to
              lock daylight, circulation, and proportions.
            </p>
          </div>

          <div className="p-7 rounded-2xl bg-[#F7FBF8] border border-[#DAF1DE] space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#235347]">02 / PROTOTYPE</span>
              <span className="w-10 h-10 rounded-xl bg-[#DAF1DE] text-[#163832] flex items-center justify-center">
                <Layers size={18} />
              </span>
            </div>
            <h3 className="text-xl font-semibold text-[#051F20]">0.16mm Scale Models</h3>
            <p className="text-sm text-[#235347] leading-relaxed">
              High-resolution 3D printed architectural models and bespoke lighting studies so you
              experience every form before construction.
            </p>
          </div>

          <div className="p-7 rounded-2xl bg-[#163832] border border-[#163832] text-white space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#DAF1DE]/80">03 / BUILD</span>
              <span className="w-10 h-10 rounded-xl bg-white/15 text-[#DAF1DE] flex items-center justify-center">
                <Building2 size={18} />
              </span>
            </div>
            <h3 className="text-xl font-semibold text-white">Execution &amp; Handover</h3>
            <p className="text-sm text-[#DAF1DE]/85 leading-relaxed">
              Working drawings, material specification, and on-site architectural coordination from
              New Delhi across India.
            </p>
          </div>
        </div>
      </section>

      {/* COMMISSION CTA */}
      <section className="max-w-[1220px] mx-auto px-6 sm:px-10 pt-4 pb-20">
        <div className="rounded-3xl bg-[#0B2B26] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8EB69B]">
              New Commissions
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-white">
              Planning a Home or Spatial Project?
            </h2>
            <p className="text-sm text-[#DAF1DE]/80">
              Connect directly with FormKalp Studio in New Delhi for residential architecture,
              interiors, and scale model fabrication.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="mailto:studio@formkalp.com?subject=Architecture%20Commission%20Enquiry"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-[#DAF1DE] text-[#051F20] text-xs font-semibold transition"
            >
              <span>studio@formkalp.com</span>
              <ArrowUpRight size={14} />
            </a>
            <a
              href="#home"
              data-open-page="home"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-semibold transition"
            >
              ← Back to Home
            </a>
          </div>
        </div>
      </section>

      {/* PROJECT DETAIL MODAL */}
      {activeProject && (
        <div
          className="fixed inset-0 z-[3100] bg-[#051F20]/65 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setSelectedIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeProject.title}
        >
          <div
            className="w-full max-w-4xl rounded-3xl bg-white border border-[#8EB69B]/50 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:col-span-6 aspect-[4/3] md:aspect-auto bg-[#F4F7F4]">
              <img
                src={activeProject.image}
                alt={activeProject.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#235347]">
                      {activeProject.number} · {activeProject.type}
                    </div>
                    <h2 className="text-2xl font-semibold text-[#051F20] mt-1">
                      {activeProject.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(null)}
                    aria-label="Close project"
                    className="w-9 h-9 rounded-xl bg-[#F7FBF8] hover:bg-[#DAF1DE] flex items-center justify-center text-[#051F20] shrink-0"
                  >
                    <X size={17} />
                  </button>
                </div>

                <p className="text-sm text-[#235347] leading-relaxed">{activeProject.summary}</p>

                <div className="rounded-xl bg-[#F7FBF8] border border-[#DAF1DE] p-4 space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#235347]">Location</span>
                    <strong className="text-[#051F20]">{activeProject.location}</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#235347]">Scale / Area</span>
                    <strong className="text-[#051F20]">{activeProject.area}</strong>
                  </div>
                  <div className="pt-2 border-t border-[#DAF1DE]">
                    <div className="text-[10px] uppercase tracking-wider text-[#235347] mb-0.5">
                      Scope
                    </div>
                    <div className="font-medium text-[#051F20]">{activeProject.scope}</div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#DAF1DE]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => moveProject(-1)}
                    className="w-9 h-9 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/50 flex items-center justify-center hover:bg-[#DAF1DE] text-[#051F20]"
                    aria-label="Previous project"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveProject(1)}
                    className="w-9 h-9 rounded-xl bg-[#F7FBF8] border border-[#8EB69B]/50 flex items-center justify-center hover:bg-[#DAF1DE] text-[#051F20]"
                    aria-label="Next project"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                <a
                  href={`mailto:studio@formkalp.com?subject=${encodeURIComponent(
                    `Architecture Enquiry — ${activeProject.title}`
                  )}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#163832] hover:bg-[#0B2B26] text-white text-xs font-semibold transition"
                >
                  Discuss Similar Project
                  <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
