import { calculateTotalHours } from "@/lib/utils";
import { X_MAX, Y_MAX } from "@/lib/constants";
import type {
  AdminDashboardStats,
  AttendanceRecord,
  AttendanceSheet,
  AttendanceStatus,
  ForemanDashboardStats,
  SIAttendanceEntry,
  Site,
  SiteInchargeDashboardStats,
  User,
  Worker,
} from "@/lib/types";

type MockUser = User & { password: string };

type MockDatabase = {
  users: MockUser[];
  sites: Site[];
  workers: Worker[];
  attendanceSheets: AttendanceSheet[];
  attendanceRecords: AttendanceRecord[];
  siAttendanceEntries: SIAttendanceEntry[];
};

declare global {
  var __constructionErpMockDb__: MockDatabase | undefined;
}

const today = new Date().toISOString().slice(0, 10);

function seedDatabase(): MockDatabase {
  const users: MockUser[] = [
    {
      id: "user-admin-1",
      auth_id: null,
      username: "admin",
      name: "Project Admin",
      father_name: "Shyam Lal",
      role: "ADMIN",
      phone: "9999999999",
      photo_url: null,
      site_id: null,
      parent_id: null,
      created_at: new Date().toISOString(),
      password: "admin123",
    },
    {
      id: "user-si-1",
      auth_id: null,
      username: "si1",
      name: "Rahul Site Incharge",
      father_name: "Mahadev Prasad",
      role: "SITE_INCHARGE",
      phone: "8888888888",
      photo_url: null,
      site_id: "site-1",
      parent_id: null,
      created_at: new Date().toISOString(),
      password: "si123",
    },
    {
      id: "user-foreman-1",
      auth_id: null,
      username: "foreman1",
      name: "Mahesh Foreman",
      father_name: "Brijesh Kumar",
      role: "FOREMAN",
      phone: "7777777777",
      photo_url: null,
      site_id: "site-1",
      parent_id: "user-si-1",
      created_at: new Date().toISOString(),
      password: "foreman123",
    },
  ];

  const sites: Site[] = [
    {
      id: "site-1",
      name: "Metro Tower Phase 1",
      location: "Noida Sector 62",
      incharge_id: "user-si-1",
      created_at: new Date().toISOString(),
    },
  ];

  const workers: Worker[] = [
    {
      id: "worker-1",
      name: "Aman",
      father_name: "Ramesh",
      phone_number: "9000000001",
      aadhar_card: null,
      worker_type: "Mason",
      foreman_id: "user-foreman-1",
      site_id: "site-1",
      created_at: new Date().toISOString(),
    },
    {
      id: "worker-2",
      name: "Ravi",
      father_name: "Suresh",
      phone_number: "9000000002",
      aadhar_card: null,
      worker_type: "Helper",
      foreman_id: "user-foreman-1",
      site_id: "site-1",
      created_at: new Date().toISOString(),
    },
    {
      id: "worker-3",
      name: "Sohan",
      father_name: "Mohan",
      phone_number: "9000000003",
      aadhar_card: null,
      worker_type: "Electrician",
      foreman_id: "user-foreman-1",
      site_id: "site-1",
      created_at: new Date().toISOString(),
    },
  ];

  const attendanceSheets: AttendanceSheet[] = [
    {
      id: "sheet-admin-pending-1",
      foreman_id: "user-foreman-1",
      site_id: "site-1",
      date: today,
      in_time: "09:00",
      out_time: "18:00",
      status: "SENT_TO_ADMIN",
      created_at: new Date().toISOString(),
    },
  ];

  const attendanceRecords: AttendanceRecord[] = workers.map((worker, index) => ({
    id: `record-${index + 1}`,
    sheet_id: "sheet-admin-pending-1",
    worker_id: worker.id,
    present: index !== 2,
    x_value: index !== 2 ? 1 : 0,
    y_value: index === 1 ? 2 : 0,
    total_hours: index !== 2 ? calculateTotalHours(1, index === 1 ? 2 : 0) : 0,
    double_check: true,
    created_at: new Date().toISOString(),
  }));

  return { users, sites, workers, attendanceSheets, attendanceRecords, siAttendanceEntries: [] };
}

