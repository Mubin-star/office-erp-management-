export function Footer() {
  return (
    <footer className="bg-white py-10">
      <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-slate-500">
        <div className="space-y-1">
          <p className="font-display text-sm font-semibold text-slate-900">
            System Analysis and Design of an ERP-Based Office Management System
          </p>
          <p>
            University Software Engineering Specification · Relational Schema, UML 2.5 Models &amp;
            Full-Stack Architecture
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <a href="#overview" className="hover:text-slate-900 transition-colors">
            Overview
          </a>
          <a href="#domain" className="hover:text-slate-900 transition-colors">
            Domain
          </a>
          <a href="#database" className="hover:text-slate-900 transition-colors">
            Database
          </a>
          <a href="#uml" className="hover:text-slate-900 transition-colors">
            UML Diagrams
          </a>
          <a href="#coding" className="hover:text-slate-900 transition-colors">
            Coding &amp; API
          </a>
        </div>
      </div>
    </footer>
  );
}
