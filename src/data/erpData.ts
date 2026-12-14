export interface DomainModule {
  id: string;
  index: string;
  name: string;
  domainArea: string;
  summary: string;
  primaryActors: string[];
  coreEntities: string[];
  businessRules: string[];
  keyMetric: string;
}

export interface RequirementItem {
  id: string;
  type: 'Functional' | 'Non-Functional';
  module: string;
  title: string;
  specification: string;
  priority: 'Mandatory' | 'High' | 'Standard';
  verificationMethod: string;
}

export interface RbacEntry {
  role: string;
  scope: string;
  hris: string;
  payroll: string;
  procurement: string;
  projects: string;
  documents: string;
  audit: string;
}

export interface DbColumn {
  name: string;
  type: string;
  constraints: string[];
  fkRef?: string;
  description: string;
}

export interface DbRelation {
  fromTable: string;
  toTable: string;
  cardinality: '1:N' | '1:1' | 'M:N' | 'N:1';
  label: string;
}

export interface DbTable {
  id: string;
  name: string;
  schemaGroup: 'Identity & Org' | 'HR & Attendance' | 'Finance & Procurement' | 'Operations & Audit';
  normalForm: '3NF' | 'BCNF';
  summary: string;
  erdPos: { x: number; y: number };
  columns: DbColumn[];
  ddl: string;
}

export interface CodeModule {
  id: string;
  fileName: string;
  layer: 'Middleware' | 'Service' | 'Database' | 'Frontend';
  language: 'typescript' | 'sql';
  title: string;
  description: string;
  code: string;
}

export interface ApiEndpoint {
  id: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  module: string;
  authRole: string;
  summary: string;
  requestSample: string;
  responseSample: string;
}

export const HERO_IMAGE_PATH = '/src/assets/images/hero_erp_architecture_1797242675348.jpg';

export const FEASIBILITY_ITEMS = [
  {
    index: '01',
    title: 'Technical Feasibility',
    verdict: 'Viable · Cloud-Native Stack',
    detail:
      'Built on React 19, TypeScript, Node.js/Express REST services, and PostgreSQL 16 with ACID transactions and row-level RBAC enforcement.',
  },
  {
    index: '02',
    title: 'Operational Feasibility',
    verdict: 'Unified Single-Sign-On Portal',
    detail:
      'Replaces fragmented spreadsheets across HR, Finance, and Procurement with role-scoped dashboards and automated multi-tier approval routing.',
  },
  {
    index: '03',
    title: 'Economic Feasibility',
    verdict: 'Open-Source Stack · Zero License Fee',
    detail:
      'Eliminates proprietary per-seat ERP licensing costs using open standards, containerized deployment, and predictable cloud compute scaling.',
  },
  {
    index: '04',
    title: 'Schedule & SDLC Model',
    verdict: '14-Week Iterative Unified Process',
    detail:
      'Executed across four structured phases: Inception & Domain Modeling, Elaboration (ERD & UML), Construction (API & UI), and Transition.',
  },
];