export function getMockDb() {
  if (!globalThis.__constructionErpMockDb__) {
    globalThis.__constructionErpMockDb__ = seedDatabase();
  }

  return globalThis.__constructionErpMockDb__;
}

export function sanitizeUser(user: MockUser): User {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

export function getMockUserByUsername(username: string) {
  return getMockDb().users.find((user) => user.username.toLowerCase() === username.toLowerCase()) ?? null;
}

export function getMockUserById(userId: string) {
  const user = getMockDb().users.find((entry) => entry.id === userId);
  return user ? sanitizeUser(user) : null;
}

export function getMockWorkersByForeman(foremanId: string) {
  return getMockDb().workers.filter((worker) => worker.foreman_id === foremanId);
}

export function getMockSiteById(siteId: string | null) {
  if (!siteId) return null;
  return getMockDb().sites.find((site) => site.id === siteId) ?? null;
}

export function getMockRecordsBySheet(sheetId: string) {
  const db = getMockDb();
  return db.attendanceRecords.map((record) => ({ ...record })).filter((record) => record.sheet_id === sheetId);
}

export function updateMockAttendanceRecord(input: { record_id: string; x_value?: number; y_value?: number; present?: boolean }) {
  const db = getMockDb();
  const record = db.attendanceRecords.find((entry) => entry.id === input.record_id);
  if (!record) {
    throw new Error("Attendance record not found.");
  }

  // Update present status if provided
  if (input.present !== undefined) {
    record.present = input.present;
  }

  // Update x and y values if provided
  const xValue = input.x_value !== undefined ? input.x_value : record.x_value;
  const yValue = input.y_value !== undefined ? input.y_value : record.y_value;

  if (xValue < 0 || xValue > X_MAX || yValue < 0 || yValue > Y_MAX) {
    throw new Error("X or Y value out of range.");
  }

  // Enforce consistency: if Absent, set X and Y to 0
  if (!record.present && (xValue !== 0 || yValue !== 0)) {
    record.x_value = 0;
    record.y_value = 0;
  } else if (record.present && xValue === 0 && yValue === 0) {
    throw new Error("You cannot save this record while status is Present with X=0 and Y=0. Please enter X or Y above 0.");
  } else {
    record.x_value = xValue;
    record.y_value = yValue;
  }

  record.total_hours = record.present ? calculateTotalHours(record.x_value, record.y_value) : 0;

  return { ...record };
}

export function deleteMockAttendanceRecord(recordId: string) {
  const db = getMockDb();
  const index = db.attendanceRecords.findIndex((entry) => entry.id === recordId);
  if (index === -1) {
    throw new Error("Attendance record not found.");
  }

  const [deleted] = db.attendanceRecords.splice(index, 1);
  return { ...deleted };
}

export function getMockSheetsForUser(user: User) {
  const db = getMockDb();

  if (user.role === "ADMIN") return db.attendanceSheets.map((sheet) => ({ ...sheet }));
  if (user.role === "SITE_INCHARGE") return db.attendanceSheets.filter((sheet) => sheet.site_id === user.site_id).map((sheet) => ({ ...sheet }));
  return db.attendanceSheets.filter((sheet) => sheet.foreman_id === user.id).map((sheet) => ({ ...sheet }));
}

export function getAdminDashboardStats(): AdminDashboardStats {
  const db = getMockDb();
  return {
    totalSites: db.sites.length,
    totalWorkers: db.workers.length,
    pendingApprovals: db.attendanceSheets.filter((sheet) => sheet.status === "SENT_TO_ADMIN").length,
    recentSubmissions: db.attendanceSheets.slice().sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 3),
  };
}

