import { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

type UmlTab = 'usecase' | 'class' | 'sequence' | 'activity' | 'component';

interface UmlAnnotation {
  title: string;
  stereotype: string;
  summary: string;
  details: string[];
}

const UML_TABS: { id: UmlTab; label: string; notation: string }[] = [
  { id: 'usecase', label: 'Use Case Diagram', notation: 'UML 2.5 Behavioral' },
  { id: 'class', label: 'Class Diagram', notation: 'UML 2.5 Structural' },
  { id: 'sequence', label: 'Sequence Diagram', notation: 'UML 2.5 Interaction' },
  { id: 'activity', label: 'Activity Diagram', notation: 'UML 2.5 Swimlane' },
  { id: 'component', label: 'Deployment & Component', notation: 'UML 2.5 Physical' },
];

const SEQUENCE_STEPS = [
  {
    step: 1,
    from: 'Employee UI',
    to: 'API Gateway',
    label: '1. PATCH /api/v1/leaves/418/transition (Bearer JWT)',
    note: 'HR Officer triggers final approval action from the web console with signed Bearer token.',
  },
  {
    step: 2,
    from: 'API Gateway',
    to: 'RBAC Middleware',
    label: '2. verifyTokenAndRole(["HR_OFFICER"])',
    note: 'Middleware validates JWT signature, expiration, and confirms actor holds HR_OFFICER privileges.',
  },
  {
    step: 3,
    from: 'RBAC Middleware',
    to: 'LeaveService',
    label: '3. finalizeLeaveApproval(418, actorId)',
    note: 'Authorized request context is forwarded into the transactional HR domain service.',
  },
  {
    step: 4,
    from: 'LeaveService',
    to: 'PostgreSQL DB',
    label: '4. BEGIN; SELECT ... FOR UPDATE',
    note: 'Acquires pessimistic row lock on leave_requests and employees to prevent concurrent quota race conditions.',
  },
  {
    step: 5,
    from: 'LeaveService',
    to: 'PostgreSQL DB',
    label: '5. [balance >= days] UPDATE employees & leave_requests',
    note: 'Inside the alt fragment, remaining annual_leave_bal is decremented and workflow_state transitions to APPROVED.',
  },
  {
    step: 6,
    from: 'LeaveService',
    to: 'AuditLogger',
    label: '6. INSERT INTO audit_logs (actor_id, diff)',
    note: 'Records immutable audit trail entry containing before/after state diff before transaction commit.',
  },
  {
    step: 7,
    from: 'PostgreSQL DB',
    to: 'LeaveService',
    label: '7. COMMIT OK (200)',
    note: 'Database commits all three mutations atomically and releases row locks.',
  },
  {
    step: 8,
    from: 'API Gateway',
    to: 'Employee UI',
    label: '8. 200 OK { workflow_state: "APPROVED" }',
    note: 'Client updates leave status and displays updated annual leave balance.',
  },
];

const DEFAULT_ANNOTATIONS: Record<UmlTab, UmlAnnotation> = {
  usecase: {
    title: 'System Boundary & Actor Interactions',
    stereotype: 'Use Case Model · 5 Actors · 9 Use Cases',
    summary:
      'Captures functional scope between office stakeholders and the ERP boundary, highlighting mandatory JWT authentication via <<include>> and conditional budget escalation via <<extend>>.',
    details: [
      'Employee initiates attendance logging, leave submission, and self-service payslip retrieval.',
      'Department Manager oversees departmental leave sign-off, task assignment, and Tier-1 PO approval.',
      'HR Officer finalizes leave quotas and onboarding; Finance Officer owns payroll runs and budget checks.',
      'Every core use case unconditionally includes Authenticate (JWT) before execution.',
    ],
  },
  class: {
    title: 'Domain Object Model & Multiplicities',
    stereotype: 'Class Model · 7 Domain Classes',
    summary:
      'Translates bounded subdomains into strongly typed TypeScript & OOP domain entities with encapsulation modifiers (+ public, - private) and structural composition/aggregation links.',
    details: [
      'Department aggregates Employees (1 to 1..*) and owns Projects (1 to 0..*).',
      'Employee holds a single Role reference and composes LeaveRequest and PayrollRecord histories.',
      'PurchaseOrder enforces a budget-validation method prior to transitioning approvalState.',
    ],
  },
  sequence: {
    title: 'Transactional Leave Approval Sequence',
    stereotype: 'Interaction Model · 6 Lifelines · 8 Messages',
    summary:
      'Illustrates chronological message passing across presentation, RBAC middleware, service layer, and ACID PostgreSQL locks. Use the step controls to trace each synchronous invocation.',
    details: [
      'Enforces fail-fast 401/403 rejection in RBAC Middleware before touching database connections.',
      'Uses an alt combined fragment to branch safely between quota sufficiency and rollback.',
      'Guarantees audit_logs insertion inside the exact same ACID transaction boundary.',
    ],
  },
  activity: {
    title: 'Procurement Approval Swimlane Workflow',
    stereotype: 'Activity Model · 3 Swimlanes · Fork/Join',
    summary:
      'Models end-to-end organizational control flow for departmental purchase requisitions across Employee, Department Manager, and Finance/ERP Core swimlanes.',
    details: [
      'Decision diamond routes requisitions exceeding $2,500 or failing budget check.',
      'Synchronization fork executes budget deduction, vendor PO dispatch, and audit logging in parallel.',
      'Concentric final node guarantees closure only after immutable ledger persistence.',
    ],
  },
  component: {
    title: '3-Tier Physical Deployment Architecture',
    stereotype: 'Deployment & Component Model',
    summary:
      'Maps logical ERP modules onto concrete runtime artifacts: React SPA client bundle, Node.js/Express REST runtime, PostgreSQL 16 relational store, and encrypted document storage.',
    details: [
      'Client communicates exclusively over TLS 1.3 HTTPS REST endpoints using Bearer JWT headers.',
      'Stateless Express API nodes allow horizontal scaling behind a reverse proxy.',
      'PostgreSQL 16 handles transactional state while S3-compatible object storage holds SHA-256 verified files.',
    ],
  },
};

export function UmlSection() {
  const [activeTab, setActiveTab] = useState<UmlTab>('usecase');
  const [zoom, setZoom] = useState<number>(100);
  const [activeSeqStep, setActiveSeqStep] = useState<number>(1);
  const [selectedNote, setSelectedNote] = useState<UmlAnnotation | null>(null);

  const currentTabMeta = UML_TABS.find((t) => t.id === activeTab) ?? UML_TABS[0];
  const displayAnnotation = selectedNote ?? DEFAULT_ANNOTATIONS[activeTab];

  const handleTabSwitch = (tab: UmlTab) => {
    setActiveTab(tab);
    setSelectedNote(null);
  };

  return (
    <section id="uml" className="py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 space-y-10">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-medium text-blue-700 font-mono tabular-nums">
              03. Unified Modeling Language (UML 2.5) Suite
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 headline-balance">
              Behavioral, Structural &amp; Deployment UML Diagrams
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Five formal UML artifacts documenting actor responsibilities, object encapsulation,
              ACID sequence traces, swimlane approval gates, and physical tier deployment. Click
              elements inside any diagram to inspect architectural rationale.
            </p>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(80, z - 10))}
              aria-label="Zoom out diagram"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="font-mono text-xs tabular-nums text-slate-700 w-12 text-center">
              {zoom}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(130, z + 10))}
              aria-label="Zoom in diagram"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(100)}
              aria-label="Reset zoom"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* UML Diagram Selector Tabs */}
        <div
          role="tablist"
          aria-label="UML diagram types"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
        >
          {UML_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => handleTabSwitch(tab.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Two-Zone UML Stage (Left/Top Diagram Canvas + Right Annotation Deck) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Diagram Canvas (8 cols) */}
          <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-slate-900">{currentTabMeta.label}</span>
              <span className="font-mono text-slate-500">{currentTabMeta.notation}</span>
            </div>

            {/* Interactive Stepper specifically for Sequence Diagram */}
            {activeTab === 'sequence' && (
              <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-700">
                  <span className="font-mono font-semibold text-blue-700 tabular-nums">
                    Message {activeSeqStep}/8:
                  </span>{' '}
                  <span className="font-mono">{SEQUENCE_STEPS[activeSeqStep - 1].label}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveSeqStep((s) => Math.max(1, s - 1))}
                    disabled={activeSeqStep === 1}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-white border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSeqStep((s) => Math.min(8, s + 1))}
                    disabled={activeSeqStep === 8}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-slate-900 text-white rounded hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            <div className="overflow-auto p-4 bg-slate-50/40">
              <div
                style={{
                  transform: `scale(${zoom / 100})`,
                  transformOrigin: 'top left',
                  width: zoom > 100 ? `${zoom}%` : '100%',
                }}
                className="transition-transform duration-150"
              >
                {activeTab === 'usecase' && (
                  <UseCaseSvg onSelectNode={(note) => setSelectedNote(note)} />
                )}
                {activeTab === 'class' && (
                  <ClassDiagramSvg onSelectNode={(note) => setSelectedNote(note)} />
                )}
                {activeTab === 'sequence' && (
                  <SequenceDiagramSvg
                    activeStep={activeSeqStep}
                    onSelectStep={(step) => setActiveSeqStep(step)}
                  />
                )}
                {activeTab === 'activity' && (
                  <ActivityDiagramSvg onSelectNode={(note) => setSelectedNote(note)} />
                )}
                {activeTab === 'component' && (
                  <ComponentDiagramSvg onSelectNode={(note) => setSelectedNote(note)} />
                )}
              </div>
            </div>
          </div>

          {/* Right UML Specification & Rationale Deck (4 cols) */}
          <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="space-y-1.5 pb-4 border-b border-slate-200">
              <p className="font-mono text-xs text-blue-700 font-semibold">
                {displayAnnotation.stereotype}
              </p>
              <h3 className="font-display text-lg font-bold text-slate-900">
                {displayAnnotation.title}
              </h3>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{displayAnnotation.summary}</p>

            {activeTab === 'sequence' ? (
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-900">
                  Active Message Trace ({activeSeqStep} of 8)
                </p>
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="font-mono text-xs font-semibold text-blue-700">
                    {SEQUENCE_STEPS[activeSeqStep - 1].from} →{' '}
                    {SEQUENCE_STEPS[activeSeqStep - 1].to}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {SEQUENCE_STEPS[activeSeqStep - 1].note}
                  </p>
                </div>
                <ul className="space-y-1.5">
                  {SEQUENCE_STEPS.map((s) => (
                    <li key={s.step}>
                      <button
                        type="button"
                        onClick={() => setActiveSeqStep(s.step)}
                        className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-mono transition-colors cursor-pointer ${
                          s.step === activeSeqStep
                            ? 'bg-blue-50 text-blue-800 font-semibold'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {s.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <h4 className="text-xs font-semibold text-slate-900">
                  Architectural Rules &amp; Notes
                </h4>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                  {displayAnnotation.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2.5">
                      <span className="text-blue-700 font-mono text-xs mt-0.5" aria-hidden="true">
                        —
                      </span>
                      <span className="leading-relaxed">{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedNote && (
              <button
                type="button"
                onClick={() => setSelectedNote(null)}
                className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
              >
                Reset to diagram overview
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * 1. UML USE CASE DIAGRAM SVG
 * ========================================================================== */
function ActorStick({
  x,
  y,
  label,
  onClick,
}: {
  x: number;
  y: number;
  label: string;
  onClick: () => void;
}) {
  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={onClick}
      style={{ cursor: 'pointer' }}
      role="button"
      tabIndex={0}
    >
      <circle cx="0" cy="-22" r="10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
      <line x1="0" y1="-12" x2="0" y2="12" stroke="#0F172A" strokeWidth="1.8" />
      <line x1="-14" y1="-4" x2="14" y2="-4" stroke="#0F172A" strokeWidth="1.8" />
      <line x1="0" y1="12" x2="-11" y2="29" stroke="#0F172A" strokeWidth="1.8" />
      <line x1="0" y1="12" x2="11" y2="29" stroke="#0F172A" strokeWidth="1.8" />
      <text
        x="0"
        y="44"
        textAnchor="middle"
        fontSize="11"
        fontFamily="DM Sans, sans-serif"
        fontWeight="600"
        fill="#0F172A"
      >
        {label}
      </text>
    </g>
  );
}

function UseCaseOval({
  cx,
  cy,
  rx,
  ry,
  title,
  highlight = false,
  onClick,
}: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  title: string;
  highlight?: boolean;
  onClick: () => void;
}) {
  return (
    <g
      onClick={onClick}
      style={{ cursor: 'pointer' }}
      role="button"
      tabIndex={0}
    >
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill={highlight ? '#EFF6FF' : '#FFFFFF'}
        stroke={highlight ? '#1D4ED8' : '#334155'}
        strokeWidth={highlight ? 2 : 1.5}
      />
      <text
        x={cx}
        y={cy + 4}
        textAnchor="middle"
        fontSize="10.5"
        fontFamily="DM Sans, sans-serif"
        fontWeight="600"
        fill={highlight ? '#1E3A8A' : '#0F172A'}
      >
        {title}
      </text>
    </g>
  );
}

function UseCaseSvg({ onSelectNode }: { onSelectNode: (note: UmlAnnotation) => void }) {
  return (
    <svg
      viewBox="0 0 880 500"
      className="w-full min-w-[720px] h-auto select-none"
      role="img"
      aria-label="UML Use Case Diagram for ERP Office Management System"
    >
      <defs>
        <marker id="uml-dash-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 8 5 L 0 9" fill="none" stroke="#1D4ED8" strokeWidth="1.5" />
        </marker>
      </defs>

      {/* System Boundary */}
      <rect x="175" y="24" width="525" height="452" rx="10" fill="#FFFFFF" stroke="#475569" strokeWidth="1.8" />
      <text x="437" y="47" textAnchor="middle" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fill="#0F172A">
        ERP-Based Office Management System Boundary
      </text>

      {/* Left Actors */}
      <ActorStick
        x={70}
        y={105}
        label="Employee"
        onClick={() =>
          onSelectNode({
            title: 'Actor: Employee',
            stereotype: 'Primary Actor · Self-Service Scope',
            summary: 'Standard office staff member interacting with attendance, leave, tasks, and personal payslips.',
            details: [
              'Can record daily attendance once per calendar date.',
              'Submits leave requests and tracks assigned project tasks.',
              'Accesses own payroll slips and policy documents.',
            ],
          })
        }
      />
      <ActorStick
        x={70}
        y={260}
        label="Dept Manager"
        onClick={() =>
          onSelectNode({
            title: 'Actor: Department Manager',
            stereotype: 'Primary Actor · Departmental Scope',
            summary: 'Supervises assigned organizational unit, approves Tier-1 leave/procurement, and manages projects.',
            details: [
              'Reviews and approves departmental leave applications.',
              'Creates projects, assigns tasks, and signs purchase requisitions.',
            ],
          })
        }
      />
      <ActorStick
        x={70}
        y={410}
        label="System Admin"
        onClick={() =>
          onSelectNode({
            title: 'Actor: System Admin',
            stereotype: 'Administrative Actor · Global Governance',
            summary: 'Configures RBAC roles, departments, fixed office assets, and audits security logs.',
            details: [
              'Manages user role assignments and asset inventory custody.',
              'Reads immutable audit_logs for compliance verification.',
            ],
          })
        }
      />

      {/* Right Actors */}
      <ActorStick
        x={805}
        y={155}
        label="HR Officer"
        onClick={() =>
          onSelectNode({
            title: 'Actor: HR Officer',
            stereotype: 'Secondary / Operational Actor',
            summary: 'Maintains workforce profiles, verifies annual leave quotas, and exports attendance summaries.',
            details: [
              'Finalizes leave quota deductions inside ACID transactions.',
              'Publishes corporate HR policies into Document Vault.',
            ],
          })
        }
      />
      <ActorStick
        x={805}
        y={355}
        label="Finance Officer"
        onClick={() =>
          onSelectNode({
            title: 'Actor: Finance Officer',
            stereotype: 'Secondary / Financial Actor',
            summary: 'Executes monthly payroll runs and enforces departmental quarterly budget thresholds.',
            details: [
              'Generates locked payroll_records for every active employee.',
              'Provides final sign-off on purchase orders exceeding $2,500.',
            ],
          })
        }
      />

      {/* Use Cases */}
      <UseCaseOval
        cx={330}
        cy={100}
        rx={95}
        ry={23}
        title="Log Daily Attendance"
        onClick={() =>
          onSelectNode({
            title: 'UC-01: Log Daily Attendance',
            stereotype: 'Use Case · HR & Attendance',
            summary: 'Records check-in/out UTC timestamps and flags late arrivals past 09:15.',
            details: ['Includes UC-09 (Authenticate JWT).', 'Writes to attendance_logs table.'],
          })
        }
      />
      <UseCaseOval
        cx={330}
        cy={168}
        rx={95}
        ry={23}
        title="Submit Leave Request"
        onClick={() =>
          onSelectNode({
            title: 'UC-02: Submit Leave Request',
            stereotype: 'Use Case · HR & Attendance',
            summary: 'Allows employee to request annual, sick, or unpaid leave dates.',
            details: ['Initial state set to PENDING_MGR.', 'Requires manager approval before HR verification.'],
          })
        }
      />
      <UseCaseOval
        cx={565}
        cy={168}
        rx={95}
        ry={23}
        title="Verify & Deduct Quota"
        onClick={() =>
          onSelectNode({
            title: 'UC-03: Verify & Deduct Quota',
            stereotype: 'Use Case · HR & Attendance',
            summary: 'HR Officer validates remaining annual_leave_bal and commits leave approval.',
            details: ['Uses SELECT ... FOR UPDATE row locking.', 'Emits audit_logs record.'],
          })
        }
      />
      <UseCaseOval
        cx={330}
        cy={245}
        rx={95}
        ry={23}
        title="Manage Dept Tasks"
        onClick={() =>
          onSelectNode({
            title: 'UC-04: Manage Dept Tasks',
            stereotype: 'Use Case · Project Execution',
            summary: 'Managers allocate tasks within projects while employees update execution state.',
            details: ['Enforces Todo -> In Progress -> Review -> Done transitions.'],
          })
        }
      />
      <UseCaseOval
        cx={330}
        cy={320}
        rx={95}
        ry={23}
        title="Raise Purchase Order"
        onClick={() =>
          onSelectNode({
            title: 'UC-05: Raise Purchase Order',
            stereotype: 'Use Case · Procurement',
            summary: 'Submits departmental equipment or vendor requisition for budget validation.',
            details: ['Extended by Finance Budget Approval when amount > $2,500.'],
          })
        }
      />
      <UseCaseOval
        cx={565}
        cy={320}
        rx={95}
        ry={23}
        title="Validate Budget & Payroll"
        onClick={() =>
          onSelectNode({
            title: 'UC-06: Validate Budget & Payroll',
            stereotype: 'Use Case · Finance Core',
            summary: 'Finance Officer approves PO spend against quarterly cap and runs monthly payroll.',
            details: ['Locks payroll_records upon disbursement.'],
          })
        }
      />
      <UseCaseOval
        cx={330}
        cy={395}
        rx={95}
        ry={23}
        title="Inspect Audit Logs"
        onClick={() =>
          onSelectNode({
            title: 'UC-07: Inspect Audit Logs',
            stereotype: 'Use Case · Security Governance',
            summary: 'System Admin queries append-only mutation history across all ERP modules.',
            details: ['Read-only inspection with entity_table and actor_id filtering.'],
          })
        }
      />
      <UseCaseOval
        cx={565}
        cy={98}
        rx={95}
        ry={23}
        title="Authenticate (JWT)"
        highlight
        onClick={() =>
          onSelectNode({
            title: 'UC-08: Authenticate (JWT)',
            stereotype: 'Included Security Use Case',
            summary: 'Mandatory credential and Bearer JWT validation included by all ERP use cases.',
            details: ['Binds employee_id, role_code, and department_id into request context.'],
          })
        }
      />

      {/* Actor Associations (Solid Lines) */}
      <line x1="88" y1="100" x2="235" y2="100" stroke="#64748B" strokeWidth="1.3" />
      <line x1="88" y1="115" x2="235" y2="168" stroke="#64748B" strokeWidth="1.3" />
      <line x1="88" y1="125" x2="235" y2="245" stroke="#64748B" strokeWidth="1.3" />

      <line x1="88" y1="255" x2="235" y2="174" stroke="#64748B" strokeWidth="1.3" />
      <line x1="88" y1="260" x2="235" y2="248" stroke="#64748B" strokeWidth="1.3" />
      <line x1="88" y1="270" x2="235" y2="320" stroke="#64748B" strokeWidth="1.3" />

      <line x1="88" y1="408" x2="235" y2="395" stroke="#64748B" strokeWidth="1.3" />

      <line x1="786" y1="155" x2="660" y2="168" stroke="#64748B" strokeWidth="1.3" />
      <line x1="786" y1="350" x2="660" y2="322" stroke="#64748B" strokeWidth="1.3" />

      {/* UML <<include>> & <<extend>> Dashed Arrows */}
      <line
        x1="425"
        y1="100"
        x2="466"
        y2="98"
        stroke="#1D4ED8"
        strokeWidth="1.3"
        strokeDasharray="4 3"
        markerEnd="url(#uml-dash-arrow)"
      />
      <text x="446" y="90" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#1D4ED8">
        &lt;&lt;include&gt;&gt;
      </text>

      <line
        x1="425"
        y1="168"
        x2="508"
        y2="121"
        stroke="#1D4ED8"
        strokeWidth="1.3"
        strokeDasharray="4 3"
        markerEnd="url(#uml-dash-arrow)"
      />
      <text x="455" y="138" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#1D4ED8">
        &lt;&lt;include&gt;&gt;
      </text>

      <line
        x1="470"
        y1="320"
        x2="429"
        y2="320"
        stroke="#0F766E"
        strokeWidth="1.3"
        strokeDasharray="4 3"
        markerEnd="url(#uml-dash-arrow)"
      />
      <text x="448" y="309" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="#0F766E">
        &lt;&lt;extend&gt;&gt;
      </text>
    </svg>
  );
}

/* ============================================================================
 * 2. UML CLASS DIAGRAM SVG
 * ========================================================================== */
function UmlClassBox({
  x,
  y,
  w,
  name,
  attrs,
  methods,
  onClick,
}: {
  x: number;
  y: number;
  w: number;
  name: string;
  attrs: string[];
  methods: string[];
  onClick: () => void;
}) {
  const headerH = 28;
  const attrH = attrs.length * 16 + 10;
  const methH = methods.length * 16 + 10;
  const totalH = headerH + attrH + methH;

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={onClick}
      style={{ cursor: 'pointer' }}
      role="button"
      tabIndex={0}
    >
      <rect width={w} height={totalH} rx="4" fill="#FFFFFF" stroke="#334155" strokeWidth="1.5" />
      <rect width={w} height={headerH} fill="#0F172A" />
      <text
        x={w / 2}
        y="18.5"
        textAnchor="middle"
        fontSize="11.5"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontWeight="700"
        fill="#FFFFFF"
      >
        {name}
      </text>
      <line x1="0" y1={headerH + attrH} x2={w} y2={headerH + attrH} stroke="#CBD5E1" strokeWidth="1.2" />

      {attrs.map((attr, idx) => (
        <text
          key={attr}
          x="10"
          y={headerH + 16 + idx * 16}
          fontSize="10"
          fontFamily="IBM Plex Mono, monospace"
          fill="#334155"
        >
          {attr}
        </text>
      ))}

      {methods.map((meth, idx) => (
        <text
          key={meth}
          x="10"
          y={headerH + attrH + 16 + idx * 16}
          fontSize="10"
          fontFamily="IBM Plex Mono, monospace"
          fill="#1D4ED8"
        >
          {meth}
        </text>
      ))}
    </g>
  );
}

function ClassDiagramSvg({ onSelectNode }: { onSelectNode: (note: UmlAnnotation) => void }) {
  return (
    <svg
      viewBox="0 0 900 540"
      className="w-full min-w-[740px] h-auto select-none"
      role="img"
      aria-label="UML Class Diagram for ERP Office Management System"
    >
      {/* Connectors with UML Multiplicity */}
      {/* Department -> Employee (Aggregation) */}
      <line x1="230" y1="90" x2="310" y2="90" stroke="#475569" strokeWidth="1.5" />
      <polygon points="230,90 238,85 246,90 238,95" fill="#FFFFFF" stroke="#475569" strokeWidth="1.5" />
      <text x="248" y="80" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#0F172A">1</text>
      <text x="292" y="80" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#0F172A">1..*</text>

      {/* Role -> Employee */}
      <line x1="590" y1="90" x2="660" y2="90" stroke="#475569" strokeWidth="1.5" />
      <text x="598" y="80" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#0F172A">0..*</text>
      <text x="645" y="80" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#0F172A">1</text>

      {/* Employee -> LeaveRequest (Composition) */}
      <line x1="395" y1="192" x2="145" y2="290" stroke="#475569" strokeWidth="1.5" />
      <polygon points="395,192 385,191 381,200 391,200" fill="#0F172A" />
      <text x="155" y="282" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#0F172A">0..*</text>

      {/* Employee -> PayrollRecord (Composition) */}
      <line x1="450" y1="192" x2="450" y2="290" stroke="#475569" strokeWidth="1.5" />
      <polygon points="450,192 445,200 450,208 455,200" fill="#0F172A" />
      <text x="458" y="280" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#0F172A">0..*</text>

      {/* Department -> PurchaseOrder */}
      <line x1="125" y1="176" x2="125" y2="415" stroke="#94A3B8" strokeWidth="1.3" strokeDasharray="4 3" />
      <line x1="125" y1="415" x2="660" y2="415" stroke="#94A3B8" strokeWidth="1.3" strokeDasharray="4 3" />
      <text x="635" y="405" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#475569">0..*</text>

      {/* Employee -> Project */}
      <line x1="515" y1="192" x2="735" y2="290" stroke="#475569" strokeWidth="1.5" />
      <text x="710" y="280" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#0F172A">0..*</text>

      <UmlClassBox
        x={20}
        y={30}
        w={210}
        name="Department"
        attrs={['- departmentId: number', '- deptCode: string', '- quarterlyBudget: Decimal']}
        methods={['+ allocateBudget(amt)', '+ getHeadcount(): number']}
        onClick={() =>
          onSelectNode({
            title: 'Class: Department',
            stereotype: 'Domain Aggregate Root',
            summary: 'Encapsulates departmental budget limits and aggregates staff members.',
            details: ['Maps 1:1 to departments table.', 'Guards quarterlyBudget invariants.'],
          })
        }
      />

      <UmlClassBox
        x={310}
        y={25}
        w={280}
        name="Employee"
        attrs={[
          '- employeeId: number',
          '- fullName: string',
          '- baseSalary: Decimal',
          '- annualLeaveBal: number',
        ]}
        methods={['+ checkIn(ts): Attendance', '+ deductLeave(days): void']}
        onClick={() =>
          onSelectNode({
            title: 'Class: Employee',
            stereotype: 'Core Entity Class',
            summary: 'Central domain class owning authentication identity, compensation grade, and leave quota.',
            details: ['Composes LeaveRequest and PayrollRecord.', 'Delegates permission checks to Role.'],
          })
        }
      />

      <UmlClassBox
        x={660}
        y={30}
        w={220}
        name="Role"
        attrs={['- roleId: number', '- roleCode: ErpRole', '- permissions: JSONB']}
        methods={['+ hasPermission(mod): bool']}
        onClick={() =>
          onSelectNode({
            title: 'Class: Role',
            stereotype: 'Authorization Value Object',
            summary: 'Defines RBAC capability flags validated on every API route.',
            details: ['Immutable permission catalog per roleCode.'],
          })
        }
      />

      <UmlClassBox
        x={20}
        y={290}
        w={245}
        name="LeaveRequest"
        attrs={['- leaveId: number', '- leaveType: LeaveType', '- workflowState: State']}
        methods={['+ approve(actorId): void', '+ reject(reason): void']}
        onClick={() =>
          onSelectNode({
            title: 'Class: LeaveRequest',
            stereotype: 'State-Tracked Entity',
            summary: 'Manages multi-stage approval state machine from submission to HR deduction.',
            details: ['Transitions: PENDING_MGR -> HR_VERIFIED -> APPROVED.'],
          })
        }
      />

      <UmlClassBox
        x={325}
        y={290}
        w={255}
        name="PayrollRecord"
        attrs={['- payrollId: number', '- payPeriod: string', '- netDisbursed: Decimal']}
        methods={['+ calculateNet(): Decimal', '+ lockPeriod(): void']}
        onClick={() =>
          onSelectNode({
            title: 'Class: PayrollRecord',
            stereotype: 'Financial Snapshot Class',
            summary: 'Computes deterministic monthly pay and locks record once disbursed.',
            details: ['Prevents retroactive edits after lockPeriod() executes.'],
          })
        }
      />

      <UmlClassBox
        x={645}
        y={290}
        w={235}
        name="PurchaseOrder"
        attrs={['- poId: number', '- totalAmount: Decimal', '- approvalStatus: Status']}
        methods={['+ checkBudgetCap(): bool', '+ signOrder(role): void']}
        onClick={() =>
          onSelectNode({
            title: 'Class: PurchaseOrder',
            stereotype: 'Procurement Aggregate',
            summary: 'Validates vendor order totals against owning Department quarterlyBudget.',
            details: ['Requires Finance sign-off when exceeding departmental threshold.'],
          })
        }
      />
    </svg>
  );
}

/* ============================================================================
 * 3. UML SEQUENCE DIAGRAM SVG
 * ========================================================================== */
function SequenceDiagramSvg({
  activeStep,
  onSelectStep,
}: {
  activeStep: number;
  onSelectStep: (step: number) => void;
}) {
  const lifelines = [
    { name: 'Employee UI', x: 75 },
    { name: 'API Gateway', x: 220 },
    { name: 'RBAC Guard', x: 365 },
    { name: 'LeaveService', x: 510 },
    { name: 'PostgreSQL', x: 660 },
    { name: 'AuditLogger', x: 805 },
  ];

  const messages = [
    { step: 1, fromX: 75, toX: 220, y: 112, label: '1: PATCH /leaves/418', dashed: false },
    { step: 2, fromX: 220, toX: 365, y: 152, label: '2: verifyJWT(HR_OFFICER)', dashed: false },
    { step: 3, fromX: 365, toX: 510, y: 192, label: '3: finalizeLeaveApproval()', dashed: false },
    { step: 4, fromX: 510, toX: 660, y: 236, label: '4: BEGIN; SELECT FOR UPDATE', dashed: false },
    { step: 5, fromX: 510, toX: 660, y: 298, label: '5: UPDATE employees & leaves', dashed: false },
    { step: 6, fromX: 510, toX: 805, y: 344, label: '6: INSERT audit_logs', dashed: false },
    { step: 7, fromX: 660, toX: 510, y: 392, label: '7: COMMIT OK', dashed: true },
    { step: 8, fromX: 220, toX: 75, y: 432, label: '8: 200 OK { APPROVED }', dashed: true },
  ];

  return (
    <svg
      viewBox="0 0 885 480"
      className="w-full min-w-[740px] h-auto select-none"
      role="img"
      aria-label="UML Sequence Diagram for ACID Leave Approval"
    >
      <defs>
        <marker id="seq-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#1D4ED8" />
        </marker>
        <marker id="seq-arrow-idle" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#64748B" />
        </marker>
      </defs>

      {/* Alt Combined Fragment Box */}
      <rect x="465" y="258" width="380" height="152" rx="4" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.2" />
      <rect x="465" y="258" width="125" height="20" fill="#E2E8F0" />
      <text x="473" y="272" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="700" fill="#0F172A">
        alt [bal &gt;= days]
      </text>

      {/* Lifelines */}
      {lifelines.map((ll) => (
        <g key={ll.name}>
          <rect
            x={ll.x - 56}
            y="24"
            width="112"
            height="34"
            rx="5"
            fill="#0F172A"
          />
          <text
            x={ll.x}
            y="45"
            textAnchor="middle"
            fontSize="11"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="600"
            fill="#FFFFFF"
          >
            {ll.name}
          </text>
          <line
            x1={ll.x}
            y1="58"
            x2={ll.x}
            y2="460"
            stroke="#CBD5E1"
            strokeWidth="1.4"
            strokeDasharray="5 4"
          />
        </g>
      ))}

      {/* Activation Bars */}
      <rect x="214" y="106" width="12" height="334" fill="#E2E8F0" stroke="#64748B" strokeWidth="1" />
      <rect x="359" y="148" width="12" height="50" fill="#E2E8F0" stroke="#64748B" strokeWidth="1" />
      <rect x="504" y="188" width="12" height="218" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1" />
      <rect x="654" y="232" width="12" height="168" fill="#E2E8F0" stroke="#64748B" strokeWidth="1" />

      {/* Messages */}
      {messages.map((m) => {
        const isActive = m.step === activeStep;
        const midX = (m.fromX + m.toX) / 2;
        return (
          <g
            key={m.step}
            onClick={() => onSelectStep(m.step)}
            style={{ cursor: 'pointer' }}
            role="button"
            tabIndex={0}
          >
            <line
              x1={m.fromX}
              y1={m.y}
              x2={m.toX}
              y2={m.y}
              stroke={isActive ? '#1D4ED8' : '#64748B'}
              strokeWidth={isActive ? 2.4 : 1.4}
              strokeDasharray={m.dashed ? '5 3' : undefined}
              markerEnd={isActive ? 'url(#seq-arrow-active)' : 'url(#seq-arrow-idle)'}
            />
            <rect
              x={midX - 88}
              y={m.y - 17}
              width="176"
              height="15"
              rx="3"
              fill={isActive ? '#EFF6FF' : '#FFFFFF'}
            />
            <text
              x={midX}
              y={m.y - 6}
              textAnchor="middle"
              fontSize="9.5"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight={isActive ? '700' : '500'}
              fill={isActive ? '#1D4ED8' : '#334155'}
            >
              {m.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ============================================================================
 * 4. UML ACTIVITY DIAGRAM SVG (3 SWIMLANES)
 * ========================================================================== */
function ActivityDiagramSvg({ onSelectNode }: { onSelectNode: (note: UmlAnnotation) => void }) {
  return (
    <svg
      viewBox="0 0 860 510"
      className="w-full min-w-[720px] h-auto select-none"
      role="img"
      aria-label="UML Activity Diagram with Swimlanes for Purchase Order Lifecycle"
    >
      <defs>
        <marker id="act-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#334155" />
        </marker>
      </defs>

      {/* Swimlane Columns */}
      <rect x="20" y="20" width="270" height="470" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
      <rect x="290" y="20" width="275" height="470" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
      <rect x="565" y="20" width="275" height="470" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />

      <rect x="20" y="20" width="270" height="34" fill="#0F172A" />
      <rect x="290" y="20" width="275" height="34" fill="#1E293B" />
      <rect x="565" y="20" width="275" height="34" fill="#0F172A" />

      <text x="155" y="41" textAnchor="middle" fontSize="11.5" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fill="#FFFFFF">
        Requester / Employee
      </text>
      <text x="427" y="41" textAnchor="middle" fontSize="11.5" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fill="#FFFFFF">
        Department Manager
      </text>
      <text x="702" y="41" textAnchor="middle" fontSize="11.5" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fill="#FFFFFF">
        Finance &amp; ERP Core
      </text>

      {/* Initial Node */}
      <circle cx="155" cy="84" r="11" fill="#0F172A" />
      <line x1="155" y1="95" x2="155" y2="122" stroke="#334155" strokeWidth="1.5" markerEnd="url(#act-arrow)" />

      {/* Action 1 */}
      <g
        onClick={() =>
          onSelectNode({
            title: 'Activity: Create Purchase Requisition',
            stereotype: 'Swimlane 1 · Employee Action',
            summary: 'Employee enters vendor quote, unit cost, and justification.',
            details: ['Saved as REQUESTED in purchase_orders.'],
          })
        }
        style={{ cursor: 'pointer' }}
      >
        <rect x="65" y="126" width="180" height="42" rx="16" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
        <text x="155" y="151" textAnchor="middle" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="#1E3A8A">
          Create PO Requisition
        </text>
      </g>

      <line x1="245" y1="147" x2="338" y2="147" stroke="#334155" strokeWidth="1.5" markerEnd="url(#act-arrow)" />

      {/* Action 2 */}
      <g
        onClick={() =>
          onSelectNode({
            title: 'Activity: Departmental Scope Review',
            stereotype: 'Swimlane 2 · Manager Gate',
            summary: 'Department Manager confirms operational need and signs Tier-1 approval.',
            details: ['Updates status to MGR_SIGNED.'],
          })
        }
        style={{ cursor: 'pointer' }}
      >
        <rect x="342" y="126" width="170" height="42" rx="16" fill="#FFFFFF" stroke="#334155" strokeWidth="1.5" />
        <text x="427" y="151" textAnchor="middle" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="#0F172A">
          Review Dept Need
        </text>
      </g>

      <line x1="427" y1="168" x2="427" y2="205" stroke="#334155" strokeWidth="1.5" markerEnd="url(#act-arrow)" />

      {/* Decision Diamond 1 */}
      <polygon points="427,208 467,236 427,264 387,236" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
      <text x="427" y="240" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono, monospace" fontWeight="600" fill="#92400E">
        Approved?
      </text>

      {/* Reject branch back to Employee */}
      <line x1="387" y1="236" x2="249" y2="236" stroke="#DC2626" strokeWidth="1.4" markerEnd="url(#act-arrow)" />
      <text x="315" y="228" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#DC2626">
        [No]
      </text>
      <rect x="65" y="216" width="180" height="40" rx="16" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.4" />
      <text x="155" y="240" textAnchor="middle" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="#991B1B">
        Notify Rejection
      </text>

      {/* Yes branch to Finance */}
      <line x1="467" y1="236" x2="608" y2="236" stroke="#334155" strokeWidth="1.5" markerEnd="url(#act-arrow)" />
      <text x="535" y="228" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#059669">
        [Yes]
      </text>

      {/* Finance Budget Check */}
      <g
        onClick={() =>
          onSelectNode({
            title: 'Activity: SQL Budget Guardrail Check',
            stereotype: 'Swimlane 3 · Finance Validation',
            summary: 'Runs PostgreSQL CTE comparing committed spend + PO total against department quarterly_budget.',
            details: ['Blocks approval if remaining quarterly budget is negative.'],
          })
        }
        style={{ cursor: 'pointer' }}
      >
        <rect x="612" y="215" width="180" height="42" rx="16" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
        <text x="702" y="240" textAnchor="middle" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="#1E3A8A">
          Check Budget Cap
        </text>
      </g>

      <line x1="702" y1="257" x2="702" y2="288" stroke="#334155" strokeWidth="1.5" markerEnd="url(#act-arrow)" />

      {/* Fork Bar */}
      <rect x="605" y="292" width="194" height="6" rx="2" fill="#0F172A" />

      <line x1="650" y1="298" x2="650" y2="332" stroke="#334155" strokeWidth="1.4" markerEnd="url(#act-arrow)" />
      <line x1="755" y1="298" x2="755" y2="332" stroke="#334155" strokeWidth="1.4" markerEnd="url(#act-arrow)" />

      <rect x="580" y="336" width="115" height="38" rx="12" fill="#FFFFFF" stroke="#334155" strokeWidth="1.4" />
      <text x="637" y="359" textAnchor="middle" fontSize="10" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="#0F172A">
        Commit Ledger
      </text>

      <rect x="708" y="336" width="115" height="38" rx="12" fill="#FFFFFF" stroke="#334155" strokeWidth="1.4" />
      <text x="765" y="359" textAnchor="middle" fontSize="10" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="#0F172A">
        Emit Audit Log
      </text>

      <line x1="650" y1="374" x2="650" y2="404" stroke="#334155" strokeWidth="1.4" markerEnd="url(#act-arrow)" />
      <line x1="755" y1="374" x2="755" y2="404" stroke="#334155" strokeWidth="1.4" markerEnd="url(#act-arrow)" />

      {/* Join Bar */}
      <rect x="605" y="408" width="194" height="6" rx="2" fill="#0F172A" />
      <line x1="702" y1="414" x2="702" y2="442" stroke="#334155" strokeWidth="1.5" markerEnd="url(#act-arrow)" />

      {/* Final Node */}
      <circle cx="702" cy="460" r="13" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
      <circle cx="702" cy="460" r="8" fill="#0F172A" />
    </svg>
  );
}

/* ============================================================================
 * 5. UML COMPONENT & DEPLOYMENT DIAGRAM SVG
 * ========================================================================== */
function ComponentDiagramSvg({ onSelectNode }: { onSelectNode: (note: UmlAnnotation) => void }) {
  return (
    <svg
      viewBox="0 0 880 430"
      className="w-full min-w-[720px] h-auto select-none"
      role="img"
      aria-label="UML Component and Deployment Architecture Diagram"
    >
      <defs>
        <marker id="comp-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="#1D4ED8" />
        </marker>
      </defs>

      {/* Node 1: Client Browser */}
      <g
        onClick={() =>
          onSelectNode({
            title: 'Deployment Node: Client Workstation',
            stereotype: '<<executionEnvironment>> Browser SPA',
            summary: 'Serves optimized React 19 + TypeScript + Tailwind CSS bundle over HTTPS.',
            details: ['Stores short-lived session context.', 'Renders role-filtered ERP modules.'],
          })
        }
        style={{ cursor: 'pointer' }}
      >
        <rect x="30" y="70" width="210" height="270" rx="6" fill="#FFFFFF" stroke="#334155" strokeWidth="1.6" />
        <text x="135" y="96" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#64748B">
          &lt;&lt;device&gt;&gt;
        </text>
        <text x="135" y="114" textAnchor="middle" fontSize="12.5" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fill="#0F172A">
          Client Browser SPA
        </text>

        <rect x="52" y="142" width="166" height="58" rx="4" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.3" />
        <text x="135" y="165" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#1D4ED8">
          &lt;&lt;component&gt;&gt;
        </text>
        <text x="135" y="183" textAnchor="middle" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="#0F172A">
          React 19 ERP Portal
        </text>

        <rect x="52" y="224" width="166" height="58" rx="4" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.2" />
        <text x="135" y="247" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#64748B">
          &lt;&lt;component&gt;&gt;
        </text>
        <text x="135" y="265" textAnchor="middle" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="#0F172A">
          Typed API Client
        </text>
      </g>

      {/* Link Client -> API Server */}
      <line x1="240" y1="185" x2="322" y2="185" stroke="#1D4ED8" strokeWidth="1.8" markerEnd="url(#comp-arrow)" />
      <text x="281" y="172" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#1D4ED8">
        HTTPS / JWT
      </text>

      {/* Node 2: Application Server */}
      <g
        onClick={() =>
          onSelectNode({
            title: 'Deployment Node: Express API Runtime',
            stereotype: '<<container>> Node.js 22 + Express',
            summary: 'Hosts stateless REST controllers, JWT RBAC middleware, and transactional services.',
            details: ['Enforces parameterized queries and ACID transaction boundaries.'],
          })
        }
        style={{ cursor: 'pointer' }}
      >
        <rect x="326" y="45" width="265" height="335" rx="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
        <text x="458" y="70" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#64748B">
          &lt;&lt;container&gt;&gt;
        </text>
        <text x="458" y="88" textAnchor="middle" fontSize="12.5" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fill="#0F172A">
          Node.js / Express Tier
        </text>

        <rect x="348" y="108" width="220" height="52" rx="4" fill="#F8FAFC" stroke="#475569" strokeWidth="1.2" />
        <text x="458" y="130" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#64748B">
          &lt;&lt;middleware&gt;&gt;
        </text>
        <text x="458" y="147" textAnchor="middle" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="#0F172A">
          RBAC &amp; JWT Verifier
        </text>

        <rect x="348" y="178" width="220" height="52" rx="4" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.3" />
        <text x="458" y="200" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#1D4ED8">
          &lt;&lt;component&gt;&gt;
        </text>
        <text x="458" y="217" textAnchor="middle" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="#0F172A">
          HR &amp; Payroll Engine
        </text>

        <rect x="348" y="246" width="220" height="52" rx="4" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.3" />
        <text x="458" y="268" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#1D4ED8">
          &lt;&lt;component&gt;&gt;
        </text>
        <text x="458" y="285" textAnchor="middle" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600" fill="#0F172A">
          Procurement &amp; Docs API
        </text>

        <rect x="348" y="314" width="220" height="46" rx="4" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.2" />
        <text x="458" y="341" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono, monospace" fontWeight="600" fill="#334155">
          pg Pool &amp; Audit Emitter
        </text>
      </g>

      {/* Links API -> Data Tier */}
      <line x1="591" y1="150" x2="660" y2="125" stroke="#1D4ED8" strokeWidth="1.8" markerEnd="url(#comp-arrow)" />
      <text x="626" y="122" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#1D4ED8">
        TCP/TLS
      </text>

      <line x1="591" y1="275" x2="660" y2="295" stroke="#475569" strokeWidth="1.5" markerEnd="url(#comp-arrow)" />
      <text x="626" y="305" textAnchor="middle" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fill="#475569">
        S3 API
      </text>

      {/* Node 3: PostgreSQL */}
      <g
        onClick={() =>
          onSelectNode({
            title: 'Deployment Node: PostgreSQL 16 Primary',
            stereotype: '<<database>> Relational Store',
            summary: 'Persists all 10 normalized ERP tables, foreign keys, and append-only audit logs.',
            details: ['Configured with connection pooling and automated daily snapshots.'],
          })
        }
        style={{ cursor: 'pointer' }}
      >
        <rect x="664" y="65" width="186" height="125" rx="6" fill="#0F172A" />
        <text x="757" y="98" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#94A3B8">
          &lt;&lt;database&gt;&gt;
        </text>
        <text x="757" y="120" textAnchor="middle" fontSize="12.5" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fill="#FFFFFF">
          PostgreSQL 16
        </text>
        <text x="757" y="146" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#CBD5E1">
          3NF / BCNF Core
        </text>
        <text x="757" y="165" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#CBD5E1">
          ACID + Row Locks
        </text>
      </g>

      {/* Node 4: Document Vault Object Storage */}
      <g
        onClick={() =>
          onSelectNode({
            title: 'Deployment Node: Document Object Vault',
            stereotype: '<<storage>> Encrypted Blob Store',
            summary: 'Stores versioned PDF contracts and memos verified by SHA-256 checksums.',
            details: ['Metadata & hash stored in PostgreSQL; binary payload streamed securely.'],
          })
        }
        style={{ cursor: 'pointer' }}
      >
        <rect x="664" y="235" width="186" height="115" rx="6" fill="#FFFFFF" stroke="#475569" strokeWidth="1.6" />
        <text x="757" y="268" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#64748B">
          &lt;&lt;storage&gt;&gt;
        </text>
        <text x="757" y="290" textAnchor="middle" fontSize="12" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fill="#0F172A">
          Document Vault
        </text>
        <text x="757" y="314" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#475569">
          SHA-256 Verified Blobs
        </text>
      </g>
    </svg>
  );
}
