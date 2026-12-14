import { useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, Search } from 'lucide-react';
import { DOMAIN_MODULES, RBAC_MATRIX, REQUIREMENTS } from '../data/erpData';

export function DomainSection() {
  const [selectedModuleId, setSelectedModuleId] = useState(DOMAIN_MODULES[0].id);
  const [reqFilter, setReqFilter] = useState<'All' | 'Functional' | 'Non-Functional'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const activeModule =
    DOMAIN_MODULES.find((m) => m.id === selectedModuleId) ?? DOMAIN_MODULES[0];

  const filteredRequirements = useMemo(() => {
    return REQUIREMENTS.filter((item) => {
      const matchesType = reqFilter === 'All' || item.type === reqFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        q.length === 0 ||
        item.id.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.module.toLowerCase().includes(q) ||
        item.specification.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [reqFilter, searchQuery]);

  return (
    <section id="domain" className="py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 space-y-16">
        {/* Section Heading */}
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-medium text-blue-700 font-mono tabular-nums">
            01. Domain Analysis &amp; Requirements Engineering
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 headline-balance">
            Bounded ERP Subdomains, Business Rules &amp; Role Access Matrix
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Each organizational capability is isolated into a cohesive domain module with explicit
            actors, relational entities, and invariant business rules enforced at both the service
            and database layers.
          </p>
        </div>

        {/* Interactive Domain Explorer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Module Selector List */}
          <div className="lg:col-span-4 space-y-2">
            {DOMAIN_MODULES.map((mod) => {
              const isSelected = mod.id === activeModule.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setSelectedModuleId(mod.id)}
                  className={`w-full text-left px-4 py-3.5 rounded-lg border transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700 ${
                    isSelected
                      ? 'bg-white border-blue-700 shadow-xs'
                      : 'bg-slate-100/70 border-slate-200 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-slate-900">
                      {mod.index}. {mod.name}
                    </span>
                    <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                      {mod.coreEntities.length} tables
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{mod.domainArea}</p>
                </button>
              );
            })}
          </div>

          {/* Right Domain Specification Panel */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="space-y-2 pb-5 border-b border-slate-200">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Subdomain {activeModule.index}</span>
                <span aria-hidden="true">·</span>
                <span>{activeModule.domainArea}</span>
                <span aria-hidden="true">·</span>
                <span className="text-blue-700 font-medium">{activeModule.keyMetric}</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                {activeModule.name}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {activeModule.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h4 className="text-xs font-semibold text-slate-500 mb-2">
                  Authorized Primary Actors
                </h4>
                <ul className="space-y-1.5 text-sm text-slate-800">
                  {activeModule.primaryActors.map((actor) => (
                    <li key={actor} className="flex items-center gap-2">
                      <span className="text-blue-700 font-mono text-xs" aria-hidden="true">
                        —
                      </span>
                      <span>{actor}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-500 mb-2">
                  Mapped Relational Entities
                </h4>
                <div className="flex flex-wrap gap-x-3 gap-y-1.5 font-mono text-xs text-slate-800">
                  {activeModule.coreEntities.map((entity, idx) => (
                    <span key={entity}>
                      <a
                        href="#database"
                        className="underline decoration-slate-300 hover:decoration-blue-700 hover:text-blue-700 transition-colors"
                      >
                        {entity}
                      </a>
                      {idx < activeModule.coreEntities.length - 1 && (
                        <span className="text-slate-300 ml-3" aria-hidden="true">
                          /
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h4 className="text-sm font-semibold text-slate-900">
                Enforced Domain Business Rules &amp; Invariants
              </h4>
              <ol className="space-y-2.5 text-sm text-slate-700">
                {activeModule.businessRules.map((rule, index) => (
                  <li key={rule} className="flex items-start gap-3">
                    <span className="font-mono text-xs text-blue-700 font-semibold mt-0.5 tabular-nums">
                      0{index + 1}
                    </span>
                    <span className="leading-relaxed">{rule}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        {/* Functional & Non-Functional Requirements Matrix */}
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                Software Requirements Specification (SRS) Catalog
              </h3>
              <p className="text-sm text-slate-600 mt-1">
                Traceable functional and quality attributes mapped to automated verification methods.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Segmented Filter Control */}
              <div
                role="group"
                aria-label="Filter requirements by category"
                className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg"
              >
                {(['All', 'Functional', 'Non-Functional'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setReqFilter(tab)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      reqFilter === tab
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter ID or keyword..."
                  aria-label="Search requirements"
                  className="pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 w-56"
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4 w-24">ID</th>
                    <th className="py-3 px-4 w-36">Module</th>
                    <th className="py-3 px-4">Specification</th>
                    <th className="py-3 px-4 w-32">Priority</th>
                    <th className="py-3 px-4 w-52">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredRequirements.length > 0 ? (
                    filteredRequirements.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-xs font-semibold text-blue-700 tabular-nums align-top">
                          {req.id}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium text-slate-700 align-top">
                          <div>{req.module}</div>
                          <div className="text-slate-400 mt-0.5">{req.type}</div>
                        </td>
                        <td className="py-3.5 px-4 align-top">
                          <div className="font-semibold text-slate-900">{req.title}</div>
                          <p className="text-slate-600 text-xs sm:text-sm mt-1 leading-relaxed">
                            {req.specification}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 align-top text-xs font-medium whitespace-nowrap">
                          {req.priority === 'Mandatory' && (
                            <span className="inline-flex items-center gap-1.5 text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Mandatory</span>
                            </span>
                          )}
                          {req.priority === 'High' && (
                            <span className="inline-flex items-center gap-1.5 text-amber-700">
                              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>High</span>
                            </span>
                          )}
                          {req.priority === 'Standard' && (
                            <span className="inline-flex items-center gap-1.5 text-slate-600">
                              <Info className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Standard</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 align-top text-xs font-mono text-slate-600">
                          {req.verificationMethod}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                        No requirements match your current filter.{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setReqFilter('All');
                            setSearchQuery('');
                          }}
                          className="text-blue-700 font-medium hover:underline cursor-pointer"
                        >
                          Reset filters
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* RBAC Authorization Matrix */}
        <div className="space-y-4">
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900">
              Role-Based Access Control (RBAC) Authorization Matrix
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Least-privilege access boundaries enforced by Express JWT middleware and scoped SQL
              queries.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Data Scope</th>
                    <th className="py-3 px-4">HR &amp; Attendance</th>
                    <th className="py-3 px-4">Payroll</th>
                    <th className="py-3 px-4">Procurement</th>
                    <th className="py-3 px-4">Projects</th>
                    <th className="py-3 px-4">Documents</th>
                    <th className="py-3 px-4">Audit Logs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {RBAC_MATRIX.map((row) => (
                    <tr key={row.role} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                        {row.role}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{row.scope}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700">{row.hris}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700">{row.payroll}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700">
                        {row.procurement}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700">{row.projects}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700">{row.documents}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700">{row.audit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
