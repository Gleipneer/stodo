import type {
  Project,
  PlanDocument,
  TaskState,
  SourceManifest,
  ReviewReport,
  IpPlanDocument,
} from "@/types/contracts";

// ── Projects ──────────────────────────────────────────────────
export const mockProjects: Project[] = [
  {
    id: "proj-bluestar",
    title: "Bluestar VMware Labb",
    createdAt: "2025-06-01T10:00:00Z",
    updatedAt: "2025-06-14T14:30:00Z",
  },
];

// ── Plan ──────────────────────────────────────────────────────
export const mockPlan: PlanDocument = {
  version: "1.0",
  planId: "plan-bluestar-001",
  title: "Bluestar VMware Labb",
  summary: "Step by step Linux + Windows VM lab in VMware Workstation",
  createdAt: "2025-06-01T10:00:00Z",
  sourceBundleId: "bundle-001",
  assumptions: [
    "Nätet är 192.168.14.0/24",
    "Linux-domänen antas vara bluelinux5.com tills annat verifieras",
  ],
  blockers: [
    "VMware Workstation-licens måste vara aktiverad innan steg 1",
  ],
  steps: [
    {
      id: "step-1",
      order: 1,
      title: "Skapa virtuella maskinet i VMware",
      description: "Skapa alla virtuella maskiner som behövs för labbet.",
      details: [
        "Skapa VM för DC01 (Windows Server 2022)",
        "Skapa VM för uno1 (Ubuntu 22.04)",
        "Tilldela 2 GB RAM och 40 GB disk till varje VM",
      ],
      commands: ["vmrun createVM"],
      verification: [
        "Alla VM:er visas i VMware Workstation inventory",
        "Varje VM har rätt OS-typ konfigurerad",
      ],
      notes: [],
      dependsOn: [],
      sourceRefs: [
        { sourceId: "src-pdf-instruktion", label: "Bluestar instruktion.pdf", page: 1, section: "Förberedelser" },
      ],
      confidence: 0.95,
      estimatedMinutes: 15,
      tags: ["vmware", "setup"],
    },
    {
      id: "step-2",
      order: 2,
      title: "Konfigurera nätverk för uno1",
      description: "Konfigurera nätverksadapter och statisk IP för uno1.",
      details: [
        "Sätt adapter till NAT eller Host-only beroende på design",
        "Konfigurera /etc/netplan/ med statisk IP",
      ],
      commands: ["sudo nano /etc/netplan/01-netcfg.yaml", "sudo netplan apply"],
      verification: [
        "ip a visar korrekt IP på uno1",
        "uno1 kan pinga gateway",
      ],
      notes: [],
      dependsOn: ["step-1"],
      sourceRefs: [
        { sourceId: "src-pdf-instruktion", label: "Bluestar instruktion.pdf", page: 2, section: "Nätverk" },
      ],
      confidence: 0.92,
      estimatedMinutes: 10,
      tags: ["network", "linux"],
    },
    {
      id: "step-3",
      order: 3,
      title: "Sätt LAN IP for uno1",
      description: "Konfigurera uno1 med korrekt LAN-adress enligt IP-planen.",
      details: [
        "Uno1 LAN-interfacet ska vara 192.168.14.1.1/24",
      ],
      commands: ["ip a", "sudo netplan apply"],
      verification: [
        "ip a visar 192.168.14.1.1/24 på rätt interface",
      ],
      notes: [],
      dependsOn: ["step-2"],
      sourceRefs: [
        { sourceId: "src-pdf-instruktion", label: "Bluestar instruktion.pdf", page: 3 },
        { sourceId: "src-guide-png", label: "A Comprehensive Guide.png" },
      ],
      confidence: 0.88,
      estimatedMinutes: 5,
      tags: ["network", "ip"],
    },
    {
      id: "step-4",
      order: 4,
      title: "Verify LAN IP for uno1",
      description: "Säkerställ att uno1 har korrekt statisk LAN-IP.",
      details: [
        "Uno1 LAN-interfacet ska vara 192.168.14.1.1/24",
        "Ping 192.168.14.1 från DC01 för att kontrollera nätverksgrri",
      ],
      commands: ["ip a", "ping 192.168.14.1", "sudo netplan apply"],
      verification: [
        "192.168.14.1 svarar från ping på DC01",
        "Uno1 kan pinga gateway",
      ],
      notes: ["Konfigurationen sparas när verifiering är korrekt och markerad."],
      dependsOn: ["step-3"],
      sourceRefs: [
        { sourceId: "src-pdf-instruktion", label: "Bluestar instruktion.pdf", page: 4, quote: "Dlan säger Uno1 LAN interface – 192.168.14.1/24" },
        { sourceId: "src-guide-png", label: "A Comprehensive Guide.png", quote: "Visuell guide visar UnO1 LAN interface går till 192.168.14.1/4" },
      ],
      confidence: 0.96,
      estimatedMinutes: 5,
      tags: ["verification", "network"],
    },
    {
      id: "step-5",
      order: 5,
      title: "Nätve Raagmentera uno1",
      description: "Segmentera nätverkstrafik på uno1.",
      details: [
        "Konfigurera VLAN-tagging om tillämpligt",
        "Verifiera att trafik separeras korrekt",
      ],
      commands: [],
      verification: [
        "Nätverkssegmentering fungerar korrekt",
      ],
      notes: [],
      dependsOn: ["step-4"],
      sourceRefs: [],
      confidence: 0.65,
      estimatedMinutes: 20,
      tags: ["network", "security"],
    },
    {
      id: "step-6",
      order: 6,
      title: "Installera och konfigurera Sanita.",
      description: "Installera Samba-server på uno1.",
      details: [
        "Installera samba-paketet",
        "Konfigurera smb.conf",
      ],
      commands: ["sudo apt install samba", "sudo nano /etc/samba/smb.conf"],
      verification: [
        "Samba-tjänsten körs",
        "Delning är åtkomlig från Windows-klient",
      ],
      notes: [],
      dependsOn: ["step-5"],
      sourceRefs: [
        { sourceId: "src-pdf-instruktion", label: "Bluestar instruktion.pdf", page: 6 },
      ],
      confidence: 0.85,
      estimatedMinutes: 20,
      tags: ["samba", "linux"],
    },
    {
      id: "step-7",
      order: 7,
      title: "Installera BIND för bluelinux5.com",
      description: "Konfigurera DNS-server med BIND9.",
      details: [
        "Installera bind9",
        "Skapa forward zone för bluelinux5.com",
        "Skapa reverse zone",
      ],
      commands: ["sudo apt install bind9", "sudo nano /etc/bind/named.conf.local"],
      verification: [
        "nslookup bluelinux5.com returnerar korrekt IP",
        "Reverse lookup fungerar",
      ],
      notes: [],
      dependsOn: ["step-4"],
      sourceRefs: [
        { sourceId: "src-pdf-instruktion", label: "Bluestar instruktion.pdf", page: 7 },
      ],
      confidence: 0.9,
      estimatedMinutes: 25,
      tags: ["dns", "bind"],
    },
    {
      id: "step-8",
      order: 8,
      title: "Skapa secondary zone malax DNS",
      description: "Konfigurera secondary DNS zone.",
      details: [
        "Lägg till secondary zone i named.conf.local",
        "Konfigurera zone transfer från primär server",
      ],
      commands: [],
      verification: [
        "Secondary zone laddar korrekt",
        "Zone transfer fungerar",
      ],
      notes: [],
      dependsOn: ["step-7"],
      sourceRefs: [],
      confidence: 0.7,
      estimatedMinutes: 15,
      tags: ["dns"],
    },
  ],
};