export function getSiteInchargeDashboardStats(user: User): SiteInchargeDashboardStats {
  const db = getMockDb();
  const todaysSheets = db.attendanceSheets
    .filter((sheet) => sheet.site_id === user.site_id && sheet.date === today)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  const recentSubmissions = todaysSheets.slice(0, 5).map((sheet) => {
    const foreman = db.users.find((entry) => entry.id === sheet.foreman_id);
    return {
      sheet_id: sheet.id,
      foreman_name: foreman?.name ?? sheet.foreman_id,
      submission_time: sheet.created_at,
    };
  });

  return {
    pendingReviews: db.attendanceSheets.filter((sheet) => sheet.site_id === user.site_id && sheet.status === "SENT_TO_SI").length,
    foremenCount: db.users.filter((entry) => entry.role === "FOREMAN" && entry.parent_id === user.id).length,
    todayStatus: todaysSheets.length > 0 ? `${todaysSheets.length} submission${todaysSheets.length === 1 ? "" : "s"} today` : "No activity yet",
    recentSubmissions,
  };
}

export function getForemanDashboardStats(user: User): ForemanDashboardStats {
  const db = getMockDb();
  const todaysSheet = db.attendanceSheets.find((sheet) => sheet.foreman_id === user.id && sheet.date === today);

  return {
    workersCount: db.workers.filter((worker) => worker.foreman_id === user.id).length,
    todaySheetStatus: todaysSheet?.status ?? "NOT_STARTED",
  };
}

export function createMockSite(input: { name: string; location?: string | null; incharge_id?: string | null }) {
  const db = getMockDb();
  const site: Site = {
    id: `site-${crypto.randomUUID()}`,
    name: input.name,
    location: input.location ?? null,
    incharge_id: input.incharge_id ?? null,
    created_at: new Date().toISOString(),
  };
  db.sites.push(site);
  return site;
}

export function updateMockSite(siteId: string, input: Partial<Pick<Site, "name" | "location" | "incharge_id">>) {
  const db = getMockDb();
  const site = db.sites.find((entry) => entry.id === siteId);
  if (!site) return null;
  Object.assign(site, input);
  return site;
}

export function deleteMockSite(siteId: string) {
  const db = getMockDb();
  const hasAttendance = db.attendanceSheets.some((sheet) => sheet.site_id === siteId);
  if (hasAttendance) {
    throw new Error("Cannot delete site with attendance history.");
  }
  db.sites = db.sites.filter((site) => site.id !== siteId);
}

export function createMockUser(input: {
  username: string;
  name: string;
  father_name?: string | null;
  phone?: string | null;
  password: string;
  role: User["role"];
  site_id?: string | null;
  parent_id?: string | null;
}) {
  const db = getMockDb();
  const normalizedUsername = input.username?.trim();
  const normalizedName = input.name?.trim();
  const normalizedPassword = input.password?.trim();

  if (!normalizedName) {
    throw new Error("Name is required.");
  }

  if (!normalizedUsername) {
    throw new Error("Username is required.");
  }

  if (!normalizedPassword || normalizedPassword.length < 4) {
    throw new Error("Password must be at least 4 characters.");
  }

  if (db.users.some((user) => user.username.toLowerCase() === normalizedUsername.toLowerCase())) {
    throw new Error("Username already exists.");
  }

  const user: MockUser = {
    id: `user-${crypto.randomUUID()}`,
    auth_id: null,
    username: normalizedUsername,
    name: normalizedName,
    father_name: input.father_name?.trim() || null,
    role: input.role,
    phone: input.phone?.trim() || null,
    site_id: input.site_id ?? null,
    parent_id: input.parent_id ?? null,
    created_at: new Date().toISOString(),
    password: normalizedPassword,
  };

  db.users.push(user);
  return sanitizeUser(user);
}