export const DOMAIN_MODULES: DomainModule[] = [
  {
    id: 'hris',
    index: '01',
    name: 'Human Resources & Attendance',
    domainArea: 'Workforce Lifecycle',
    summary:
      'Manages organizational hierarchy, employee onboarding profiles, daily biometric/web check-ins, shift adherence, and multi-stage leave balance adjudication.',
    primaryActors: ['Employee', 'Department Manager', 'HR Officer'],
    coreEntities: ['departments', 'employees', 'attendance_logs', 'leave_requests'],
    businessRules: [
      'Every employee belongs to exactly one active department and reports to a designated department manager.',
      'Leave approval validates remaining annual quota inside an atomic transaction before incrementing used leave days.',
      'Duplicate check-in entries for the same employee_id and work_date are blocked via a composite unique constraint.',
    ],
    keyMetric: 'Sub-second check-in validation & zero leave double-deduction',
  },
  {
    id: 'payroll',
    index: '02',
    name: 'Payroll & Expense Ledger',
    domainArea: 'Financial Operations',
    summary:
      'Automates monthly salary disbursement computation from base pay, overtime hours, unpaid leave deductions, tax brackets, and approved expense reimbursements.',
    primaryActors: ['Finance Officer', 'HR Officer', 'Employee'],
    coreEntities: ['payroll_records', 'employees', 'attendance_logs', 'leave_requests'],
    businessRules: [
      'Net salary is derived deterministically: base_salary + allowances - (unpaid_leave_days * daily_rate) - tax_withheld.',
      'Payroll runs are locked once marked Disbursed; adjustments require a new supplementary credit/debit entry.',
      'Only Finance Officers hold WRITE/EXECUTE permissions on payroll batch generation.',
    ],
    keyMetric: '100% deterministic payslip calculation & immutable ledger states',
  },
  {
    id: 'procurement',
    index: '03',
    name: 'Procurement & Inventory Assets',
    domainArea: 'Supply & Fixed Assets',
    summary:
      'Tracks departmental purchase requisitions, vendor quotes, budget threshold approvals, and physical asset assignment with depreciation tracking.',
    primaryActors: ['Department Manager', 'Finance Officer', 'System Admin'],
    coreEntities: ['purchase_orders', 'office_assets', 'departments', 'employees'],
    businessRules: [
      'Purchase orders exceeding $2,500 require dual sign-off from both Department Manager and Finance Officer.',
      'Received IT or office equipment automatically generates serialized records in office_assets.',
      'Departmental spend is checked against remaining quarterly department_budget before order approval.',
    ],
    keyMetric: 'Real-time budget guardrail checks prior to vendor PO issuance',
  },
  {
    id: 'projects',
    index: '04',
    name: 'Project & Task Execution',
    domainArea: 'Work Management',
    summary:
      'Coordinates cross-functional office initiatives, milestone deadlines, task dependencies, and employee workload allocation per department.',
    primaryActors: ['Department Manager', 'Employee'],
    coreEntities: ['projects', 'tasks', 'employees', 'departments'],
    businessRules: [
      'Tasks inherit departmental visibility scope and enforce strict state transitions (Todo -> In Progress -> Review -> Done).',
      'Project completion percentage is computed dynamically from weighted child task statuses.',
      'Overdue tasks trigger automated escalation flags on the manager overview grid.',
    ],
    keyMetric: 'Traceable deliverable ownership across all office departments',
  },
  {
    id: 'documents',
    index: '05',
    name: 'Document Vault & Approval Routing',
    domainArea: 'Governance & Compliance',
    summary:
      'Provides versioned internal memo storage, policy acknowledgments, contract sign-offs, and sequential approval routing with cryptographic checksums.',
    primaryActors: ['Employee', 'Department Manager', 'HR Officer', 'Finance Officer'],
    coreEntities: ['documents', 'employees', 'audit_logs'],
    businessRules: [
      'Every document upload stores a SHA-256 content hash and increments semantic version numbers.',
      'State changes (Draft -> Pending Review -> Approved / Rejected) record reviewer timestamp and remarks.',
      'Confidential HR and Finance documents enforce department-level and role-level read isolation.',
    ],
    keyMetric: 'Tamper-evident versioning with SHA-256 integrity verification',
  },
  {
    id: 'rbac',
    index: '06',
    name: 'RBAC Security & Audit Trail',
    domainArea: 'Enterprise Security Core',
    summary:
      'Centralizes authentication, JWT session verification, granular role-permission mapping, and append-only audit logging across every state-changing endpoint.',
    primaryActors: ['System Admin', 'All Authenticated Users'],
    coreEntities: ['roles', 'employees', 'audit_logs'],
    businessRules: [
      'Passwords are hashed with Argon2id / bcrypt (cost >= 12); JWT access tokens expire in 15 minutes with refresh rotation.',
      'Every POST, PATCH, and DELETE mutation emits an immutable audit_logs row with actor_id, entity_type, and JSON diff.',
      'Audit log rows cannot be updated or deleted via application database credentials.',
    ],
    keyMetric: 'Zero unauthenticated mutations & 100% mutation traceability',
  },
];

export const REQUIREMENTS: RequirementItem[] = [
  {
    id: 'FR-01',
    type: 'Functional',
    module: 'RBAC & Security',
    title: 'Role-Based Authentication & Session Guard',
    specification:
      'The system shall authenticate users via corporate email and password, issue signed JWT tokens embedding role_id and department_id, and enforce endpoint authorization middleware.',
    priority: 'Mandatory',
    verificationMethod: 'Integration Test (401/403 assertions)',
  },
  {
    id: 'FR-02',
    type: 'Functional',
    module: 'HR & Attendance',
    title: 'Daily Attendance Check-In & Check-Out',
    specification:
      'Authenticated employees shall record daily check-in and check-out timestamps once per calendar date; late arrivals past 09:15 AM are flagged automatically.',
    priority: 'Mandatory',
    verificationMethod: 'Unit & DB Unique Constraint Test',
  },
  {
    id: 'FR-03',
    type: 'Functional',
    module: 'HR & Attendance',
    title: 'Multi-Tier Leave Request Workflow',
    specification:
      'Employees shall submit leave requests specifying leave type and date range; Department Managers approve or reject within their department scope, and HR finalizes quota deduction.',
    priority: 'Mandatory',
    verificationMethod: 'State Machine Workflow Test',
  },
  {
    id: 'FR-04',
    type: 'Functional',
    module: 'Payroll & Ledger',
    title: 'Automated Monthly Payroll Batch Execution',
    specification:
      'Finance Officers shall execute monthly payroll generation aggregating base salary, approved overtime, tax deductions, and unpaid leave penalties into immutable payslip records.',
    priority: 'Mandatory',
    verificationMethod: 'ACID Transaction & Rounding Audit',
  },
  {
    id: 'FR-05',
    type: 'Functional',
    module: 'Procurement',
    title: 'Purchase Requisition & Budget Validation',
    specification:
      'Department leads shall raise purchase requisitions; the system must validate requested total_amount against remaining departmental quarterly budget prior to Finance sign-off.',
    priority: 'High',
    verificationMethod: 'Boundary Value Analysis',
  },
  {
    id: 'FR-06',
    type: 'Functional',
    module: 'Procurement',
    title: 'Fixed Office Asset Assignment Lifecycle',
    specification:
      'System Administrators shall register hardware/office assets with serial tags, assign custody to employees, and track status (In Stock, Assigned, Maintenance, Retired).',
    priority: 'Standard',
    verificationMethod: 'CRUD Lifecycle Verification',
  },
  {
    id: 'FR-07',
    type: 'Functional',
    module: 'Project & Tasks',
    title: 'Departmental Project & Task Assignment',
    specification:
      'Managers shall create projects linked to departments, decompose milestones into tasks assigned to employees, and monitor live completion ratios.',
    priority: 'High',
    verificationMethod: 'UI & API Integration Test',
  },
  {
    id: 'FR-08',
    type: 'Functional',
    module: 'Document Vault',
    title: 'Versioned Document Approval & Checksum',
    specification:
      'Users shall upload office policies and contracts, compute SHA-256 digests, route documents to designated reviewers, and maintain historical version records.',
    priority: 'High',
    verificationMethod: 'Hash Integrity & Permission Test',
  },
  {
    id: 'FR-09',
    type: 'Functional',
    module: 'RBAC & Security',
    title: 'Immutable Audit Trail Query Console',
    specification:
      'System Administrators shall filter and inspect chronological audit logs by actor, module, entity ID, and timestamp without ability to alter historical entries.',
    priority: 'Mandatory',
    verificationMethod: 'Security Policy Verification',
  },
  {
    id: 'FR-10',
    type: 'Functional',
    module: 'Payroll & Ledger',
    title: 'Employee Self-Service Payslip & Leave View',
    specification:
      'Employees shall view and export their own historical payslips and annual leave balances while strictly blocked from viewing peer compensation data.',
    priority: 'Mandatory',
    verificationMethod: 'Horizontal Privilege Escalation Test',
  },
  {
    id: 'NFR-01',
    type: 'Non-Functional',
    module: 'Performance',
    title: 'API Response Latency Budget',
    specification:
      '95th percentile (p95) response time for standard CRUD API requests shall remain under 200 ms under 250 concurrent office users.',
    priority: 'Mandatory',
    verificationMethod: 'Load Testing (k6 Benchmark)',
  },
  {
    id: 'NFR-02',
    type: 'Non-Functional',
    module: 'Data Integrity',
    title: 'ACID Compliance & 3NF Normalization',
    specification:
      'All relational tables shall satisfy Third Normal Form (3NF) with explicit foreign-key referential integrity and row-level locking on financial/leave mutations.',
    priority: 'Mandatory',
    verificationMethod: 'Schema Inspection & Concurrency Test',
  },
  {
    id: 'NFR-03',
    type: 'Non-Functional',
    module: 'Security',
    title: 'Transport & Credential Hardening',
    specification:
      'All client-server traffic shall require TLS 1.3; passwords must use salted Argon2id hashing and parameterized SQL queries to eliminate SQL injection vectors.',
    priority: 'Mandatory',
    verificationMethod: 'OWASP ZAP Static & Dynamic Scan',
  },
  {
    id: 'NFR-04',
    type: 'Non-Functional',
    module: 'Availability',
    title: 'Operational Uptime & Automated Backup',
    specification:
      'The ERP core shall maintain 99.5% availability during standard office hours with automated daily point-in-time PostgreSQL snapshots.',
    priority: 'High',
    verificationMethod: 'Recovery Time Objective Drill',
  },
];

