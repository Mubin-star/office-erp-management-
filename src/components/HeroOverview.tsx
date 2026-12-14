import { useState } from 'react';
import { ArrowRight, Layers, Play } from 'lucide-react';
import { FEASIBILITY_ITEMS, HERO_IMAGE_PATH } from '../data/erpData';

export function HeroOverview() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="overview" className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 py-14 lg:py-20">
        {/* 2-Column Split Hero with items-stretch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span>University Capstone Specification</span>
                <span aria-hidden="true">·</span>
                <span>Software Engineering &amp; Information Systems</span>
                <span aria-hidden="true">·</span>
                <span>3-Tier Enterprise Architecture</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-900 leading-[1.12] headline-balance">
                System Analysis and Design of an ERP-Based Office Management System
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                A unified enterprise resource planning blueprint consolidating Human Resources, Payroll
                Disbursement, Procurement Governance, Project Execution, and Document Approvals onto a
                normalized PostgreSQL schema with Role-Based Access Control.
              </p>
            </div>

            {/* Problem & Objective Synopsis */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-slate-200">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 mb-1.5">
                  Problem Statement
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Mid-sized offices rely on disconnected spreadsheets for attendance, leave quotas,
                  vendor requisitions, and salary sheets—causing reconciliation errors, budget
                  overruns, and zero mutation accountability.
                </p>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 mb-1.5">
                  Proposed Engineering Solution
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  An integrated React, Node.js/Express, and PostgreSQL 16 ERP platform featuring
                  ACID transaction boundaries, 3NF/BCNF data modeling, and deterministic multi-tier
                  approval workflows.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#database"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <span>Explore ERD &amp; Schemas</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#simulator"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200/70 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <Play className="w-4 h-4 text-blue-700" aria-hidden="true" />
                <span>Run Live Workflow Demo</span>
              </a>
            </div>
          </div>

          {/* Right Media Column */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 min-h-[280px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Isometric enterprise ERP software architecture showing layered service planes and relational database nodes"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-100">
                  <Layers className="w-12 h-12 text-blue-700 mb-3" aria-hidden="true" />
                  <p className="font-display text-base font-semibold text-slate-900">
                    3-Tier ERP Architectural Blueprint
                  </p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Presentation Layer · Domain Service &amp; RBAC Layer · Normalized PostgreSQL Core
                  </p>
                </div>
              )}
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>Figure 0.1 — Layered ERP System Topology</span>
              <span className="font-mono tabular-nums">6 Subsystems · 10 Tables · 5 UML Views</span>
            </div>
          </div>
        </div>

        {/* 4-Column Feasibility & Methodology Strip Below Hero Split */}
        <div className="mt-14 pt-10 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {FEASIBILITY_ITEMS.map((item) => (
            <div key={item.index} className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="font-mono tabular-nums text-blue-700 font-semibold">
                  {item.index}.
                </span>
                <span>{item.verdict}</span>
              </div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