// ── Task State ────────────────────────────────────────────────
export const mockTaskState: TaskState = {
  planId: "plan-bluestar-001",
  updatedAt: "2025-06-14T14:30:00Z",
  stepStates: {
    "step-1": {
      status: "done",
      checkedVerification: [0, 1],
      userNotes: ["Klart, alla VM:er skapade."],
      startedAt: "2025-06-10T09:00:00Z",
      completedAt: "2025-06-10T09:15:00Z",
    },
    "step-2": {
      status: "done",
      checkedVerification: [0, 1],
      userNotes: [],
      startedAt: "2025-06-10T09:20:00Z",
      completedAt: "2025-06-10T09:30:00Z",
    },
    "step-3": {
      status: "in_progress",
      checkedVerification: [0],
      userNotes: [],
      startedAt: "2025-06-10T09:35:00Z",
    },
    "step-4": {
      status: "blocked",
      checkedVerification: [],
      userNotes: ["Väntar på att steg 3 ska slutföras."],
    },
    "step-5": {
      status: "todo",
      checkedVerification: [],
      userNotes: [],
    },
    "step-6": {
      status: "todo",
      checkedVerification: [],
      userNotes: [],
    },
    "step-7": {
      status: "todo",
      checkedVerification: [],
      userNotes: [],
    },
    "step-8": {
      status: "todo",
      checkedVerification: [],
      userNotes: [],
    },
  },
};