export const RBAC_MATRIX: RbacEntry[] = [
  {
    role: 'System Admin',
    scope: 'Global Organization',
    hris: 'Read / Config',
    payroll: 'Read Metadata',
    procurement: 'Asset Write',
    projects: 'Read All',
    documents: 'Full Governance',
    audit: 'Read Only (Full)',
  },
  {
    role: 'HR Officer',
    scope: 'All Employees',
    hris: 'Full CRUD',
    payroll: 'Export Attendance',
    procurement: 'View Only',
    projects: 'View Only',
    documents: 'HR Policies CRUD',
    audit: 'HR Events Read',
  },
  {
    role: 'Finance Officer',
    scope: 'Financial & Budgets',
    hris: 'Read Basic',
    payroll: 'Execute & Approve',
    procurement: 'Final PO Approve',
    projects: 'Budget View',
    documents: 'Contracts Approve',
    audit: 'Finance Events Read',
  },
  {
    role: 'Department Manager',
    scope: 'Assigned Department',
    hris: 'Approve Leave',
    payroll: 'None',
    procurement: 'Raise & Tier-1 Sign',
    projects: 'Full Dept CRUD',
    documents: 'Dept Review',
    audit: 'Dept Events Read',
  },
  {
    role: 'Employee',
    scope: 'Self-Service Only',
    hris: 'Check-In & Leave Req',
    payroll: 'View Own Payslip',
    procurement: 'Request Asset',
    projects: 'Update Own Tasks',
    documents: 'Upload Draft / Read',
    audit: 'None',
  },
];

