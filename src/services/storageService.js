const STORAGE_KEYS = {
  STUDENT: 'sanal_danisan_student_v1',
  REPORTS: 'sanal_danisan_reports_v1',
  ACTIVE_CHATS: 'sanal_danisan_active_chats_v1',
};

function safeParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export const storageService = {
  getStudent() {
    return safeParse(localStorage.getItem(STORAGE_KEYS.STUDENT), null);
  },

  saveStudent(student) {
    localStorage.setItem(STORAGE_KEYS.STUDENT, JSON.stringify(student));
  },

  clearStudent() {
    localStorage.removeItem(STORAGE_KEYS.STUDENT);
  },

  getReports() {
    const list = safeParse(localStorage.getItem(STORAGE_KEYS.REPORTS), []);
    return Array.isArray(list) ? list : [];
  },

  saveReport(report) {
    const existing = this.getReports();
    const updated = [report, ...existing.filter((item) => item.id !== report.id)];
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(updated));
    return updated;
  },

  getReportById(reportId) {
    return this.getReports().find((item) => item.id === reportId) || null;
  },

  deleteReport(reportId) {
    const updated = this.getReports().filter((item) => item.id !== reportId);
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(updated));
    return updated;
  },

  getActiveChat(clientId) {
    const all = safeParse(localStorage.getItem(STORAGE_KEYS.ACTIVE_CHATS), {});
    return all[clientId] || null;
  },

  saveActiveChat(clientId, chatSession) {
    const all = safeParse(localStorage.getItem(STORAGE_KEYS.ACTIVE_CHATS), {});
    all[clientId] = chatSession;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_CHATS, JSON.stringify(all));
  },

  clearActiveChat(clientId) {
    const all = safeParse(localStorage.getItem(STORAGE_KEYS.ACTIVE_CHATS), {});
    delete all[clientId];
    localStorage.setItem(STORAGE_KEYS.ACTIVE_CHATS, JSON.stringify(all));
  },
};