export function updateMockUser(
  userId: string,
  input: Partial<Pick<User, "name" | "father_name" | "phone" | "photo_url" | "site_id" | "parent_id" | "username">> & {
    password?: string;
  },
) {
  const db = getMockDb();
  const user = db.users.find((entry) => entry.id === userId);
  if (!user) return null;

  if (
    input.username &&
    db.users.some(
      (entry) => entry.id !== userId && entry.username.toLowerCase() === input.username?.toLowerCase(),
    )
  ) {
    throw new Error("Username already exists.");
  }

  if (typeof input.password === "string") {
    if (input.password.trim().length < 4) {
      throw new Error("Password must be at least 4 characters.");
    }

    user.password = input.password;
  }

  const { password: _password, ...safeInput } = input;

  const mutableUser = user as unknown as Record<string, unknown>;

  Object.entries(safeInput).forEach(([key, value]) => {
    if (value !== undefined) {
      if (typeof value === "string") {
        mutableUser[key] = value.trim();
      } else {
        mutableUser[key] = value;
      }
    }
  });

  return sanitizeUser(user);
}

export function deleteMockUser(userId: string) {
  const db = getMockDb();
  const user = db.users.find((entry) => entry.id === userId);
  if (!user) return;

  if (user.role === "SITE_INCHARGE") {
    db.sites = db.sites.map((site) =>
      site.incharge_id === userId ? { ...site, incharge_id: null } : site,
    );
    db.users = db.users.map((entry) =>
      entry.parent_id === userId ? { ...entry, parent_id: null } : entry,
    );
  }

  if (user.role === "FOREMAN") {
    const deletedSheetIds = db.attendanceSheets
      .filter((sheet) => sheet.foreman_id === userId)
      .map((sheet) => sheet.id);

    db.workers = db.workers.filter((worker) => worker.foreman_id !== userId);
    db.attendanceSheets = db.attendanceSheets.filter((sheet) => sheet.foreman_id !== userId);
    db.attendanceRecords = db.attendanceRecords.filter(
      (record) => !deletedSheetIds.includes(record.sheet_id),
    );
  }

  db.users = db.users.filter((user) => user.id !== userId);
}

export function changeMockUserPassword(input: { userId: string; currentPassword: string; newPassword: string }) {
  const db = getMockDb();
  const user = db.users.find((entry) => entry.id === input.userId);

  if (!user) {
    throw new Error("User not found.");
  }

  if (user.password !== input.currentPassword) {
    throw new Error("Current password is incorrect.");
  }

  if (input.newPassword.trim().length < 4) {
    throw new Error("New password must be at least 4 characters.");
  }

  user.password = input.newPassword;
  return true;
}

export function listMockUsers(role?: User["role"]) {
  const users = getMockDb().users.filter((user) => (role ? user.role === role : true));
  return users.map(sanitizeUser);
}

export function listMockSites() {
  return getMockDb().sites.map((site) => ({ ...site }));
}

export function listMockWorkers(filters?: { foreman_id?: string | null; site_id?: string | null }) {
  return getMockDb().workers.filter((worker) => {
    const foremanMatch = filters?.foreman_id ? worker.foreman_id === filters.foreman_id : true;
    const siteMatch = filters?.site_id ? worker.site_id === filters.site_id : true;
    return foremanMatch && siteMatch;
  });
}

export function createMockWorker(input: {
  name: string;
  father_name?: string | null;
  phone_number?: string | null;
  aadhar_card?: string | null;
  worker_type?: string | null;
  foreman_id: string;
  site_id: string;
}) {
  const worker: Worker = {
    id: `worker-${crypto.randomUUID()}`,
    name: input.name,
    father_name: input.father_name?.trim() || "Unknown",
    phone_number: input.phone_number?.trim() || "",
    aadhar_card: input.aadhar_card?.trim() || null,
    worker_type: input.worker_type?.trim() || null,
    foreman_id: input.foreman_id,
    site_id: input.site_id,
    created_at: new Date().toISOString(),
  };

  getMockDb().workers.push(worker);
  return worker;
}