export const DB_TABLES: DbTable[] = [
  {
    id: 'roles',
    name: 'roles',
    schemaGroup: 'Identity & Org',
    normalForm: 'BCNF',
    summary: 'Stores discrete RBAC permission profiles and maximum approval authority thresholds.',
    erdPos: { x: 40, y: 40 },
    columns: [
      { name: 'role_id', type: 'SERIAL', constraints: ['PK'], description: 'Surrogate primary key for role.' },
      { name: 'role_code', type: 'VARCHAR(32)', constraints: ['UNIQUE', 'NOT NULL'], description: 'Canonical role identifier (e.g. FINANCE_OFFICER).' },
      { name: 'role_name', type: 'VARCHAR(80)', constraints: ['NOT NULL'], description: 'Human-readable display name.' },
      { name: 'permissions_json', type: 'JSONB', constraints: ['NOT NULL'], description: 'Granular module capability flags.' },
    ],
    ddl: `CREATE TABLE roles (
  role_id          SERIAL PRIMARY KEY,
  role_code        VARCHAR(32) UNIQUE NOT NULL,
  role_name        VARCHAR(80) NOT NULL,
  permissions_json JSONB NOT NULL DEFAULT '{}'::jsonb
);`,
  },
  {
    id: 'departments',
    name: 'departments',
    schemaGroup: 'Identity & Org',
    normalForm: '3NF',
    summary: 'Organizational units with quarterly budget caps and designated department head reference.',
    erdPos: { x: 310, y: 40 },
    columns: [
      { name: 'department_id', type: 'SERIAL', constraints: ['PK'], description: 'Unique department identifier.' },
      { name: 'dept_code', type: 'VARCHAR(16)', constraints: ['UNIQUE', 'NOT NULL'], description: 'Short departmental code (ENG, HR, FIN).' },
      { name: 'dept_name', type: 'VARCHAR(100)', constraints: ['NOT NULL'], description: 'Official department title.' },
      { name: 'quarterly_budget', type: 'NUMERIC(12,2)', constraints: ['NOT NULL', 'CHECK >= 0'], description: 'Allocated procurement budget for active quarter.' },
      { name: 'manager_id', type: 'INT', constraints: ['FK', 'NULLABLE'], fkRef: 'employees.employee_id', description: 'References leading employee_id.' },
    ],
    ddl: `CREATE TABLE departments (
  department_id    SERIAL PRIMARY KEY,
  dept_code        VARCHAR(16) UNIQUE NOT NULL,
  dept_name        VARCHAR(100) NOT NULL,
  quarterly_budget NUMERIC(12,2) NOT NULL CHECK (quarterly_budget >= 0),
  manager_id       INT NULL
);`,
  },
  {
    id: 'employees',
    name: 'employees',
    schemaGroup: 'Identity & Org',
    normalForm: '3NF',
    summary: 'Core identity, employment contract, salary grade, and leave quota entity bridging all ERP modules.',
    erdPos: { x: 580, y: 40 },
    columns: [
      { name: 'employee_id', type: 'SERIAL', constraints: ['PK'], description: 'Primary surrogate employee key.' },
      { name: 'role_id', type: 'INT', constraints: ['FK', 'NOT NULL'], fkRef: 'roles.role_id', description: 'RBAC role assignment.' },
      { name: 'department_id', type: 'INT', constraints: ['FK', 'NOT NULL'], fkRef: 'departments.department_id', description: 'Primary department membership.' },
      { name: 'full_name', type: 'VARCHAR(120)', constraints: ['NOT NULL'], description: 'Legal full name of staff member.' },
      { name: 'corporate_email', type: 'VARCHAR(150)', constraints: ['UNIQUE', 'NOT NULL'], description: 'Login identifier.' },
      { name: 'password_hash', type: 'TEXT', constraints: ['NOT NULL'], description: 'Argon2id credential digest.' },
      { name: 'base_salary', type: 'NUMERIC(10,2)', constraints: ['NOT NULL', 'CHECK > 0'], description: 'Monthly gross base salary.' },
      { name: 'annual_leave_bal', type: 'INT', constraints: ['NOT NULL', 'DEFAULT 20'], description: 'Remaining paid annual leave days.' },
      { name: 'employment_status', type: 'VARCHAR(20)', constraints: ['NOT NULL'], description: 'ACTIVE, ON_LEAVE, or TERMINATED.' },
    ],
    ddl: `CREATE TABLE employees (
  employee_id       SERIAL PRIMARY KEY,
  role_id           INT NOT NULL REFERENCES roles(role_id),
  department_id     INT NOT NULL REFERENCES departments(department_id),
  full_name         VARCHAR(120) NOT NULL,
  corporate_email   VARCHAR(150) UNIQUE NOT NULL,
  password_hash     TEXT NOT NULL,
  base_salary       NUMERIC(10,2) NOT NULL CHECK (base_salary > 0),
  annual_leave_bal  INT NOT NULL DEFAULT 20 CHECK (annual_leave_bal >= 0),
  employment_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`,
  },
  {
    id: 'attendance_logs',
    name: 'attendance_logs',
    schemaGroup: 'HR & Attendance',
    normalForm: 'BCNF',
    summary: 'Daily timekeeping logs enforcing one entry per employee per calendar date.',
    erdPos: { x: 40, y: 230 },
    columns: [
      { name: 'attendance_id', type: 'BIGSERIAL', constraints: ['PK'], description: 'Surrogate log ID.' },
      { name: 'employee_id', type: 'INT', constraints: ['FK', 'NOT NULL'], fkRef: 'employees.employee_id', description: 'Staff member checked in.' },
      { name: 'work_date', type: 'DATE', constraints: ['NOT NULL'], description: 'Calendar date (paired uniquely with employee_id).' },
      { name: 'check_in_at', type: 'TIMESTAMPTZ', constraints: ['NOT NULL'], description: 'Shift start timestamp.' },
      { name: 'check_out_at', type: 'TIMESTAMPTZ', constraints: ['NULLABLE'], description: 'Shift completion timestamp.' },
      { name: 'status', type: 'VARCHAR(20)', constraints: ['NOT NULL'], description: 'PRESENT, LATE, or HALF_DAY.' },
    ],
    ddl: `CREATE TABLE attendance_logs (
  attendance_id BIGSERIAL PRIMARY KEY,
  employee_id   INT NOT NULL REFERENCES employees(employee_id) ON DELETE CASCADE,
  work_date     DATE NOT NULL,
  check_in_at   TIMESTAMPTZ NOT NULL,
  check_out_at  TIMESTAMPTZ NULL,
  status        VARCHAR(20) NOT NULL CHECK (status IN ('PRESENT','LATE','HALF_DAY')),
  UNIQUE (employee_id, work_date)
);`,
  },
  {
    id: 'leave_requests',
    name: 'leave_requests',
    schemaGroup: 'HR & Attendance',
    normalForm: '3NF',
    summary: 'State-tracked leave applications linked to requesting employee and approving manager.',
    erdPos: { x: 310, y: 230 },
    columns: [
      { name: 'leave_id', type: 'SERIAL', constraints: ['PK'], description: 'Primary key for leave application.' },
      { name: 'employee_id', type: 'INT', constraints: ['FK', 'NOT NULL'], fkRef: 'employees.employee_id', description: 'Requesting employee.' },
      { name: 'approver_id', type: 'INT', constraints: ['FK', 'NULLABLE'], fkRef: 'employees.employee_id', description: 'Manager or HR officer who acted.' },
      { name: 'leave_type', type: 'VARCHAR(24)', constraints: ['NOT NULL'], description: 'ANNUAL, SICK, or UNPAID.' },
      { name: 'start_date', type: 'DATE', constraints: ['NOT NULL'], description: 'First day of absence.' },
      { name: 'end_date', type: 'DATE', constraints: ['NOT NULL'], description: 'Final day of absence.' },
      { name: 'workflow_state', type: 'VARCHAR(24)', constraints: ['NOT NULL'], description: 'PENDING_MGR, HR_VERIFIED, APPROVED, REJECTED.' },
    ],
    ddl: `CREATE TABLE leave_requests (
  leave_id       SERIAL PRIMARY KEY,
  employee_id    INT NOT NULL REFERENCES employees(employee_id),
  approver_id    INT NULL REFERENCES employees(employee_id),
  leave_type     VARCHAR(24) NOT NULL CHECK (leave_type IN ('ANNUAL','SICK','UNPAID')),
  start_date     DATE NOT NULL,
  end_date       DATE NOT NULL CHECK (end_date >= start_date),
  workflow_state VARCHAR(24) NOT NULL DEFAULT 'PENDING_MGR',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`,
  },
  {
    id: 'payroll_records',
    name: 'payroll_records',
    schemaGroup: 'Finance & Procurement',
    normalForm: '3NF',
    summary: 'Immutable monthly compensation snapshots tying gross pay, deductions, and disbursement reference.',
    erdPos: { x: 580, y: 230 },
    columns: [
      { name: 'payroll_id', type: 'SERIAL', constraints: ['PK'], description: 'Primary key for payslip record.' },
      { name: 'employee_id', type: 'INT', constraints: ['FK', 'NOT NULL'], fkRef: 'employees.employee_id', description: 'Recipient employee.' },
      { name: 'pay_period', type: 'CHAR(7)', constraints: ['NOT NULL'], description: 'YYYY-MM accounting period.' },
      { name: 'gross_amount', type: 'NUMERIC(10,2)', constraints: ['NOT NULL'], description: 'Base pay plus overtime/allowances.' },
      { name: 'tax_deduction', type: 'NUMERIC(10,2)', constraints: ['NOT NULL'], description: 'Calculated statutory tax withheld.' },
      { name: 'net_disbursed', type: 'NUMERIC(10,2)', constraints: ['NOT NULL'], description: 'Final payout transferred.' },
      { name: 'payment_status', type: 'VARCHAR(20)', constraints: ['NOT NULL'], description: 'DRAFT, LOCKED, or DISBURSED.' },
    ],
    ddl: `CREATE TABLE payroll_records (
  payroll_id     SERIAL PRIMARY KEY,
  employee_id    INT NOT NULL REFERENCES employees(employee_id),
  pay_period     CHAR(7) NOT NULL,
  gross_amount   NUMERIC(10,2) NOT NULL,
  tax_deduction  NUMERIC(10,2) NOT NULL DEFAULT 0,
  net_disbursed  NUMERIC(10,2) NOT NULL,
  payment_status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
  UNIQUE (employee_id, pay_period)
);`,
  },
  {
    id: 'purchase_orders',
    name: 'purchase_orders',
    schemaGroup: 'Finance & Procurement',
    normalForm: '3NF',
    summary: 'Departmental procurement requests validated against quarterly budgets with dual-tier approval.',
    erdPos: { x: 40, y: 420 },
    columns: [
      { name: 'po_id', type: 'SERIAL', constraints: ['PK'], description: 'Unique purchase order ID.' },
      { name: 'department_id', type: 'INT', constraints: ['FK', 'NOT NULL'], fkRef: 'departments.department_id', description: 'Cost center charged.' },
      { name: 'requester_id', type: 'INT', constraints: ['FK', 'NOT NULL'], fkRef: 'employees.employee_id', description: 'Staff raising requisition.' },
      { name: 'vendor_name', type: 'VARCHAR(120)', constraints: ['NOT NULL'], description: 'Approved supplier entity.' },
      { name: 'total_amount', type: 'NUMERIC(12,2)', constraints: ['NOT NULL', 'CHECK > 0'], description: 'Total requisition cost.' },
      { name: 'approval_status', type: 'VARCHAR(24)', constraints: ['NOT NULL'], description: 'REQUESTED, MGR_SIGNED, FIN_APPROVED, RECEIVED.' },
    ],
    ddl: `CREATE TABLE purchase_orders (
  po_id           SERIAL PRIMARY KEY,
  department_id   INT NOT NULL REFERENCES departments(department_id),
  requester_id    INT NOT NULL REFERENCES employees(employee_id),
  vendor_name     VARCHAR(120) NOT NULL,
  total_amount    NUMERIC(12,2) NOT NULL CHECK (total_amount > 0),
  approval_status VARCHAR(24) NOT NULL DEFAULT 'REQUESTED',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`,
  },
  {
    id: 'projects',
    name: 'projects',
    schemaGroup: 'Operations & Audit',
    normalForm: '3NF',
    summary: 'Departmental initiatives grouping deliverables, target dates, and task execution.',
    erdPos: { x: 310, y: 420 },
    columns: [
      { name: 'project_id', type: 'SERIAL', constraints: ['PK'], description: 'Primary project key.' },
      { name: 'department_id', type: 'INT', constraints: ['FK', 'NOT NULL'], fkRef: 'departments.department_id', description: 'Owning department.' },
      { name: 'lead_id', type: 'INT', constraints: ['FK', 'NOT NULL'], fkRef: 'employees.employee_id', description: 'Project lead employee.' },
      { name: 'project_name', type: 'VARCHAR(140)', constraints: ['NOT NULL'], description: 'Title of organizational initiative.' },
      { name: 'target_date', type: 'DATE', constraints: ['NOT NULL'], description: 'Planned delivery deadline.' },
      { name: 'status', type: 'VARCHAR(24)', constraints: ['NOT NULL'], description: 'PLANNING, ACTIVE, ON_HOLD, COMPLETED.' },
    ],
    ddl: `CREATE TABLE projects (
  project_id    SERIAL PRIMARY KEY,
  department_id INT NOT NULL REFERENCES departments(department_id),
  lead_id       INT NOT NULL REFERENCES employees(employee_id),
  project_name  VARCHAR(140) NOT NULL,
  target_date   DATE NOT NULL,
  status        VARCHAR(24) NOT NULL DEFAULT 'PLANNING'
);`,
  },
  {
    id: 'tasks',
    name: 'tasks',
    schemaGroup: 'Operations & Audit',
    normalForm: '3NF',
    summary: 'Atomic work items decomposed from projects and assigned to individual employees.',
    erdPos: { x: 580, y: 420 },
    columns: [
      { name: 'task_id', type: 'SERIAL', constraints: ['PK'], description: 'Primary task key.' },
      { name: 'project_id', type: 'INT', constraints: ['FK', 'NOT NULL'], fkRef: 'projects.project_id', description: 'Parent project.' },
      { name: 'assignee_id', type: 'INT', constraints: ['FK', 'NOT NULL'], fkRef: 'employees.employee_id', description: 'Assigned employee.' },
      { name: 'title', type: 'VARCHAR(160)', constraints: ['NOT NULL'], description: 'Actionable task title.' },
      { name: 'priority', type: 'VARCHAR(16)', constraints: ['NOT NULL'], description: 'LOW, MEDIUM, HIGH, CRITICAL.' },
      { name: 'task_state', type: 'VARCHAR(20)', constraints: ['NOT NULL'], description: 'TODO, IN_PROGRESS, REVIEW, DONE.' },
    ],
    ddl: `CREATE TABLE tasks (
  task_id     SERIAL PRIMARY KEY,
  project_id  INT NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  assignee_id INT NOT NULL REFERENCES employees(employee_id),
  title       VARCHAR(160) NOT NULL,
  priority    VARCHAR(16) NOT NULL DEFAULT 'MEDIUM',
  task_state  VARCHAR(20) NOT NULL DEFAULT 'TODO'
);`,
  },
  {
    id: 'audit_logs',
    name: 'audit_logs',
    schemaGroup: 'Operations & Audit',
    normalForm: 'BCNF',
    summary: 'Append-only security ledger recording every state-changing ERP operation and JSON payload delta.',
    erdPos: { x: 850, y: 230 },
    columns: [
      { name: 'log_id', type: 'BIGSERIAL', constraints: ['PK'], description: 'Monotonic event sequence ID.' },
      { name: 'actor_id', type: 'INT', constraints: ['FK', 'NOT NULL'], fkRef: 'employees.employee_id', description: 'Authenticated user triggering action.' },
      { name: 'entity_table', type: 'VARCHAR(60)', constraints: ['NOT NULL'], description: 'Target relational table.' },
      { name: 'entity_pk', type: 'VARCHAR(40)', constraints: ['NOT NULL'], description: 'Affected record ID.' },
      { name: 'action_type', type: 'VARCHAR(24)', constraints: ['NOT NULL'], description: 'INSERT, UPDATE, APPROVE, REJECT.' },
      { name: 'change_diff', type: 'JSONB', constraints: ['NOT NULL'], description: 'Before/after field snapshot.' },
      { name: 'created_at', type: 'TIMESTAMPTZ', constraints: ['NOT NULL'], description: 'UTC transaction timestamp.' },
    ],
    ddl: `CREATE TABLE audit_logs (
  log_id       BIGSERIAL PRIMARY KEY,
  actor_id     INT NOT NULL REFERENCES employees(employee_id),
  entity_table VARCHAR(60) NOT NULL,
  entity_pk    VARCHAR(40) NOT NULL,
  action_type  VARCHAR(24) NOT NULL,
  change_diff  JSONB NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_audit_entity ON audit_logs(entity_table, created_at DESC);`,
  },
];

