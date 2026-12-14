import { useState } from 'react';
import { AlertCircle, CheckCircle2, Play, RotateCcw, ShieldCheck } from 'lucide-react';

type SimRole = 'EMPLOYEE' | 'DEPT_MANAGER' | 'HR_OFFICER' | 'FINANCE_OFFICER';
type LeaveState = 'PENDING_MGR' | 'HR_VERIFIED' | 'APPROVED' | 'REJECTED';

interface AuditEntry {
  logId: number;
  timestamp: string;
  actorRole: SimRole;
  action: string;
  sqlPreview: string;
}

const ROLE_LABELS: { id: SimRole; name: string; scope: string }[] = [
  { id: 'EMPLOYEE', name: 'Employee', scope: 'Submit & view own requests' },
  { id: 'DEPT_MANAGER', name: 'Department Manager', scope: 'Tier-1 Dept Approval' },
  { id: 'HR_OFFICER', name: 'HR Officer', scope: 'Final Quota Deduction' },
  { id: 'FINANCE_OFFICER', name: 'Finance Officer', scope: 'Payroll & Budget Only' },
];

export function WorkflowSimulator() {
  const [activeRole, setActiveRole] = useState<SimRole>('EMPLOYEE');
  const [leaveDays, setLeaveDays] = useState<number>(3);
  const [annualBalance, setAnnualBalance] = useState<number>(18);
  const [workflowState, setWorkflowState] = useState<LeaveState>('PENDING_MGR');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);
  const [auditTrail, setAuditTrail] = useState<AuditEntry[]>([
    {
      logId: 94018,
      timestamp: '09:02:14 UTC',
      actorRole: 'EMPLOYEE',
      action: 'SUBMIT_LEAVE (3 days)',
      sqlPreview:
        "INSERT INTO leave_requests (employee_id, leave_type, workflow_state) VALUES (104, 'ANNUAL', 'PENDING_MGR');",
    },
  ]);

  const appendAudit = (role: SimRole, action: string, sqlPreview: string) => {
    const nextId = (auditTrail[0]?.logId ?? 94018) + 1;
    const now = new Date().toISOString().slice(11, 19) + ' UTC';
    setAuditTrail((prev) => [{ logId: nextId, timestamp: now, actorRole: role, action, sqlPreview }, ...prev]);
  };

  const handleSubmitNew = () => {
    if (activeRole !== 'EMPLOYEE') {
      setFeedback({
        kind: 'err',
        msg: 'RBAC Guard (403): Switch persona to Employee to initiate a self-service leave request.',
      });
      return;
    }
    setWorkflowState('PENDING_MGR');
    setFeedback({
      kind: 'ok',
      msg: `Created new ${leaveDays}-day annual leave application in state PENDING_MGR.`,
    });
    appendAudit(
      'EMPLOYEE',
      `SUBMIT_LEAVE (${leaveDays} days)`,
      `INSERT INTO leave_requests (employee_id, leave_type, workflow_state) VALUES (104, 'ANNUAL', 'PENDING_MGR');`
    );
  };

  const handleManagerSignOff = () => {
    if (activeRole !== 'DEPT_MANAGER') {
      setFeedback({
        kind: 'err',
        msg: `RBAC Guard (403 Forbidden): Role ${activeRole} cannot perform Tier-1 Department Manager approval.`,
      });
      return;
    }
    if (workflowState !== 'PENDING_MGR') {
      setFeedback({
        kind: 'err',
        msg: `Invalid transition: Leave must be in PENDING_MGR state (currently ${workflowState}).`,
      });
      return;
    }
    setWorkflowState('HR_VERIFIED');
    setFeedback({
      kind: 'ok',
      msg: 'Department Manager signed off. Request forwarded to HR Officer for quota verification.',
    });
    appendAudit(
      'DEPT_MANAGER',
      'MGR_APPROVE',
      `UPDATE leave_requests SET workflow_state = 'HR_VERIFIED', approver_id = 22 WHERE leave_id = 418;`
    );
  };

  const handleHrFinalize = () => {
    if (activeRole !== 'HR_OFFICER') {
      setFeedback({
        kind: 'err',
        msg: `RBAC Guard (403 Forbidden): Only HR_OFFICER can execute final ACID leave balance deduction.`,
      });
      return;
    }
    if (workflowState !== 'HR_VERIFIED') {
      setFeedback({
        kind: 'err',
        msg: `Invalid transition: Department Manager must approve before HR finalization (current: ${workflowState}).`,
      });
      return;
    }
    if (annualBalance < leaveDays) {
      setFeedback({
        kind: 'err',
        msg: `ACID Rollback: Remaining balance (${annualBalance}d) is less than requested (${leaveDays}d).`,
      });
      return;
    }
    setAnnualBalance((b) => b - leaveDays);
    setWorkflowState('APPROVED');
    setFeedback({
      kind: 'ok',
      msg: `ACID Commit OK: Deducted ${leaveDays} days from employee balance and logged audit entry.`,
    });
    appendAudit(
      'HR_OFFICER',
      `HR_FINALIZE (-${leaveDays}d)`,
      `BEGIN; UPDATE employees SET annual_leave_bal = annual_leave_bal - ${leaveDays} WHERE employee_id = 104; UPDATE leave_requests SET workflow_state = 'APPROVED'; COMMIT;`
    );
  };

  const handleReject = () => {
    if (activeRole !== 'DEPT_MANAGER' && activeRole !== 'HR_OFFICER') {
      setFeedback({
        kind: 'err',
        msg: `RBAC Guard (403 Forbidden): Role ${activeRole} lacks rejection authority.`,
      });
      return;
    }
    if (workflowState === 'APPROVED' || workflowState === 'REJECTED') {
      setFeedback({
        kind: 'err',
        msg: `Cannot reject request already in terminal state ${workflowState}.`,
      });
      return;
    }
    setWorkflowState('REJECTED');
    setFeedback({
      kind: 'ok',
      msg: `Request transitioned to REJECTED by ${activeRole}. Employee balance unchanged.`,
    });
    appendAudit(
      activeRole,
      'REJECT_LEAVE',
      `UPDATE leave_requests SET workflow_state = 'REJECTED' WHERE leave_id = 418;`
    );
  };

  const handleReset = () => {
    setActiveRole('EMPLOYEE');
    setLeaveDays(3);
    setAnnualBalance(18);
    setWorkflowState('PENDING_MGR');
    setFeedback(null);
    setAuditTrail([
      {
        logId: 94018,
        timestamp: '09:02:14 UTC',
        actorRole: 'EMPLOYEE',
        action: 'SUBMIT_LEAVE (3 days)',
        sqlPreview:
          "INSERT INTO leave_requests (employee_id, leave_type, workflow_state) VALUES (104, 'ANNUAL', 'PENDING_MGR');",
      },
    ]);
  };

  const stateSteps: LeaveState[] = ['PENDING_MGR', 'HR_VERIFIED', 'APPROVED'];

  return (
    <section id="simulator" className="py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-medium text-blue-700 font-mono tabular-nums">
              05. Interactive Verification Sandbox
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 headline-balance">
              Live RBAC State Machine &amp; SQL Audit Trace Simulator
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Test the ERP authorization rules and UML state transitions directly. Switch active
              user roles to observe how the RBAC guard enforces tier boundaries and emits atomic
              PostgreSQL mutations.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Simulation</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Control & State Deck (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            {/* Active Persona Switcher */}
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-slate-700">
                1. Active Authenticated RBAC Persona
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ROLE_LABELS.map((r) => {
                  const active = r.id === activeRole;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setActiveRole(r.id);
                        setFeedback(null);
                      }}
                      className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="text-xs font-semibold">{r.name}</div>
                      <div
                        className={`text-xs mt-0.5 ${
                          active ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {r.scope}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Record Snapshot & State Stepper */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
                <div>
                  <span className="text-slate-500">Leave Record:</span>{' '}
                  <strong className="font-mono text-slate-900">#418 (A. Rahman)</strong>
                </div>
                <div>
                  <span className="text-slate-500">Employee Quota Remaining:</span>{' '}
                  <strong className="font-mono text-blue-700 tabular-nums">
                    {annualBalance} days
                  </strong>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {stateSteps.map((step) => {
                  const isCurrent = workflowState === step;
                  return (
                    <div
                      key={step}
                      className={`px-3 py-2 rounded border text-center font-mono text-xs font-semibold ${
                        workflowState === 'REJECTED'
                          ? 'bg-slate-100 border-slate-200 text-slate-400'
                          : isCurrent
                          ? 'bg-blue-700 border-blue-700 text-white'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {step}
                    </div>
                  );
                })}
              </div>

              {workflowState === 'REJECTED' && (
                <div className="text-xs font-mono font-semibold text-red-700">
                  Terminal State: REJECTED
                </div>
              )}
            </div>

            {/* Leave Duration Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="leave-days-slider" className="font-semibold text-slate-700">
                  Requested Annual Leave Duration:
                </label>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {leaveDays} days
                </span>
              </div>
              <input
                id="leave-days-slider"
                type="range"
                min={1}
                max={10}
                value={leaveDays}
                onChange={(e) => setLeaveDays(Number(e.target.value))}
                className="w-full accent-blue-700 cursor-pointer"
              />
            </div>

            {/* Action Controls */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleSubmitNew}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200/70 transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-blue-700" aria-hidden="true" />
                <span>Submit New Request</span>
              </button>

              <button
                type="button"
                onClick={handleManagerSignOff}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Manager Approve</span>
              </button>

              <button
                type="button"
                onClick={handleHrFinalize}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>HR Finalize &amp; Deduct</span>
              </button>

              <button
                type="button"
                onClick={handleReject}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors cursor-pointer"
              >
                <span>Reject</span>
              </button>
            </div>

            {/* Explicit Feedback Banner (Color + Icon + Text) */}
            {feedback && (
              <div
                role="status"
                className={`p-3.5 rounded-lg border text-xs flex items-start gap-2.5 ${
                  feedback.kind === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {feedback.kind === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span className="leading-relaxed">{feedback.msg}</span>
              </div>
            )}
          </div>

          {/* Right Live SQL & Audit Trail Output (5 cols) */}
          <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden text-slate-100">
            <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between text-xs">
              <span className="font-mono font-semibold text-white">
                audit_logs &amp; SQL Mutation Stream
              </span>
              <span className="font-mono text-slate-400 tabular-nums">
                {auditTrail.length} entries
              </span>
            </div>

            <div className="divide-y divide-slate-800 max-h-[430px] overflow-y-auto">
              {auditTrail.map((entry) => (
                <div key={entry.logId} className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-blue-400 font-semibold">
                      #{entry.logId} · {entry.action}
                    </span>
                    <span className="text-slate-400 tabular-nums">{entry.timestamp}</span>
                  </div>
                  <div className="text-xs font-mono text-slate-400">
                    actor_role: {entry.actorRole}
                  </div>
                  <pre className="p-2.5 rounded bg-slate-900 font-mono text-xs text-emerald-300 overflow-x-auto whitespace-pre-wrap">
                    <code>{entry.sqlPreview}</code>
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
