import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppPage,
  Brand,
  Complaint,
  ComplaintStatus,
  Language,
  MonitoringRecord,
  NotificationItem,
  ThemeMode,
  ToastMessage,
  UserAccount,
} from '../types';
import {
  createDemoUser,
  DEMO_BRANDS,
  DEMO_COMPLAINTS,
  DEMO_MONITORING_RECORDS,
  DEMO_USER_ID,
} from '../data/demoData';
import { hashPassword, verifyPassword } from '../utils/crypto';

const STORAGE_KEYS = {
  USERS: 'qare_users_v1',
  SESSION_USER_ID: 'qare_session_user_v1',
  REMEMBER_ME: 'qare_remember_me_v1',
  REMEMBERED_USERNAME: 'qare_remembered_username_v1',
  BRANDS: 'qare_brands_v1',
  ACTIVE_BRAND: 'qare_active_brand_v1',
  MONITORING: 'qare_monitoring_v1',
  COMPLAINTS: 'qare_complaints_v1',
  THEME: 'qare_theme_v1',
  LANGUAGE: 'qare_language_v1',
};

interface QareContextValue {
  ready: boolean;
  currentUser: UserAccount | null;
  rememberMe: boolean;
  rememberedUsername: string;
  activePage: AppPage;
  setActivePage: (page: AppPage) => void;
  selectedComplaintId: string | null;
  setSelectedComplaintId: (id: string | null) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  brands: Brand[];
  activeBrand: Brand | null;
  setActiveBrandId: (brandId: string) => void;
  monitoringRecords: MonitoringRecord[];
  activeBrandMonitoring: MonitoringRecord[];
  complaints: Complaint[];
  activeBrandComplaints: Complaint[];
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], message: string) => void;
  dismissToast: (id: string) => void;
  hasDemoData: boolean;
  // Auth
  login: (username: string, password: string, remember: boolean) => Promise<{ ok: boolean; error?: string }>;
  loginDemo: () => Promise<void>;
  register: (data: {
    username: string;
    fullName: string;
    email: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (updates: { fullName: string; email: string; avatarId: string; role: string }) => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  // Brands
  addBrand: (brand: Omit<Brand, 'id' | 'ownerId' | 'createdAt'>) => Brand;
  updateBrand: (id: string, updates: Partial<Omit<Brand, 'id' | 'ownerId'>>) => void;
  deleteBrand: (id: string) => void;
  // Monitoring
  addMonitoringRecord: (record: Omit<MonitoringRecord, 'id' | 'createdAt'>) => void;
  updateMonitoringRecord: (id: string, updates: Partial<MonitoringRecord>) => void;
  deleteMonitoringRecord: (id: string) => void;
  // Complaints
  addComplaint: (
    complaint: Omit<Complaint, 'id' | 'timeline' | 'reportedAt'> & { reportedAt?: string }
  ) => Complaint;
  updateComplaint: (id: string, updates: Partial<Complaint>) => void;
  updateComplaintStatus: (id: string, newStatus: ComplaintStatus, note: string, assignedTo?: string) => void;
  deleteComplaint: (id: string) => void;
  // Demo controls
  removeDemoData: () => void;
  restoreDemoData: () => void;
}

const QareContext = createContext<QareContextValue | null>(null);

function safeJsonParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const QareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [rememberedUsername, setRememberedUsername] = useState<string>('yasmine');
  const [activePage, setActivePage] = useState<AppPage>('home');
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LANGUAGE);
    return saved === 'en' ? 'en' : 'id';
  });

  const [allBrands, setAllBrands] = useState<Brand[]>([]);
  const [activeBrandId, setActiveBrandIdState] = useState<string | null>(null);
  const [allMonitoring, setAllMonitoring] = useState<MonitoringRecord[]>([]);
  const [allComplaints, setAllComplaints] = useState<Complaint[]>([]);
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
  }, []);

  // Initialize from localStorage + seed demo data on first visit
  useEffect(() => {
    let mounted = true;
    async function init() {
      const demoUser = await createDemoUser();
      const storedUsers = safeJsonParse<UserAccount[]>(
        localStorage.getItem(STORAGE_KEYS.USERS),
        []
      );
      const hasDemoUser = storedUsers.some((u) => u.id === DEMO_USER_ID);
      const mergedUsers = hasDemoUser ? storedUsers : [demoUser, ...storedUsers];

      const storedBrandsRaw = localStorage.getItem(STORAGE_KEYS.BRANDS);
      const storedBrands =
        storedBrandsRaw === null
          ? DEMO_BRANDS
          : safeJsonParse<Brand[]>(storedBrandsRaw, []);

      const storedMonitoringRaw = localStorage.getItem(STORAGE_KEYS.MONITORING);
      const storedMonitoring =
        storedMonitoringRaw === null
          ? DEMO_MONITORING_RECORDS
          : safeJsonParse<MonitoringRecord[]>(storedMonitoringRaw, []);

      const storedComplaintsRaw = localStorage.getItem(STORAGE_KEYS.COMPLAINTS);
      const storedComplaints =
        storedComplaintsRaw === null
          ? DEMO_COMPLAINTS
          : safeJsonParse<Complaint[]>(storedComplaintsRaw, []);

      const savedRemember = localStorage.getItem(STORAGE_KEYS.REMEMBER_ME);
      const rememberBool = savedRemember === null ? true : savedRemember === 'true';
      const savedRememberedName =
        localStorage.getItem(STORAGE_KEYS.REMEMBERED_USERNAME) || 'yasmine';

      const savedSessionId =
        localStorage.getItem(STORAGE_KEYS.SESSION_USER_ID) ||
        sessionStorage.getItem(STORAGE_KEYS.SESSION_USER_ID);

      const savedActiveBrand = localStorage.getItem(STORAGE_KEYS.ACTIVE_BRAND);

      if (!mounted) return;
      setUsers(mergedUsers);
      setAllBrands(storedBrands);
      setAllMonitoring(storedMonitoring);
      setAllComplaints(storedComplaints);
      setRememberMe(rememberBool);
      setRememberedUsername(savedRememberedName);

      if (savedSessionId && mergedUsers.some((u) => u.id === savedSessionId)) {
        setCurrentUserId(savedSessionId);
      }
      if (savedActiveBrand) {
        setActiveBrandIdState(savedActiveBrand);
      }

      if (storedBrandsRaw === null) {
        localStorage.setItem(STORAGE_KEYS.BRANDS, JSON.stringify(storedBrands));
      }
      if (storedMonitoringRaw === null) {
        localStorage.setItem(STORAGE_KEYS.MONITORING, JSON.stringify(storedMonitoring));
      }
      if (storedComplaintsRaw === null) {
        localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(storedComplaints));
      }
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(mergedUsers));

      setReady(true);
    }
    init();
    return () => {
      mounted = false;
    };
  }, []);

  // Persist changes
  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEYS.BRANDS, JSON.stringify(allBrands));
  }, [allBrands, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEYS.MONITORING, JSON.stringify(allMonitoring));
  }, [allMonitoring, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(allComplaints));
  }, [allComplaints, ready]);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  // Scope brands to logged-in user
  const brands = useMemo(() => {
    if (!currentUser) return [];
    return allBrands.filter((b) => b.ownerId === currentUser.id);
  }, [allBrands, currentUser]);

  const activeBrand = useMemo(() => {
    if (brands.length === 0) return null;
    const found = brands.find((b) => b.id === activeBrandId);
    return found || brands[0];
  }, [brands, activeBrandId]);

  const setActiveBrandId = useCallback((brandId: string) => {
    setActiveBrandIdState(brandId);
    localStorage.setItem(STORAGE_KEYS.ACTIVE_BRAND, brandId);
  }, []);

  const userBrandIds = useMemo(() => new Set(brands.map((b) => b.id)), [brands]);

  const monitoringRecords = useMemo(
    () => allMonitoring.filter((m) => userBrandIds.has(m.brandId)),
    [allMonitoring, userBrandIds]
  );

  const activeBrandMonitoring = useMemo(() => {
    if (!activeBrand) return [];
    return monitoringRecords.filter((m) => m.brandId === activeBrand.id);
  }, [monitoringRecords, activeBrand]);

  const complaints = useMemo(
    () => allComplaints.filter((c) => userBrandIds.has(c.brandId)),
    [allComplaints, userBrandIds]
  );

  const activeBrandComplaints = useMemo(() => {
    if (!activeBrand) return [];
    return complaints.filter((c) => c.brandId === activeBrand.id);
  }, [complaints, activeBrand]);

  const hasDemoData = useMemo(
    () =>
      allBrands.some((b) => b.isDemo) ||
      allMonitoring.some((m) => m.isDemo) ||
      allComplaints.some((c) => c.isDemo),
    [allBrands, allMonitoring, allComplaints]
  );

  // Derived real notifications from complaints & monitoring
  const notifications = useMemo<NotificationItem[]>(() => {
    const items: NotificationItem[] = [];
    const unresolvedCritical = complaints.filter(
      (c) => (c.priority === 'Critical' || c.priority === 'High') && c.status !== 'Resolved' && c.status !== 'Closed'
    );
    for (const c of unresolvedCritical.slice(0, 5)) {
      const brandName = brands.find((b) => b.id === c.brandId)?.name || 'Brand';
      items.push({
        id: `notif-${c.id}`,
        title: `${c.priority} Priority · ${brandName}`,
        message: `${c.keyword}: "${c.details.slice(0, 68)}${c.details.length > 68 ? '...' : ''}"`,
        timestamp: c.reportedAt,
        read: readNotificationIds.includes(`notif-${c.id}`),
        targetPage: 'complaints',
        brandId: c.brandId,
      });
    }
    return items;
  }, [complaints, brands, readNotificationIds]);

  const markNotificationRead = useCallback((id: string) => {
    setReadNotificationIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setReadNotificationIds(notifications.map((n) => n.id));
  }, [notifications]);

  // Auth methods
  const login = useCallback(
    async (username: string, password: string, remember: boolean) => {
      const cleanUser = username.trim().toLowerCase();
      if (!cleanUser || !password) {
        return {
          ok: false,
          error:
            language === 'id'
              ? 'Username dan password wajib diisi.'
              : 'Username and password are required.',
        };
      }
      const user = users.find((u) => u.username.toLowerCase() === cleanUser);
      if (!user) {
        return {
          ok: false,
          error:
            language === 'id'
              ? 'Akun tidak ditemukan. Periksa username Anda atau daftar akun baru.'
              : 'Account not found. Check your username or sign up.',
        };
      }
      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) {
        return {
          ok: false,
          error:
            language === 'id'
              ? 'Password salah. Silakan coba lagi.'
              : 'Incorrect password. Please try again.',
        };
      }

      setCurrentUserId(user.id);
      setRememberMe(remember);
      localStorage.setItem(STORAGE_KEYS.REMEMBER_ME, String(remember));
      if (remember) {
        localStorage.setItem(STORAGE_KEYS.REMEMBERED_USERNAME, user.username);
        localStorage.setItem(STORAGE_KEYS.SESSION_USER_ID, user.id);
        setRememberedUsername(user.username);
      } else {
        localStorage.removeItem(STORAGE_KEYS.REMEMBERED_USERNAME);
        localStorage.removeItem(STORAGE_KEYS.SESSION_USER_ID);
        sessionStorage.setItem(STORAGE_KEYS.SESSION_USER_ID, user.id);
      }
      setActivePage('home');
      pushToast(
        'success',
        language === 'id'
          ? `Login berhasil! Selamat datang, ${user.fullName}.`
          : `Login successful! Welcome back, ${user.fullName}.`
      );
      return { ok: true };
    },
    [users, language, pushToast]
  );

  const loginDemo = useCallback(async () => {
    let demoUser = users.find((u) => u.id === DEMO_USER_ID);
    if (!demoUser) {
      demoUser = await createDemoUser();
      setUsers((prev) => [demoUser!, ...prev]);
    }
    setCurrentUserId(demoUser.id);
    setRememberMe(true);
    setRememberedUsername(demoUser.username);
    localStorage.setItem(STORAGE_KEYS.REMEMBER_ME, 'true');
    localStorage.setItem(STORAGE_KEYS.REMEMBERED_USERNAME, demoUser.username);
    localStorage.setItem(STORAGE_KEYS.SESSION_USER_ID, demoUser.id);
    setActivePage('home');
    pushToast(
      'success',
      language === 'id'
        ? `Masuk ke akun demo (${demoUser.fullName}).`
        : `Signed in to demo account (${demoUser.fullName}).`
    );
  }, [users, language, pushToast]);

  const register = useCallback(
    async (data: { username: string; fullName: string; email: string; password: string }) => {
      const cleanUsername = data.username.trim();
      const cleanFullName = data.fullName.trim();
      const cleanEmail = data.email.trim();
      if (!cleanUsername || !cleanFullName || !cleanEmail || data.password.length < 6) {
        return {
          ok: false,
          error:
            language === 'id'
              ? 'Lengkapi semua data dan gunakan password minimal 6 karakter.'
              : 'Complete all fields and use a password of at least 6 characters.',
        };
      }
      if (users.some((u) => u.username.toLowerCase() === cleanUsername.toLowerCase())) {
        return {
          ok: false,
          error:
            language === 'id'
              ? 'Username sudah terdaftar. Gunakan username lain.'
              : 'Username already exists. Please choose another.',
        };
      }

      const passwordHash = await hashPassword(data.password);
      const newUser: UserAccount = {
        id: `user-${Date.now()}`,
        username: cleanUsername,
        fullName: cleanFullName,
        email: cleanEmail,
        passwordHash,
        avatarId: 'avatar-2',
        role: 'Brand Manager',
        isDemo: false,
        createdAt: new Date().toISOString(),
      };

      setUsers((prev) => [...prev, newUser]);
      setCurrentUserId(newUser.id);
      localStorage.setItem(STORAGE_KEYS.SESSION_USER_ID, newUser.id);
      localStorage.setItem(STORAGE_KEYS.REMEMBERED_USERNAME, newUser.username);
      setRememberedUsername(newUser.username);
      setActivePage('home');
      pushToast(
        'success',
        language === 'id'
          ? 'Akun demonstrasi berhasil dibuat!'
          : 'Demonstration account created successfully!'
      );
      return { ok: true };
    },
    [users, language, pushToast]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    setSelectedComplaintId(null);
    localStorage.removeItem(STORAGE_KEYS.SESSION_USER_ID);
    sessionStorage.removeItem(STORAGE_KEYS.SESSION_USER_ID);
    setActivePage('home');
    pushToast('info', language === 'id' ? 'Anda telah keluar dari QARE.' : 'You have logged out of QARE.');
  }, [language, pushToast]);

  const updateProfile = useCallback(
    (updates: { fullName: string; email: string; avatarId: string; role: string }) => {
      if (!currentUser) return;
      setUsers((prev) =>
        prev.map((u) => (u.id === currentUser.id ? { ...u, ...updates } : u))
      );
      pushToast(
        'success',
        language === 'id' ? 'Profil berhasil diperbarui.' : 'Profile updated successfully.'
      );
    },
    [currentUser, language, pushToast]
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (!currentUser) {
        return { ok: false, error: 'Not authenticated' };
      }
      const valid = await verifyPassword(currentPassword, currentUser.passwordHash);
      if (!valid) {
        return {
          ok: false,
          error:
            language === 'id'
              ? 'Password saat ini tidak sesuai.'
              : 'Current password is incorrect.',
        };
      }
      if (newPassword.length < 6) {
        return {
          ok: false,
          error:
            language === 'id'
              ? 'Password baru minimal 6 karakter.'
              : 'New password must be at least 6 characters.',
        };
      }
      const nextHash = await hashPassword(newPassword);
      setUsers((prev) =>
        prev.map((u) => (u.id === currentUser.id ? { ...u, passwordHash: nextHash } : u))
      );
      pushToast(
        'success',
        language === 'id' ? 'Password berhasil diubah.' : 'Password changed successfully.'
      );
      return { ok: true };
    },
    [currentUser, language, pushToast]
  );

  // Brand CRUD
  const addBrand = useCallback(
    (brandData: Omit<Brand, 'id' | 'ownerId' | 'createdAt'>): Brand => {
      const newBrand: Brand = {
        ...brandData,
        id: `brand-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        ownerId: currentUser?.id || DEMO_USER_ID,
        isDemo: false,
        createdAt: new Date().toISOString(),
      };
      setAllBrands((prev) => [...prev, newBrand]);
      setActiveBrandId(newBrand.id);
      pushToast(
        'success',
        language === 'id'
          ? `Brand "${newBrand.name}" berhasil ditambahkan.`
          : `Brand "${newBrand.name}" added.`
      );
      return newBrand;
    },
    [currentUser, setActiveBrandId, language, pushToast]
  );

  const updateBrand = useCallback(
    (id: string, updates: Partial<Omit<Brand, 'id' | 'ownerId'>>) => {
      setAllBrands((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
      pushToast(
        'success',
        language === 'id' ? 'Profil brand diperbarui.' : 'Brand profile updated.'
      );
    },
    [language, pushToast]
  );

  const deleteBrand = useCallback(
    (id: string) => {
      setAllBrands((prev) => prev.filter((b) => b.id !== id));
      setAllMonitoring((prev) => prev.filter((m) => m.brandId !== id));
      setAllComplaints((prev) => prev.filter((c) => c.brandId !== id));
      if (activeBrandId === id) {
        setActiveBrandIdState(null);
      }
      pushToast(
        'info',
        language === 'id'
          ? 'Brand dan seluruh catatannya telah dihapus.'
          : 'Brand and all its records have been deleted.'
      );
    },
    [activeBrandId, language, pushToast]
  );

  // Monitoring CRUD
  const addMonitoringRecord = useCallback(
    (record: Omit<MonitoringRecord, 'id' | 'createdAt'>) => {
      const newRecord: MonitoringRecord = {
        ...record,
        id: `mon-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        isDemo: false,
        createdAt: new Date().toISOString(),
      };
      setAllMonitoring((prev) => [newRecord, ...prev]);
      pushToast(
        'success',
        language === 'id'
          ? 'Catatan monitoring ditambahkan & statistik diperbarui.'
          : 'Monitoring record added & metrics updated.'
      );
    },
    [language, pushToast]
  );

  const updateMonitoringRecord = useCallback(
    (id: string, updates: Partial<MonitoringRecord>) => {
      setAllMonitoring((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
      pushToast(
        'success',
        language === 'id' ? 'Catatan monitoring diperbarui.' : 'Monitoring record updated.'
      );
    },
    [language, pushToast]
  );

  const deleteMonitoringRecord = useCallback(
    (id: string) => {
      setAllMonitoring((prev) => prev.filter((m) => m.id !== id));
      pushToast(
        'info',
        language === 'id' ? 'Catatan monitoring dihapus.' : 'Monitoring record deleted.'
      );
    },
    [language, pushToast]
  );

  // Complaints CRUD
  const addComplaint = useCallback(
    (
      complaintData: Omit<Complaint, 'id' | 'timeline' | 'reportedAt'> & { reportedAt?: string }
    ): Complaint => {
      const timestamp = complaintData.reportedAt || new Date().toISOString();
      const newComplaint: Complaint = {
        ...complaintData,
        id: `cmp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        reportedAt: timestamp,
        isDemo: false,
        timeline: [
          {
            id: `tl-${Date.now()}`,
            status: complaintData.status,
            timestamp,
            note:
              language === 'id'
                ? 'Keluhan dicatat ke dalam sistem QARE'
                : 'Complaint logged into QARE',
            updatedBy: currentUser?.fullName || 'User',
          },
        ],
      };
      setAllComplaints((prev) => [newComplaint, ...prev]);
      pushToast(
        'success',
        language === 'id' ? 'Laporan keluhan berhasil ditambahkan.' : 'Complaint report added.'
      );
      return newComplaint;
    },
    [currentUser, language, pushToast]
  );

  const updateComplaint = useCallback(
    (id: string, updates: Partial<Complaint>) => {
      setAllComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
      pushToast(
        'success',
        language === 'id' ? 'Detail keluhan diperbarui.' : 'Complaint details updated.'
      );
    },
    [language, pushToast]
  );

  const updateComplaintStatus = useCallback(
    (id: string, newStatus: ComplaintStatus, note: string, assignedTo?: string) => {
      const now = new Date().toISOString();
      setAllComplaints((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          const entry = {
            id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            status: newStatus,
            timestamp: now,
            note:
              note.trim() ||
              (language === 'id'
                ? `Status diperbarui menjadi ${newStatus}`
                : `Status updated to ${newStatus}`),
            updatedBy: currentUser?.fullName || 'Team Member',
          };
          return {
            ...c,
            status: newStatus,
            assignedTo: assignedTo !== undefined ? assignedTo : c.assignedTo,
            followUpNotes: note.trim() ? note.trim() : c.followUpNotes,
            timeline: [...c.timeline, entry],
          };
        })
      );
      pushToast(
        'success',
        language === 'id'
          ? `Status diperbarui ke "${newStatus}" & tercatat di timeline.`
          : `Status updated to "${newStatus}" & recorded in timeline.`
      );
    },
    [currentUser, language, pushToast]
  );

  const deleteComplaint = useCallback(
    (id: string) => {
      setAllComplaints((prev) => prev.filter((c) => c.id !== id));
      if (selectedComplaintId === id) {
        setSelectedComplaintId(null);
      }
      pushToast(
        'info',
        language === 'id' ? 'Data keluhan dihapus.' : 'Complaint deleted.'
      );
    },
    [selectedComplaintId, language, pushToast]
  );

  // Demo data management
  const removeDemoData = useCallback(() => {
    setAllBrands((prev) => prev.filter((b) => !b.isDemo));
    setAllMonitoring((prev) => prev.filter((m) => !m.isDemo));
    setAllComplaints((prev) => prev.filter((c) => !c.isDemo));
    setActiveBrandIdState(null);
    pushToast(
      'info',
      language === 'id'
        ? 'Seluruh data demonstrasi (DEMO) telah dihapus.'
        : 'All demonstration (DEMO) records have been removed.'
    );
  }, [language, pushToast]);

  const restoreDemoData = useCallback(() => {
    const ownerId = currentUser?.id || DEMO_USER_ID;
    const clonedBrands = DEMO_BRANDS.map((b) => ({ ...b, ownerId }));
    setAllBrands((prev) => {
      const nonDemo = prev.filter((b) => !b.isDemo);
      return [...clonedBrands, ...nonDemo];
    });
    setAllMonitoring((prev) => {
      const nonDemo = prev.filter((m) => !m.isDemo);
      return [...DEMO_MONITORING_RECORDS, ...nonDemo];
    });
    setAllComplaints((prev) => {
      const nonDemo = prev.filter((c) => !c.isDemo);
      return [...DEMO_COMPLAINTS, ...nonDemo];
    });
    setActiveBrandId(clonedBrands[0].id);
    pushToast(
      'success',
      language === 'id'
        ? 'Data demonstrasi berhasil dimuat ulang.'
        : 'Demonstration data restored.'
    );
  }, [currentUser, setActiveBrandId, language, pushToast]);

  const value: QareContextValue = {
    ready,
    currentUser,
    rememberMe,
    rememberedUsername,
    activePage,
    setActivePage,
    selectedComplaintId,
    setSelectedComplaintId,
    theme,
    toggleTheme,
    language,
    setLanguage,
    brands,
    activeBrand,
    setActiveBrandId,
    monitoringRecords,
    activeBrandMonitoring,
    complaints,
    activeBrandComplaints,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    toasts,
    pushToast,
    dismissToast,
    hasDemoData,
    login,
    loginDemo,
    register,
    logout,
    updateProfile,
    changePassword,
    addBrand,
    updateBrand,
    deleteBrand,
    addMonitoringRecord,
    updateMonitoringRecord,
    deleteMonitoringRecord,
    addComplaint,
    updateComplaint,
    updateComplaintStatus,
    deleteComplaint,
    removeDemoData,
    restoreDemoData,
  };

  return <QareContext.Provider value={value}>{children}</QareContext.Provider>;
};

export function useQare() {
  const ctx = useContext(QareContext);
  if (!ctx) {
    throw new Error('useQare must be used within QareProvider');
  }
  return ctx;
}