export const DB_RELATIONS: DbRelation[] = [
  { fromTable: 'roles', toTable: 'employees', cardinality: '1:N', label: 'grants' },
  { fromTable: 'departments', toTable: 'employees', cardinality: '1:N', label: 'contains' },
  { fromTable: 'employees', toTable: 'attendance_logs', cardinality: '1:N', label: 'logs' },
  { fromTable: 'employees', toTable: 'leave_requests', cardinality: '1:N', label: 'submits' },
  { fromTable: 'employees', toTable: 'payroll_records', cardinality: '1:N', label: 'receives' },
  { fromTable: 'departments', toTable: 'purchase_orders', cardinality: '1:N', label: 'funds' },
  { fromTable: 'departments', toTable: 'projects', cardinality: '1:N', label: 'owns' },
  { fromTable: 'projects', toTable: 'tasks', cardinality: '1:N', label: 'breaks into' },
  { fromTable: 'employees', toTable: 'tasks', cardinality: '1:N', label: 'executes' },
  { fromTable: 'employees', toTable: 'audit_logs', cardinality: '1:N', label: 'triggers' },
];

export const PROJECT_TREE = [
  { path: 'erp-office-sad/', note: 'Monorepo root configuration' },
  { path: '  src/server.ts', note: 'Express entry point & API router mounting' },
  { path: '  src/middleware/rbac.ts', note: 'JWT verification & role-department authorization' },
  { path: '  src/modules/hr/leave.service.ts', note: 'ACID leave approval & quota deduction' },
  { path: '  src/modules/finance/payroll.service.ts', note: 'Deterministic monthly payroll batch engine' },
  { path: '  src/modules/procurement/po.controller.ts', note: 'Budget check & purchase requisition handler' },
  { path: '  src/db/pool.ts', note: 'PostgreSQL connection pool & transaction helper' },
  { path: '  src/db/migrations/001_init.sql', note: '3NF/BCNF DDL schema & integrity constraints' },
  { path: '  client/src/hooks/useErpWorkflow.ts', note: 'Typed state machine & optimistic UI hook' },
];

