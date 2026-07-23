# FlowRepairTv (Web) 📺

A high-fidelity, offline-first digital service log and electronic parts ledger for television repair shops. It provides technicians with components organization and owners with deep business performance metrics.

---

## 🎨 Technology & Architecture Stack

* **Client Engine**: React 19 (Vite)
* **Visualization Layer**: Recharts 3.x
* **Aesthetic Language**: Responsive Tailwind CSS, custom deep dark UI theme, and smooth entry animations
* **Iconography Selection**: Lucide React
* **Data Storage & Auth**: Firebase Firestore real-time database with Firebase Authentication (Google Sign-In), backed by local cache fallback for low-latency offline workloads.

---

## 🔧 File Architecture Directory

```bash
├── App.tsx                    # Core layout wrapper, view router, and timeout security manager
├── components/
│   ├── Login.tsx              # Secure gateway login view with brute-force lockouts
│   ├── Dashboard.tsx          # Real-time operation metrics for all workshop employees
│   ├── InventoryTable.tsx     # TV part specifications, quantities, and minimum values
│   ├── InventoryForm.tsx      # Add/edit logic for motherboards, COFs, and LED strips
│   ├── RepairsView.tsx        # Customer service tracker, serial numbers, and fault logs with stacked backlog visualizer
│   ├── RepairForm.tsx         # Create and assign repair orders with fees, part costs, and payment methods
│   ├── FinanceView.tsx        # Exclusive owner panel: financial distributions, net margins, and profit trends
│   ├── UserManagement.tsx     # Employee onboarding and badge permission assignments
│   └── SecurityPanel.tsx      # Gateway access logs, firewall status, and IP bans
├── services/
│   ├── authService.ts         # User sessions and authorization routines
│   ├── userService.ts         # Local user account database
│   ├── securityService.ts     # Client IP tracking, brute-force logs, and AES simulated flags
│   ├── inventoryService.ts    # Component database management
│   └── repairService.ts       # Repair task CRUD
├── types.ts                   # Strongly-typed models, enums (e.g. PartCategory, UserRole)
└── index.html                 # Direct entry document
```

---

## 🔒 Security & Access Matrix

Access controls are handled and validated using robust role-based access levels:

| User Role | Dashboard Metrics | Inventory Read | Inventory Write | Repair Write | User Admin | Finance Tab (Exclusive) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **TECHNICIAN** | Yes | Yes | No | Yes | No | No |
| **MANAGER** | Yes | Yes | Yes | Yes | No | No |
| **ADMIN** | Yes | Yes | Yes | Yes | Yes | No |
| **OWNER** | **Yes** | **Yes** | **Yes**| **Yes** | **Yes** | **Yes (Owner Only)** |

---

## 📈 Owner Finance & Workshop Tools

We've added powerful, field-tested features to help run a professional, high-volume TV repair workshop:

### ⚙️ Sales & Margins Tracking (by Repair)
* **Part Cost Tracking**: Log exactly what was spent on replacement parts (LED strips, mainboards, panels, etc.) for each job.
* **Profitability Margin Analysis**: The system automatically calculates **Net Profit** (`Total Charged - Part Cost`) and computes gross margin percentages for each individual job.
* **Payment Methods & Billing Status**: Tag transactions with payment modes (`Cash`, `Card`, `Bank Transfer`, or `Unpaid`) to facilitate billing reconciliation.

### 📊 Workshop Backlog & Progress Visualizer
* **Stacked Progress Bar**: Located directly above the repair log, it displays the relative percentage of units in different lifecycle states:
  * **Quote Approval** (`Pending Acceptance`): Invaluable status for quotes sent to customers that are awaiting confirmation before work begins.
  * **On Bench** (`Pending`, `In Progress`, `Waiting for Parts`): Real-time look at active repair jobs.
  * **Completed / Paid** (`Completed`, `Picked Up`): Successfully discharged units.
  * **Declined / Unrepairable**: Closed jobs that generated no revenue.

### 📉 Advanced Owner Financial Analytics
* **Net Cashflow Trends**: Line-by-line charting of gross billings alongside net profit and component costs over multi-period selections.
* **Job Profitability shares**: High-contrast donut and horizontal bar charts highlighting which TV brands and repair types generate the highest net margins.
* **Capital bound in Parts**: Track capital tied up in stock across various part categories.
* **Showcase Demo Mode**: Instantly toggle synthetic dataset overlays to preview analytics charts on an empty database.

---

## ⚡ Setup & Run Guidelines

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run in development**:
   ```bash
   npm run dev
   ```
   *The local server automatically serves traffic at `http://localhost:3000`*

3. **Build compiled assets**:
   ```bash
   npm run build
   ```