export function updateMockWorker(
  workerId: string,
  input: Partial<Pick<Worker, "name" | "father_name" | "phone_number" | "aadhar_card" | "worker_type" | "foreman_id" | "site_id">>,
) {
  const worker = getMockDb().workers.find((entry) => entry.id === workerId);
  if (!worker) return null;
  Object.assign(worker, input);
  return worker;
}

export function deleteMockWorker(workerId: string) {
  const db = getMockDb();
  db.workers = db.workers.filter((worker) => worker.id !== workerId);
  db.attendanceRecords = db.attendanceRecords.filter((record) => record.worker_id !== workerId);
}

export function listMockSheets(filters?: {
  status?: AttendanceStatus | null;
  site_id?: string | null;
  foreman_id?: string | null;
  date?: string | null;
  from?: string | null;
  to?: string | null;
}) {
  return getMockDb().attendanceSheets.filter((sheet) => {
    if (filters?.status && sheet.status !== filters.status) return false;
    if (filters?.site_id && sheet.site_id !== filters.site_id) return false;
    if (filters?.foreman_id && sheet.foreman_id !== filters.foreman_id) return false;
    if (filters?.date && sheet.date !== filters.date) return false;
    if (filters?.from && sheet.date < filters.from) return false;
    if (filters?.to && sheet.date > filters.to) return false;
    return true;
  });
}

export function submitMockAttendance(input: {
  foremanId: string;
  siteId: string;
  date: string;
  in_time: string | null;
  out_time: string | null;
  records: Array<{ worker_id: string; present: boolean; x_value: number; y_value: number }>;
}) {
  const db = getMockDb();
  const existing = db.attendanceSheets.find((sheet) => sheet.foreman_id === input.foremanId && sheet.date === input.date);
  if (existing) {
    throw new Error("Attendance for this foreman and date already exists.");
  }

  for (const record of input.records) {
    if (record.x_value < 0 || record.x_value > X_MAX || record.y_value < 0 || record.y_value > Y_MAX) {
      throw new Error("X or Y value out of range.");
    }

    if (record.present && record.x_value === 0 && record.y_value === 0) {
      throw new Error("You cannot submit this attendance. A present worker has X=0 and Y=0. Please enter X or Y above 0.");
    }
  }

  const sheet: AttendanceSheet = {
    id: `sheet-${crypto.randomUUID()}`,
    foreman_id: input.foremanId,
    site_id: input.siteId,
    date: input.date,
    in_time: input.in_time,
    out_time: input.out_time,
    status: "SENT_TO_SI",
    created_at: new Date().toISOString(),
  };

  const records: AttendanceRecord[] = input.records.map((record) => ({
    id: `record-${crypto.randomUUID()}`,
    sheet_id: sheet.id,
    worker_id: record.worker_id,
    present: record.present,
    x_value: record.present ? record.x_value : 0,
    y_value: record.present ? record.y_value : 0,
    total_hours: record.present ? calculateTotalHours(record.x_value, record.y_value) : 0,
    double_check: false,
    created_at: new Date().toISOString(),
  }));

  db.attendanceSheets.push(sheet);
  db.attendanceRecords.push(...records);
  return { sheet, records };
}