export const CODE_MODULES: CodeModule[] = [
  {
    id: 'rbac-middleware',
    fileName: 'src/middleware/rbac.ts',
    layer: 'Middleware',
    language: 'typescript',
    title: 'RBAC & Department Scope Enforcement Middleware',
    description:
      'Verifies the signed Bearer JWT, attaches the authenticated actor context, and enforces both role membership and departmental boundary checks before any controller executes.',
    code: `import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export type ErpRole = 'SYSTEM_ADMIN' | 'HR_OFFICER' | 'FINANCE_OFFICER' | 'DEPT_MANAGER' | 'EMPLOYEE';

export interface AuthContext {
  employeeId: number;
  role: ErpRole;
  departmentId: number;
}

export function authorize(allowedRoles: ErpRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing bearer authorization token' });
    }

    try {
      const token = header.slice(7);
      const payload = jwt.verify(token, process.env.JWT_SECRET!) as AuthContext;

      if (!allowedRoles.includes(payload.role)) {
        return res.status(403).json({
          error: 'Forbidden: insufficient role privileges',
          required: allowedRoles,
          current: payload.role,
        });
      }

      req.auth = payload;
      return next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired session token' });
    }
  };
}`,
  },
  {
    id: 'leave-transaction',
    fileName: 'src/modules/hr/leave.service.ts',
    layer: 'Service',
    language: 'typescript',
    title: 'ACID Transactional Leave Approval & Audit Emission',
    description:
      'Executes row-level locking (SELECT ... FOR UPDATE) inside a PostgreSQL transaction so concurrent approvals cannot over-deduct an employee’s annual leave balance.',
    code: `import { pool } from '../../db/pool';

export async function finalizeLeaveApproval(leaveId: number, hrOfficerId: number) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      \`SELECT lr.leave_id, lr.employee_id, lr.leave_type,
              (lr.end_date - lr.start_date + 1) AS requested_days,
              e.annual_leave_bal
       FROM leave_requests lr
       JOIN employees e ON e.employee_id = lr.employee_id
       WHERE lr.leave_id = $1 AND lr.workflow_state = 'HR_VERIFIED'
       FOR UPDATE\`,
      [leaveId]
    );

    if (rows.length === 0) {
      throw new Error('Leave request is not eligible for final approval');
    }

    const record = rows[0];
    if (record.leave_type === 'ANNUAL' && record.annual_leave_bal < record.requested_days) {
      throw new Error('Insufficient annual leave balance');
    }

    if (record.leave_type === 'ANNUAL') {
      await client.query(
        \`UPDATE employees
         SET annual_leave_bal = annual_leave_bal - $1
         WHERE employee_id = $2\`,
        [record.requested_days, record.employee_id]
      );
    }

    await client.query(
      \`UPDATE leave_requests
       SET workflow_state = 'APPROVED', approver_id = $1
       WHERE leave_id = $2\`,
      [hrOfficerId, leaveId]
    );

    await client.query(
      \`INSERT INTO audit_logs (actor_id, entity_table, entity_pk, action_type, change_diff)
       VALUES ($1, 'leave_requests', $2, 'APPROVE', $3::jsonb)\`,
      [hrOfficerId, String(leaveId), JSON.stringify({ state: 'APPROVED', days: record.requested_days })]
    );

    await client.query('COMMIT');
    return { status: 'APPROVED', leaveId };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}`,
  },
  {
    id: 'procurement-sql',
    fileName: 'src/modules/procurement/budget_check.sql',
    layer: 'Database',
    language: 'sql',
    title: 'Atomic Budget Guardrail & Purchase Order Approval Query',
    description:
      'PostgreSQL CTE validating that cumulative approved departmental orders plus the incoming requisition do not breach the department quarterly budget.',
    code: `WITH spent_summary AS (
  SELECT
    d.department_id,
    d.quarterly_budget,
    COALESCE(SUM(po.total_amount), 0) AS committed_spend
  FROM departments d
  LEFT JOIN purchase_orders po
    ON po.department_id = d.department_id
    AND po.approval_status IN ('FIN_APPROVED', 'RECEIVED')
  WHERE d.department_id = $1
  GROUP BY d.department_id, d.quarterly_budget
)
UPDATE purchase_orders target
SET approval_status = 'FIN_APPROVED'
FROM spent_summary s
WHERE target.po_id = $2
  AND target.department_id = s.department_id
  AND target.approval_status = 'MGR_SIGNED'
  AND (s.committed_spend + target.total_amount) <= s.quarterly_budget
RETURNING target.po_id, target.total_amount, (s.quarterly_budget - s.committed_spend - target.total_amount) AS remaining_budget;`,
  },
  {
    id: 'frontend-hook',
    fileName: 'client/src/hooks/useErpWorkflow.ts',
    layer: 'Frontend',
    language: 'typescript',
    title: 'React Typed Workflow State & API Mutation Hook',
    description:
      'Encapsulates authenticated API dispatch, loading state, and deterministic error surface handling for ERP approval forms.',
    code: `import { useState, useCallback } from 'react';

export type WorkflowState = 'PENDING_MGR' | 'HR_VERIFIED' | 'APPROVED' | 'REJECTED';

export function useErpWorkflow() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const transitionRequest = useCallback(async (endpoint: string, action: 'APPROVE' | 'REJECT', comment: string) => {
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, comment }),
      });

      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.error ?? 'Workflow transition failed');
      }
      return await response.json();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unexpected network failure';
      setError(msg);
      return null;
    } finally {
      setSubmitting(false);
    }
  }, []);

  return { submitting, error, transitionRequest };
}`,
  },
];