// ── Source Manifest ───────────────────────────────────────────
export const mockSourceManifest: SourceManifest = {
  bundleId: "bundle-001",
  items: [
    {
      sourceId: "src-pdf-instruktion",
      fileName: "Bluestar instruktion.pdf",
      fileType: "pdf",
      sha256: "a1b2c3d4e5f6...",
      path: "sources/original/Bluestar instruktion.pdf",
      usedInPlan: true,
      extractedTextPath: "sources/extracted/Bluestar_instruktion.txt",
    },
    {
      sourceId: "src-guide-png",
      fileName: "A Comprehensive Guide.png",
      fileType: "image",
      sha256: "f6e5d4c3b2a1...",
      path: "sources/original/A Comprehensive Guide.png",
      usedInPlan: true,
    },
    {
      sourceId: "src-notes-md",
      fileName: "lab-notes.md",
      fileType: "markdown",
      path: "sources/original/lab-notes.md",
      usedInPlan: false,
    },
  ],
};

// ── Review Report ─────────────────────────────────────────────
export const mockReviewReport: ReviewReport = {
  planId: "plan-bluestar-001",
  schemaValid: true,
  missingSourceRefs: ["step-5", "step-8"],
  missingVerification: [],
  circularDependencies: [],
  lowConfidenceSteps: ["step-5", "step-8"],
  warnings: [
    "Step 5 has no source references – plan quality uncertain",
    "Step 8 has low confidence (0.7) – review recommended",
    "Step 5 confidence below 0.7 – may need manual verification",
  ],
  generatedAt: "2025-06-14T14:00:00Z",
};

// ── IP Plan ───────────────────────────────────────────────────
export const mockIpPlan: IpPlanDocument = {
  version: "1.0",
  planId: "plan-bluestar-001",
  title: "Bluestar Lab Network Plan",
  subnet: "192.168.14.0/24",
  gateway: "192.168.14.1",
  dnsServers: ["192.168.14.10", "8.8.8.8"],
  dhcpRange: {
    start: "192.168.14.100",
    end: "192.168.14.200",
  },
  reservations: [
    { name: "Printer", ip: "192.168.14.50", mac: "AA:BB:CC:DD:EE:01", purpose: "Network printer" },
    { name: "NAS", ip: "192.168.14.51", mac: "AA:BB:CC:DD:EE:02", purpose: "File storage" },
  ],
  staticAssignments: [
    { name: "DC01", ip: "192.168.14.10", role: "Domain Controller", fqdn: "dc01.bluelinux5.com" },
    { name: "uno1", ip: "192.168.14.11", role: "Linux Server", fqdn: "uno1.bluelinux5.com", notes: ["Primary app server"] },
    { name: "gateway", ip: "192.168.14.1", role: "Gateway/Router" },
  ],
  notes: [
    "Subnet supports up to 254 hosts",
    "DHCP range reserved for dynamic clients only",
  ],
  conflicts: [
    "192.168.14.11 is assigned to uno1 but step-3 references 192.168.14.1.1 – possible typo",
  ],
};
