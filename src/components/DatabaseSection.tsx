import { useMemo, useState } from 'react';
import { Check, Copy, Database, Download, KeyRound, Link2 } from 'lucide-react';
import { DB_RELATIONS, DB_TABLES, type DbTable } from '../data/erpData';

const NODE_WIDTH = 215;
const NODE_HEADER_H = 32;
const NODE_ROW_H = 22;

function getNodeHeight(table: DbTable) {
  const previewCols = Math.min(table.columns.length, 4);
  return NODE_HEADER_H + previewCols * NODE_ROW_H + 14;
}

function getCenterAnchor(table: DbTable) {
  const h = getNodeHeight(table);
  return {
    x: table.erdPos.x + NODE_WIDTH / 2,
    y: table.erdPos.y + h / 2,
  };
}

export function DatabaseSection() {
  const [selectedTableId, setSelectedTableId] = useState<string>('employees');
  const [inspectorTab, setInspectorTab] = useState<'columns' | 'ddl'>('columns');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [groupFilter, setGroupFilter] = useState<string>('All');

  const selectedTable =
    DB_TABLES.find((t) => t.id === selectedTableId) ?? DB_TABLES[0];

  const relatedTableIds = useMemo(() => {
    const ids = new Set<string>([selectedTableId]);
    DB_RELATIONS.forEach((rel) => {
      if (rel.fromTable === selectedTableId) ids.add(rel.toTable);
      if (rel.toTable === selectedTableId) ids.add(rel.fromTable);
    });
    return ids;
  }, [selectedTableId]);

  const fullSchemaSql = useMemo(() => {
    const header = `-- ERP-Based Office Management System — Normalized PostgreSQL 16 Schema\n-- 3NF / BCNF Relational Specification\n\n`;
    return header + DB_TABLES.map((t) => t.ddl).join('\n\n');
  }, []);

  const handleCopySql = async (sqlText: string, key: string) => {
    try {
      await navigator.clipboard.writeText(sqlText);
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored if blocked in restricted context
    }
  };

  const handleDownloadSql = () => {
    const blob = new Blob([fullSchemaSql], { type: 'text/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'erp_office_schema.sql';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const groups = [
    'All',
    'Identity & Org',
    'HR & Attendance',
    'Finance & Procurement',
    'Operations & Audit',
  ];

  return (
    <section id="database" className="py-16 lg:py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 space-y-10">
        {/* Section Heading + Export Action */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-medium text-blue-700 font-mono tabular-nums">
              02. Database Architecture &amp; Relational Schema
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 headline-balance">
              Entity-Relationship Diagram (ERD) &amp; Normalized SQL DDL
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Ten normalized relational tables structured in 3NF and BCNF with surrogate primary
              keys, foreign-key referential integrity, and deterministic check constraints. Click any
              entity on the diagram to inspect its attributes and DDL.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleCopySql(fullSchemaSql, 'all')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedId === 'all' ? (
                <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{copiedId === 'all' ? 'Copied Full SQL' : 'Copy Full Schema'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadSql}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export .SQL File</span>
            </button>
          </div>
        </div>

        {/* Schema Group Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter ERD entities by subsystem"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {groups.map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setGroupFilter(grp)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  groupFilter === grp
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {grp}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span>Selected: <strong className="font-mono text-slate-900">{selectedTable.name}</strong></span>
            <span aria-hidden="true">·</span>
            <span>Normal Form: <strong className="font-mono text-slate-900">{selectedTable.normalForm}</strong></span>
          </div>
        </div>

        {/* Two-Zone ERD Stage + Schema Inspector */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Interactive SVG ERD Canvas (7 cols) */}
          <div className="xl:col-span-7 bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-white flex items-center justify-between text-xs text-slate-600">
              <span className="font-medium text-slate-900 flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                Interactive Relational ERD Canvas
              </span>
              <span className="font-mono tabular-nums text-slate-500">
                10 Entities · 10 Cardinality Links
              </span>
            </div>

            <div className="overflow-x-auto p-3">
              <svg
                viewBox="0 0 1110 595"
                className="w-full min-w-[780px] h-auto select-none"
                role="img"
                aria-label="Interactive Entity Relationship Diagram for ERP Office Management System"
              >
                <defs>
                  <pattern id="erd-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path
                      d="M 24 0 L 0 0 0 24"
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="0.6"
                    />
                  </pattern>
                  <marker
                    id="crowsfoot"
                    viewBox="0 0 14 14"
                    refX="12"
                    refY="7"
                    markerWidth="10"
                    markerHeight="10"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 7 L 12 2 M 0 7 L 12 7 M 0 7 L 12 12" stroke="#1D4ED8" strokeWidth="1.5" fill="none" />
                  </marker>
                  <marker
                    id="crowsfoot-muted"
                    viewBox="0 0 14 14"
                    refX="12"
                    refY="7"
                    markerWidth="10"
                    markerHeight="10"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 7 L 12 2 M 0 7 L 12 7 M 0 7 L 12 12" stroke="#94A3B8" strokeWidth="1.3" fill="none" />
                  </marker>
                </defs>

                <rect width="1110" height="595" fill="url(#erd-grid)" />

                {/* Relationship Lines */}
                {DB_RELATIONS.map((rel, idx) => {
                  const fromT = DB_TABLES.find((t) => t.id === rel.fromTable);
                  const toT = DB_TABLES.find((t) => t.id === rel.toTable);
                  if (!fromT || !toT) return null;

                  const a = getCenterAnchor(fromT);
                  const b = getCenterAnchor(toT);
                  const isHighlighted =
                    rel.fromTable === selectedTableId || rel.toTable === selectedTableId;

                  const midX = (a.x + b.x) / 2;
                  const midY = (a.y + b.y) / 2;

                  return (
                    <g key={`${rel.fromTable}-${rel.toTable}-${idx}`}>
                      <path
                        d={`M ${a.x} ${a.y} Q ${midX} ${a.y} ${b.x} ${b.y}`}
                        fill="none"
                        stroke={isHighlighted ? '#1D4ED8' : '#CBD5E1'}
                        strokeWidth={isHighlighted ? 2.2 : 1.25}
                        strokeDasharray={isHighlighted ? undefined : '4 3'}
                        markerEnd={isHighlighted ? 'url(#crowsfoot)' : 'url(#crowsfoot-muted)'}
                      />
                      {isHighlighted && (
                        <g transform={`translate(${midX - 24}, ${midY - 10})`}>
                          <rect
                            width="48"
                            height="18"
                            rx="4"
                            fill="#EFF6FF"
                            stroke="#BFDBFE"
                            strokeWidth="1"
                          />
                          <text
                            x="24"
                            y="12.5"
                            textAnchor="middle"
                            fontSize="9.5"
                            fontFamily="IBM Plex Mono, monospace"
                            fontWeight="600"
                            fill="#1D4ED8"
                          >
                            {rel.cardinality}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* Entity Boxes */}
                {DB_TABLES.map((table) => {
                  const isSelected = table.id === selectedTableId;
                  const isRelated = relatedTableIds.has(table.id);
                  const matchesGroup =
                    groupFilter === 'All' || table.schemaGroup === groupFilter;
                  const opacity = matchesGroup ? (isRelated ? 1 : 0.72) : 0.28;
                  const previewCols = table.columns.slice(0, 4);
                  const boxH = getNodeHeight(table);

                  return (
                    <g
                      key={table.id}
                      transform={`translate(${table.erdPos.x}, ${table.erdPos.y})`}
                      onClick={() => setSelectedTableId(table.id)}
                      style={{ cursor: 'pointer', opacity }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect table ${table.name}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedTableId(table.id);
                        }
                      }}
                    >
                      <rect
                        width={NODE_WIDTH}
                        height={boxH}
                        rx="8"
                        fill="#FFFFFF"
                        stroke={isSelected ? '#1D4ED8' : isRelated ? '#64748B' : '#CBD5E1'}
                        strokeWidth={isSelected ? 2.2 : 1.2}
                      />
                      <path
                        d={`M 0 8 Q 0 0 8 0 L ${NODE_WIDTH - 8} 0 Q ${NODE_WIDTH} 0 ${NODE_WIDTH} 8 L ${NODE_WIDTH} ${NODE_HEADER_H} L 0 ${NODE_HEADER_H} Z`}
                        fill={isSelected ? '#1D4ED8' : '#0F172A'}
                      />
                      <text
                        x="12"
                        y="20.5"
                        fontSize="11.5"
                        fontFamily="IBM Plex Mono, monospace"
                        fontWeight="600"
                        fill="#FFFFFF"
                      >
                        {table.name}
                      </text>
                      <text
                        x={NODE_WIDTH - 10}
                        y="20.5"
                        textAnchor="end"
                        fontSize="9.5"
                        fontFamily="IBM Plex Mono, monospace"
                        fill="#CBD5E1"
                      >
                        {table.normalForm}
                      </text>

                      {previewCols.map((col, idx) => {
                        const rowY = NODE_HEADER_H + 17 + idx * NODE_ROW_H;
                        const isPk = col.constraints.includes('PK');
                        const isFk = col.constraints.includes('FK');
                        return (
                          <g key={col.name}>
                            <text
                              x="12"
                              y={rowY}
                              fontSize="10.5"
                              fontFamily="IBM Plex Mono, monospace"
                              fontWeight={isPk ? '600' : '400'}
                              fill={isPk ? '#1D4ED8' : isFk ? '#0F766E' : '#334155'}
                            >
                              {isPk ? 'PK ' : isFk ? 'FK ' : '   '}
                              {col.name}
                            </text>
                            <text
                              x={NODE_WIDTH - 10}
                              y={rowY}
                              textAnchor="end"
                              fontSize="9.5"
                              fontFamily="IBM Plex Mono, monospace"
                              fill="#94A3B8"
                            >
                              {col.type.split('(')[0]}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Schema Details & DDL Inspector (5 cols) */}
          <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-blue-700 font-semibold">
                  {selectedTable.schemaGroup} · {selectedTable.normalForm}
                </span>
                <div
                  role="tablist"
                  aria-label="Table specification view"
                  className="inline-flex p-0.5 bg-slate-100 rounded-lg"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={inspectorTab === 'columns'}
                    onClick={() => setInspectorTab('columns')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      inspectorTab === 'columns'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Attributes
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={inspectorTab === 'ddl'}
                    onClick={() => setInspectorTab('ddl')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      inspectorTab === 'ddl'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    SQL DDL
                  </button>
                </div>
              </div>

              <h3 className="font-display text-xl font-bold text-slate-900 font-mono">
                {selectedTable.name}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{selectedTable.summary}</p>
            </div>

            {inspectorTab === 'columns' ? (
              <div className="divide-y divide-slate-200 max-h-[460px] overflow-y-auto">
                {selectedTable.columns.map((col) => {
                  const isPk = col.constraints.includes('PK');
                  const isFk = col.constraints.includes('FK');
                  return (
                    <div key={col.name} className="px-5 py-3.5 hover:bg-slate-50/70 transition-colors">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-mono text-xs font-semibold text-slate-900">
                          {isPk && (
                            <KeyRound className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                          )}
                          {isFk && (
                            <Link2 className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                          )}
                          <span>{col.name}</span>
                        </div>
                        <span className="font-mono text-xs text-slate-500">{col.type}</span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                        <span className="font-mono text-slate-700">
                          {col.constraints.join(' · ')}
                        </span>
                        {col.fkRef && (
                          <>
                            <span aria-hidden="true">→</span>
                            <button
                              type="button"
                              onClick={() => {
                                const target = col.fkRef?.split('.')[0];
                                if (target) setSelectedTableId(target);
                              }}
                              className="font-mono text-blue-700 hover:underline cursor-pointer"
                            >
                              {col.fkRef}
                            </button>
                          </>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{col.description}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-5 bg-slate-950 text-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-slate-400">
                    PostgreSQL 16 DDL · {selectedTable.name}.sql
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopySql(selectedTable.ddl, selectedTable.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 bg-slate-800 rounded hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    {copiedId === selectedTable.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedId === selectedTable.id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="font-mono text-xs leading-relaxed overflow-x-auto text-slate-100">
                  <code>{selectedTable.ddl}</code>
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Normalization Proof Summary (1NF -> 2NF -> 3NF -> BCNF) */}
        <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <p className="font-mono text-xs font-semibold text-blue-700">1NF · Atomic Domains</p>
            <h4 className="font-display text-base font-semibold text-slate-900">
              Elimination of Repeating Groups
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Multi-valued employee attributes such as daily attendance stamps, leave applications,
              and assigned tasks are decomposed into dedicated child tables keyed by{' '}
              <code className="font-mono text-xs">employee_id</code>.
            </p>
          </div>
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <p className="font-mono text-xs font-semibold text-blue-700">2NF · Full Key Dependency</p>
            <h4 className="font-display text-base font-semibold text-slate-900">
              No Partial Composite Dependencies
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              All non-key columns depend on the entire primary key. Composite uniqueness rules such
              as <code className="font-mono text-xs">(employee_id, work_date)</code> protect
              chronological integrity without partial dependency leakage.
            </p>
          </div>
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
            <p className="font-mono text-xs font-semibold text-blue-700">3NF / BCNF · Zero Transitivity</p>
            <h4 className="font-display text-base font-semibold text-slate-900">
              Transitive Dependency Removal
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              Department budgets and role permissions reside strictly in{' '}
              <code className="font-mono text-xs">departments</code> and{' '}
              <code className="font-mono text-xs">roles</code> rather than being duplicated across
              employee or purchase order rows.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