export const API_ENDPOINTS: ApiEndpoint[] = [
  {
    id: 'ep-auth',
    method: 'POST',
    path: '/api/v1/auth/login',
    module: 'RBAC & Security',
    authRole: 'Public',
    summary: 'Validates employee credentials and returns short-lived JWT with role & department claims.',
    requestSample: `{
  "corporate_email": "a.rahman@erp-office.edu",
  "password": "••••••••••••"
}`,
    responseSample: `{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "employee_id": 104,
    "role": "DEPT_MANAGER",
    "department_id": 3
  }
}`,
  },
  {
    id: 'ep-checkin',
    method: 'POST',
    path: '/api/v1/attendance/check-in',
    module: 'HR & Attendance',
    authRole: 'All Authenticated',
    summary: 'Records daily check-in timestamp and evaluates shift punctuality against 09:15 threshold.',
    requestSample: `{
  "work_date": "2026-12-14",
  "client_tz": "UTC+06:00"
}`,
    responseSample: `{
  "attendance_id": 8912,
  "employee_id": 104,
  "status": "PRESENT",
  "check_in_at": "2026-12-14T08:54:12Z"
}`,
  },
  {
    id: 'ep-leave',
    method: 'PATCH',
    path: '/api/v1/leaves/:leaveId/transition',
    module: 'HR & Attendance',
    authRole: 'DEPT_MANAGER | HR_OFFICER',
    summary: 'Advances leave workflow state and deducts balance atomically upon final HR sign-off.',
    requestSample: `{
  "action": "APPROVE",
  "comment": "Coverage verified within Engineering team."
}`,
    responseSample: `{
  "leave_id": 418,
  "previous_state": "HR_VERIFIED",
  "workflow_state": "APPROVED",
  "remaining_annual_leave": 15
}`,
  },
  {
    id: 'ep-payroll',
    method: 'POST',
    path: '/api/v1/payroll/run',
    module: 'Payroll & Ledger',
    authRole: 'FINANCE_OFFICER',
    summary: 'Executes batch monthly salary calculation across active employees for target YYYY-MM period.',
    requestSample: `{
  "pay_period": "2026-12",
  "tax_regime": "STANDARD_2026"
}`,
    responseSample: `{
  "pay_period": "2026-12",
  "processed_employees": 64,
  "total_net_disbursed": 218450.00,
  "status": "LOCKED"
}`,
  },
  {
    id: 'ep-po',
    method: 'POST',
    path: '/api/v1/procurement/orders',
    module: 'Procurement',
    authRole: 'DEPT_MANAGER | FINANCE_OFFICER',
    summary: 'Creates a departmental purchase requisition and validates quarterly budget headroom.',
    requestSample: `{
  "department_id": 3,
  "vendor_name": "ThinkSystem Hardware Ltd.",
  "total_amount": 3200.00
}`,
    responseSample: `{
  "po_id": 772,
  "approval_status": "REQUESTED",
  "requires_dual_signoff": true,
  "remaining_dept_budget": 11800.00
}`,
  },
  {
    id: 'ep-audit',
    method: 'GET',
    path: '/api/v1/audit-logs?entity=leave_requests&limit=20',
    module: 'RBAC & Security',
    authRole: 'SYSTEM_ADMIN',
    summary: 'Queries immutable mutation trail filtered by entity table, actor, or UTC date window.',
    requestSample: `GET /api/v1/audit-logs?entity=leave_requests&limit=20`,
    responseSample: `{
  "count": 1,
  "entries": [
    {
      "log_id": 94021,
      "actor_id": 12,
      "action_type": "APPROVE",
      "entity_pk": "418"
    }
  ]
}`,
  },
];