export function reviewMockAttendance(input: {
  sheet_id: string;
  records: Array<{ id: string; present: boolean; x_value: number; y_value: number; double_check: boolean }>;
  reviewedBy: User;
}) {
  const db = getMockDb();
  const sheet = db.attendanceSheets.find((entry) => entry.id === input.sheet_id);

  if (!sheet) throw new Error("Attendance sheet not found.");
  if (sheet.status !== "SENT_TO_SI") throw new Error("Only SENT_TO_SI sheets can be forwarded.");

  input.records.forEach((update) => {
    const record = db.attendanceRecords.find((entry) => entry.id === update.id && entry.sheet_id === input.sheet_id);
    if (!record) return;

    if (update.x_value < 0 || update.x_value > X_MAX || update.y_value < 0 || update.y_value > Y_MAX) {
      throw new Error("X or Y value out of range.");
    }

    if (update.present && update.x_value === 0 && update.y_value === 0) {
      throw new Error("You cannot forward this sheet. A present worker has X=0 and Y=0. Please enter X or Y above 0.");
    }

    record.present = update.present;
    record.x_value = record.present ? update.x_value : 0;
    record.y_value = record.present ? update.y_value : 0;
    record.total_hours = record.present ? calculateTotalHours(record.x_value, record.y_value) : 0;
    record.double_check = update.double_check;
  });

  sheet.status = "SENT_TO_ADMIN";

  const existingEntry = db.siAttendanceEntries.find(
    (entry) => entry.si_user_id === input.reviewedBy.id && entry.date === sheet.date,
  );

  if (existingEntry) {
    existingEntry.status = "PRESENT";
    existingEntry.name = input.reviewedBy.name;
    existingEntry.phone_number = input.reviewedBy.phone;
    existingEntry.site_id = input.reviewedBy.site_id;
    existingEntry.source_sheet_id = sheet.id;
  } else {
    db.siAttendanceEntries.push({
      id: `si-attendance-${crypto.randomUUID()}`,
      si_user_id: input.reviewedBy.id,
      site_id: input.reviewedBy.site_id,
      date: sheet.date,
      name: input.reviewedBy.name,
      father_name: null,
      phone_number: input.reviewedBy.phone,
      status: "PRESENT",
      source_sheet_id: sheet.id,
      created_at: new Date().toISOString(),
    });
  }

  return sheet;
}

export function listMockSIAttendanceEntries(filters?: {
  si_user_id?: string | null;
  site_id?: string | null;
  date?: string | null;
  from?: string | null;
  to?: string | null;
}) {
  return getMockDb().siAttendanceEntries.filter((entry) => {
    if (filters?.si_user_id && entry.si_user_id !== filters.si_user_id) return false;
    if (filters?.site_id && entry.site_id !== filters.site_id) return false;
    if (filters?.date && entry.date !== filters.date) return false;
    if (filters?.from && entry.date < filters.from) return false;
    if (filters?.to && entry.date > filters.to) return false;
    return true;
  });
}

export function getMockSIAttendanceByDate(date: string, siteId?: string | null) {
  const db = getMockDb();
  const siteIncharges = db.users.filter(
    (user) => user.role === "SITE_INCHARGE" && (siteId ? user.site_id === siteId : true),
  );

  return siteIncharges.map((siteIncharge) => {
    const presentEntry = db.siAttendanceEntries.find(
      (entry) => entry.si_user_id === siteIncharge.id && entry.date === date,
    );

    if (presentEntry) {
      return { ...presentEntry };
    }

    const fallbackEntry: SIAttendanceEntry = {
      id: `si-attendance-absent-${siteIncharge.id}-${date}`,
      si_user_id: siteIncharge.id,
      site_id: siteIncharge.site_id,
      date,
      name: siteIncharge.name,
      father_name: null,
      phone_number: siteIncharge.phone,
      status: "ABSENT",
      source_sheet_id: null,
      created_at: new Date().toISOString(),
    };

    return fallbackEntry;
  });
}

export function approveMockAttendance(sheetId: string) {
  const db = getMockDb();
  const sheet = db.attendanceSheets.find((entry) => entry.id === sheetId);
  if (!sheet) throw new Error("Attendance sheet not found.");
  if (sheet.status !== "SENT_TO_ADMIN") throw new Error("Only SENT_TO_ADMIN sheets can be approved.");

  const sheetRecords = db.attendanceRecords.filter((record) => record.sheet_id === sheetId);
  const hasInvalidPresentRecord = sheetRecords.some((record) => record.present && record.x_value === 0 && record.y_value === 0);
  if (hasInvalidPresentRecord) {
    throw new Error("You cannot approve this sheet. A present worker has X=0 and Y=0. Please correct values first.");
  }

  sheet.status = "APPROVED";
  return sheet;
}
