'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import { supabase } from '@/lib/supabase';

interface SessionItem {
  id: string;
  name: string;
  capacity: number;
  startTime?: string;
  endTime?: string;
}

interface CustomField {
  label: string;
  type: 'text' | 'select' | 'radio' | 'checkbox';
  options?: string;
  required: boolean;
}

interface PreEventMail {
  enabled: boolean;
  subject?: string;
  body?: string;
  images?: string[];
  mode?: 'schedule' | 'manual';
  sendTime?: string;
  sentAt?: string;
}

interface EventItem {
  id: string;
  title: string;
  category: string;
  reg_start?: string;
  reg_end?: string;
  poster?: string;
  gallery?: string[];
  location?: string;
  tags?: string;
  summary?: string;
  intro?: string;
  notice?: string;
  need_reg: boolean;
  sessions: SessionItem[];
  custom_fields: CustomField[];
  pre_event_mail: PreEventMail;
}

interface RegistrationItem {
  reg_id: string;
  user_id: string;
  event_id: string;
  event_title: string;
  session_id: string;
  session_name: string;
  session_time_text?: string;
  name: string;
  email: string;
  phone: string;
  extra_data: Record<string, string>;
  created_at?: string;
}

export default function HomePage() {
  // 使用者與權限狀態
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  // 活動與報名資料狀態
  const [events, setEvents] = useState<EventItem[]>([]);
  const [sessionCounts, setSessionCounts] = useState<Record<string, number>>({});
  const [currentCategory, setCurrentCategory] = useState('全部');
  const [publicViewMode, setPublicViewMode] = useState<'cards' | 'rundown'>('cards');
  const [loadingEvents, setLoadingEvents] = useState(true);

  // 視圖切換（前台 vs 幹部控制台）
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [adminRegistrations, setAdminRegistrations] = useState<RegistrationItem[]>([]);

  // 活動詳情與報名彈窗狀態
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [customAnswers, setCustomAnswers] = useState<Record<string, any>>({});
  const [regError, setRegError] = useState('');
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [regReceipt, setRegReceipt] = useState<any>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<{ names: string } | null>(null);

  // 個人報名查詢彈窗狀態
  const [showMyRegModal, setShowMyRegModal] = useState(false);
  const [myRegistrations, setMyRegistrations] = useState<RegistrationItem[]>([]);
  const [loadingMyRegs, setLoadingMyRegs] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  // 幹部後台活動編輯器狀態
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [showEditorModal, setShowEditorModal] = useState(false);
  const [editorError, setEditorError] = useState('');
  const [savingEvent, setSavingEvent] = useState(false);

  // Toast 提示訊息
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  // 初始化：載入公開活動 + 監聽 Google 登入狀態（支援主動交換 PKCE code）
const authInitRan = useRef(false);

useEffect(() => {
  if (authInitRan.current) return;
  authInitRan.current = true;

  fetchPublicData();

  const initAuth = async () => {
    // 讀取網址列回傳的 #access_token
    if (window.location.hash && window.location.hash.includes('access_token=')) {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const access_token = hashParams.get('access_token');
      const refresh_token = hashParams.get('refresh_token');

      if (access_token && refresh_token) {
        window.history.replaceState({}, document.title, window.location.pathname);
        const { data, error } = await supabase.auth.setSession({
          access_token,
          refresh_token,
        });
        if (error) {
          showToast(`登入設定失敗：${error.message}`);
          setAuthLoading(false);
          return;
        }
        if (data?.session?.user) {
          await handleUserSession(data.session.user);
          return;
        }
      }
    }

    const { data: { session } } = await supabase.auth.getSession();
    await handleUserSession(session?.user ?? null);
  };

  initAuth();

  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    handleUserSession(session?.user ?? null);
  });

  return () => subscription.unsubscribe();
}, []);

  const handleUserSession = async (currentUser: any) => {
    setUser(currentUser);
    if (currentUser?.email) {
      // 呼叫後端安全函式直接檢查是否為幹部
      const { data, error } = await supabase.rpc('check_is_admin');
      if (error) {
        showToast(`權限檢查異常：${error.message}`);
      }
      const adminStatus = data === true;
      setIsAdmin(adminStatus);
      if (!adminStatus) setShowAdminPanel(false);
    } else {
      setIsAdmin(false);
      setShowAdminPanel(false);
    }
    setAuthLoading(false);
  };

  const fetchPublicData = async () => {
    setLoadingEvents(true);
    const [evRes, countRes] = await Promise.all([
      supabase.from('events').select('*').order('created_at', { ascending: false }),
      supabase.rpc('get_session_counts'),
    ]);
    if (evRes.data) setEvents(evRes.data as EventItem[]);
    if (countRes.data) setSessionCounts(countRes.data as Record<string, number>);
    setLoadingEvents(false);
  };

  // Google 一鍵登入與登出
  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut({ scope: 'local' });
    // 清除瀏覽器殘留的登入快取
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('sb-')) localStorage.removeItem(key);
    });
    setUser(null);
    setIsAdmin(false);
    setShowAdminPanel(false);
    showToast('已登出 Google 帳號');
  };

  // 輔助工具：格式化時段與狀態
  const formatSessionTimeRange = (startStr?: string, endStr?: string) => {
    if (!startStr) return '';
    const days = ['日', '一', '二', '三', '四', '五', '六'];
    const pad = (n: number) => String(n).padStart(2, '0');
    const s = new Date(startStr);
    if (isNaN(s.getTime())) return '';
    const sDate = `${pad(s.getMonth() + 1)}/${pad(s.getDate())} (${days[s.getDay()]})`;
    const sTime = `${pad(s.getHours())}:${pad(s.getMinutes())}`;
    if (!endStr) return `${sDate} ${sTime}`;
    const e = new Date(endStr);
    if (isNaN(e.getTime())) return `${sDate} ${sTime}`;
    const eDate = `${pad(e.getMonth() + 1)}/${pad(e.getDate())} (${days[e.getDay()]})`;
    const eTime = `${pad(e.getHours())}:${pad(e.getMinutes())}`;
    if (s.getFullYear() === e.getFullYear() && s.getMonth() === e.getMonth() && s.getDate() === e.getDate()) {
      return `${sDate} ${sTime} – ${eTime}`;
    }
    return `${sDate} ${sTime} – ${eDate} ${eTime}`;
  };

  const getRegStatus = (ev: EventItem) => {
    if (!ev.need_reg) return { code: 'info', text: '免報名・自由入場' };
    const now = new Date();
    if (ev.reg_start && now < new Date(ev.reg_start)) return { code: 'upcoming', text: '尚未開放報名' };
    if (ev.reg_end && now > new Date(ev.reg_end)) return { code: 'closed', text: '報名已截止' };
    const sessions = ev.sessions || [];
    const totalCap = sessions.reduce((sum, s) => sum + Number(s.capacity), 0);
    const totalReg = sessions.reduce((sum, s) => sum + (sessionCounts[s.id] || 0), 0);
    if (totalCap > 0 && totalReg >= totalCap) return { code: 'closed', text: '名額已額滿' };
    return { code: 'open', text: '開放報名中' };
  };

  // 開啟活動詳情
  const openEventDetail = (ev: EventItem) => {
    setSelectedEvent(ev);
    setSelectedSessionId('');
    setRegPhone('');
    setRegName(user?.user_metadata?.full_name || '');
    setRegEmail(user?.email || '');
    setCustomAnswers({});
    setRegError('');
    setRegReceipt(null);
    setDuplicateWarning(null);
  };

  // 送出報名（寫入 Supabase + 背景通知 GAS 寄信）
  const handleSubmitRegistration = async (e?: React.FormEvent, forceDuplicate = false) => {
    if (e) e.preventDefault();
    if (!selectedEvent || !user) return;
    if (!selectedSessionId) {
      setRegError('請先點選一個欲參加的場次。');
      return;
    }
    if (!regName.trim() || !regEmail.trim() || !regPhone.trim()) {
      setRegError('請完整填寫參加者姓名、電子郵件與行動電話。');
      return;
    }

    const ses = selectedEvent.sessions.find((s) => s.id === selectedSessionId);
    if (!ses) return;

    // 整理自訂欄位答案
    const formattedExtra: Record<string, string> = {};
    for (const cf of selectedEvent.custom_fields || []) {
      const val = customAnswers[cf.label];
      if (Array.isArray(val)) {
        if (cf.required && val.length === 0) {
          setRegError(`請至少勾選一項「${cf.label}」。`);
          return;
        }
        formattedExtra[cf.label] = val.join('、');
      } else {
        formattedExtra[cf.label] = val || '';
      }
    }

    // 自動備份原本登入的 Google 信箱，以防聯絡信箱填錯
    if (user.email) {
      formattedExtra['原始登入信箱'] = user.email;
    }

    setRegSubmitting(true);
    setRegError('');

    const regId = `REG_${Date.now()}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const sessionTimeText = formatSessionTimeRange(ses.startTime, ses.endTime);

    const { data, error } = await supabase.rpc('register_event_atomic', {
      p_reg_id: regId,
      p_event_id: selectedEvent.id,
      p_event_title: selectedEvent.title,
      p_session_id: ses.id,
      p_session_name: ses.name,
      p_session_time_text: sessionTimeText,
      p_name: regName.trim(),
      p_email: regEmail.trim(),
      p_phone: regPhone.trim(),
      p_extra_data: formattedExtra,
      p_force_duplicate: forceDuplicate,
      p_force_overlap: false,
    });

    setRegSubmitting(false);

    if (error) {
      setRegError('系統連線異常，請稍後再試。');
      return;
    }

    if (data.status === 'duplicate') {
      setDuplicateWarning({ names: data.existingNames });
      return;
    }

    if (data.status !== 'ok') {
      setRegError(data.message || '報名失敗，請重新整理後再試。');
      fetchPublicData();
      return;
    }

    // 報名成功！更新本地計數並背景呼叫 GAS 寄發報名成功確認信
    setDuplicateWarning(null);
    setSessionCounts((prev) => ({ ...prev, [ses.id]: (prev[ses.id] || 0) + 1 }));
    setRegReceipt({
      regId,
      eventTitle: selectedEvent.title,
      sessionName: ses.name,
      sessionTimeText,
      name: regName.trim(),
      phone: regPhone.trim(),
    });

    fetch('/api/send-mail', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mailType: 'register',
        location: selectedEvent.location || '',
        reg: {
          regId,
          eventId: selectedEvent.id,
          eventTitle: selectedEvent.title,
          sessionId: ses.id,
          sessionName: ses.name,
          sessionTimeText,
          name: regName.trim(),
          email: regEmail.trim(),
          phone: regPhone.trim(),
          extraData: formattedExtra,
        },
      }),
    }).catch(() => {});
  };

  // 開啟「我的報名紀錄」（直接用登入的 Google 帳號查詢，免手動輸入！）
  const openMyRegistrations = async () => {
    if (!user) return;
    setShowMyRegModal(true);
    setLoadingMyRegs(true);
    setConfirmCancelId(null);
    const { data } = await supabase
      .from('registrations')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setMyRegistrations((data as RegistrationItem[]) || []);
    setLoadingMyRegs(false);
  };

  // 取消個人報名 + 通知 GAS 寄發取消通知信
  const handleCancelRegistration = async (reg: RegistrationItem) => {
    if (confirmCancelId !== reg.reg_id) {
      setConfirmCancelId(reg.reg_id);
      return;
    }

    const { error } = await supabase.from('registrations').delete().eq('reg_id', reg.reg_id);
    if (error) {
      showToast('取消失敗，請稍後再試');
      return;
    }

    showToast('已成功取消報名，名額已釋出');
    setConfirmCancelId(null);
    setMyRegistrations((prev) => prev.filter((item) => item.reg_id !== reg.reg_id));
    setSessionCounts((prev) => ({
      ...prev,
      [reg.session_id]: Math.max(0, (prev[reg.session_id] || 1) - 1),
    }));

    const ev = events.find((e) => e.id === reg.event_id);
    fetch('/api/send-mail', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mailType: 'cancel',
        location: ev?.location || '',
        reg: {
          regId: reg.reg_id,
          eventTitle: reg.event_title,
          sessionName: reg.session_name,
          sessionTimeText: reg.session_time_text || '',
          name: reg.name,
          email: reg.email,
        },
      }),
    }).catch(() => {});
  };

  // 幹部控制台：載入所有報名名單
  const enterAdminPanel = async () => {
    setShowAdminPanel(true);
    const { data } = await supabase
      .from('registrations')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setAdminRegistrations(data as RegistrationItem[]);
  };

  // 點擊行前信變數標籤，自動插入內文末尾
  const insertMailVariable = (variable: string) => {
    if (!editingEvent) return;
    const currentBody = editingEvent.pre_event_mail?.body || '';
    setEditingEvent({
      ...editingEvent,
      pre_event_mail: {
        ...editingEvent.pre_event_mail,
        body: currentBody + variable,
      },
    });
  };

  // 幹部控制台：開啟新增 / 編輯活動表單
  // 幹部控制台：開啟新增 / 編輯活動表單
  const openEditor = (ev?: EventItem) => {
    setEditorError('');
    if (ev) {
      const copy = JSON.parse(JSON.stringify(ev));
      const toLocalInput = (iso?: string) => {
        if (!iso) return '';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return '';
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
      };
      copy.reg_start = toLocalInput(copy.reg_start);
      copy.reg_end = toLocalInput(copy.reg_end);
      setEditingEvent(copy);
    } else {
      setEditingEvent({
        id: `ev_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        title: '',
        category: '導覽體驗',
        reg_start: '',
        reg_end: '',
        poster: '',
        gallery: [],
        location: '',
        tags: '',
        summary: '',
        intro: '',
        notice: '',
        need_reg: true,
        sessions: [{ id: `s_${Date.now()}`, name: '第一場次', capacity: 50, startTime: '', endTime: '' }],
        custom_fields: [],
        pre_event_mail: { enabled: false, mode: 'manual', subject: '', body: '', images: [] },
      });
    }
    setShowEditorModal(true);
  };

  // 幹部控制台：儲存活動至 Supabase
  // 幹部控制台：儲存活動至 Supabase
  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;
    if (!editingEvent.title.trim()) {
      setEditorError('請填寫活動名稱');
      return;
    }
    if (editingEvent.need_reg && editingEvent.sessions.length === 0) {
      setEditorError('開放報名的活動至少需要一個場次');
      return;
    }

    setSavingEvent(true);
    // 將空字串的時間轉為 null，避免 PostgreSQL timestamptz 欄位報錯
    const payload = {
      ...editingEvent,
      reg_start: editingEvent.reg_start ? new Date(editingEvent.reg_start).toISOString() : null,
      reg_end: editingEvent.reg_end ? new Date(editingEvent.reg_end).toISOString() : null,
    };

    const { error } = await supabase.from('events').upsert(payload);
    setSavingEvent(false);

    if (error) {
      setEditorError(`儲存失敗：${error.message} (${error.details || ''})`);
      return;
    }

    showToast('活動設定已儲存至雲端');
    setShowEditorModal(false);
    fetchPublicData();
  };

  // 幹部控制台：刪除活動
  const handleDeleteEvent = async (eventId: string) => {
    if (!window.confirm('確定要刪除此活動嗎？相關報名紀錄也會一併移除且無法復原。')) return;
    const { error } = await supabase.from('events').delete().eq('id', eventId);
    if (!error) {
      showToast('活動已刪除');
      fetchPublicData();
    }
  };

  // 幹部控制台：手動觸發寄發行前通知信（透過 GAS 排程）
  const handleSendPreEventMail = async (ev: EventItem) => {
    const targetRegs = adminRegistrations.filter((r) => r.event_id === ev.id);
    if (targetRegs.length === 0) {
      showToast('目前尚無報名者，無需寄信');
      return;
    }
    if (!window.confirm(`確定要立即為「${ev.title}」的 ${targetRegs.length} 位報名者排入寄發行前通知信嗎？`)) return;

    const res = await fetch('/api/send-mail', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mailType: 'pre_event',
        location: ev.location || '',
        preMailConfig: ev.pre_event_mail,
        registrations: targetRegs.map((r) => ({
          regId: r.reg_id,
          eventTitle: r.event_title,
          sessionName: r.session_name,
          sessionTimeText: r.session_time_text || '',
          name: r.name,
          email: r.email,
        })),
      }),
    });
    const result = await res.json();
    if (result.status === 'ok') {
      const sentAt = new Date().toLocaleString('zh-TW');
      const updatedEv = {
        ...ev,
        pre_event_mail: { ...ev.pre_event_mail, sentAt },
      };
      await supabase.from('events').upsert(updatedEv);
      fetchPublicData();
      showToast(`已成功將 ${targetRegs.length} 封行前通知信排入寄信佇列！`);
    } else {
      showToast('寄信排程呼叫失敗，請檢查 GAS 設定');
    }
  };

  // 匯出 Excel
  const exportExcel = (eventId?: string) => {
    const list = eventId
      ? adminRegistrations.filter((r) => r.event_id === eventId)
      : adminRegistrations;
    if (list.length === 0) {
      showToast('尚無報名資料可匯出');
      return;
    }
    const rows = list.map((r) => ({
      報名編號: r.reg_id,
      活動名稱: r.event_title,
      報名場次: r.session_name,
      參加者姓名: r.name,
      聯絡信箱: r.email,
      行動電話: r.phone,
      ...(r.extra_data || {}),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '報名名單');
    const fileName = eventId
      ? `${events.find((e) => e.id === eventId)?.title || '活動'}_報名名單.xlsx`
      : '成大單車節_全活動報名總表.xlsx';
    XLSX.writeFile(wb, fileName);
  };

  const filteredEvents = currentCategory === '全部'
    ? events
    : events.filter((e) => e.category === currentCategory);

  return (
    <div>
      {/* 頁首區 */}
      <header className="site-header">
        <div className="header-container">
          <div className="brand-title">
            <div className="brand-eyebrow">
              <span>NCKU 20TH BIKE FEST</span>
              <span className="dot" />
              <span>第二十屆成大單車節官方報名平台</span>
            </div>
            <h1>第二十屆成大單車節｜活動總覽與線上報名</h1>
            <p className="brand-desc">探索科系博覽、實作工作坊與主題講座，登入 Google 帳號即可預約參與。</p>
          </div>

          <div className="header-right-group">
            <div className="auth-bar">
              {/* 返回第20屆成大單車節 Google Sites 官網按鈕 */}
              <a
                href="https://sites.google.com/gs.ncku.edu.tw/ncku20thbikefest/%E6%B4%BB%E5%8B%95%E7%B0%A1%E4%BB%8B"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
                style={{ textDecoration: 'none' }}
              >
                ← 返回單車節官網
              </a>

              {!authLoading && (
                <>
                  {user ? (
                    <>
                      <div className="user-pill">
                        <span>{user.user_metadata?.full_name || user.email}</span>
                        {isAdmin && <span className="admin-tag">幹部權限</span>}
                      </div>
                      <button className="btn btn-outline btn-sm" onClick={openMyRegistrations}>
                        查詢 / 取消我的報名
                      </button>
                      {isAdmin && (
                        <button
                          className="btn btn-accent btn-sm"
                          onClick={() => (showAdminPanel ? setShowAdminPanel(false) : enterAdminPanel())}
                        >
                          {showAdminPanel ? '← 返回前台活動總覽' : '⚙ 幹部控制台'}
                        </button>
                      )}
                      <button className="btn btn-sm" style={{ background: '#E2DDD5' }} onClick={handleLogout}>
                        登出
                      </button>
                    </>
                  ) : (
                    <button className="btn btn-google" onClick={handleGoogleLogin}>
                      使用 Google 帳號登入（報名 / 查詢）
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* 幹部管理後台面板 */}
      {showAdminPanel && isAdmin ? (
        <section className="container">
          <div className="admin-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, borderBottom: '1px solid var(--border-light)', paddingBottom: 18 }}>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--terracotta-accent)', fontWeight: 700 }}>ADMINISTRATION CONSOLE</div>
                <h2 style={{ fontFamily: 'var(--font-serif)', color: 'var(--navy-primary)' }}>主辦單位活動與報名管理後台</h2>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={() => openEditor()}>＋ 新增活動</button>
                <button className="btn btn-success" onClick={() => exportExcel()}>匯出全部報名名單 (Excel)</button>
                <button className="btn btn-outline" onClick={() => setShowAdminPanel(false)}>← 返回前台頁面</button>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>活動名稱</th>
                    <th>類型</th>
                    <th>場次與報名狀況</th>
                    <th>行前通知信</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((ev) => {
                    const evRegs = adminRegistrations.filter((r) => r.event_id === ev.id);
                    return (
                      <tr key={ev.id}>
                        <td><strong>{ev.title}</strong></td>
                        <td>{ev.category}</td>
                        <td>
                          {ev.need_reg ? (
                            ev.sessions.map((s) => {
                              const cnt = evRegs.filter((r) => r.session_id === s.id).length;
                              return (
                                <div key={s.id} style={{ fontSize: '0.85rem' }}>
                                  • {s.name}：<strong>{cnt} / {s.capacity}</strong> 人
                                </div>
                              );
                            })
                          ) : (
                            <span style={{ color: '#666' }}>免報名活動</span>
                          )}
                        </td>
                        <td>
                          {ev.need_reg && ev.pre_event_mail?.enabled ? (
                            ev.pre_event_mail.sentAt ? (
                              <span className="status-badge status-open">已排發 ({ev.pre_event_mail.sentAt})</span>
                            ) : (
                              <span className="status-badge status-upcoming">已啟用・待發信</span>
                            )
                          ) : (
                            <span style={{ color: '#888', fontSize: '0.84rem' }}>未啟用</span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <button className="btn btn-primary btn-sm" onClick={() => openEditor(ev)}>編輯</button>
                            {ev.need_reg && ev.pre_event_mail?.enabled && (
                              <button className="btn btn-warning btn-sm" onClick={() => handleSendPreEventMail(ev)}>
                                寄發行前信 ({evRegs.length})
                              </button>
                            )}
                            {ev.need_reg && (
                              <button className="btn btn-success btn-sm" onClick={() => exportExcel(ev.id)}>
                                匯出 Excel ({evRegs.length})
                              </button>
                            )}
                            <button className="btn btn-accent btn-sm" onClick={() => handleDeleteEvent(ev.id)}>刪除</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* 前台篩選列 */}
          <div className="filter-bar">
            <div className="category-tabs">
              {['全部', '導覽體驗', '分享講座', '展演互動', '靜態展覽'].map((cat) => (
                <button
                  key={cat}
                  className={`tab-btn ${currentCategory === cat ? 'active' : ''}`}
                  onClick={() => setCurrentCategory(cat)}
                >
                  {cat === '全部' ? '全部活動' : cat}
                </button>
              ))}
            </div>
            <div className="filter-right-tools">
              <div className="view-switcher">
                <button
                  className={`view-switch-btn ${publicViewMode === 'cards' ? 'active' : ''}`}
                  onClick={() => setPublicViewMode('cards')}
                >
                  活動卡片
                </button>
                <button
                  className={`view-switch-btn ${publicViewMode === 'rundown' ? 'active' : ''}`}
                  onClick={() => setPublicViewMode('rundown')}
                >
                  兩日流程表 Rundown
                </button>
              </div>
              <div className="event-count-label">
                {loadingEvents ? '載入活動中...' : `共 ${filteredEvents.length} 項活動`}
              </div>
            </div>
          </div>

          {/* 前台活動列表 */}
          <main className="container">
            {publicViewMode === 'cards' ? (
              <div className="event-grid">
                {filteredEvents.length === 0 && !loadingEvents ? (
                  <div className="empty-state-box">
                    <h3 style={{ fontFamily: 'var(--font-serif)', marginBottom: 6 }}>目前尚無開放中的活動</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>主辦單位尚未上架此類別活動，請稍後再回來查看。</p>
                  </div>
                ) : (
                  filteredEvents.map((ev) => {
                    const status = getRegStatus(ev);
                    return (
                      <article className="event-card" key={ev.id}>
                        <div className="card-media-wrapper">
                          {ev.poster ? (
                            <img src={ev.poster} className="card-poster" alt={ev.title} />
                          ) : (
                            <div className="card-poster-placeholder">
                              <div style={{ fontSize: '0.72rem', letterSpacing: '0.14em', opacity: 0.8, marginBottom: 6 }}>NCKU BIKE FEST</div>
                              <div className="placeholder-serif-title">{ev.title.split('｜')[0]}</div>
                            </div>
                          )}
                          <span className="card-category-pill">{ev.category}</span>
                        </div>
                        <div className="card-body">
                          <div className="card-meta-row">{ev.location ? `📍 ${ev.location}` : '國立成功大學校區'}</div>
                          <h3 className="card-title">{ev.title}</h3>
                          <p className="card-summary">{ev.summary || ev.intro}</p>
                          {ev.tags && (
                            <div className="card-tags">
                              {ev.tags.split(' ').filter(Boolean).slice(0, 4).map((t, i) => (
                                <span className="tag" key={i}>{t}</span>
                              ))}
                            </div>
                          )}
                          <div className="card-footer">
                            <span className={`status-badge status-${status.code}`}>{status.text}</span>
                            <button className="btn btn-primary btn-sm" onClick={() => openEventDetail(ev)}>
                              {ev.need_reg ? '查看詳情與報名 →' : '查看活動詳情 →'}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            ) : (
              /* 兩日流程表 Rundown */
              <div className="rundown-wrapper">
                {filteredEvents.map((ev) =>
                  (ev.sessions || []).map((ses) => {
                    const cnt = sessionCounts[ses.id] || 0;
                    const left = Math.max(0, Number(ses.capacity) - cnt);
                    return (
                      <div className="rundown-day-section" key={ses.id}>
                        <div className="rundown-row">
                          <div className="rundown-time-col">
                            {formatSessionTimeRange(ses.startTime, ses.endTime) || '全時段開放'}
                          </div>
                          <div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                              <strong>[{ev.category}]</strong> {ev.location ? `📍 ${ev.location}` : ''}
                            </div>
                            <div className="rundown-ev-title">{ev.title}</div>
                            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>場次：{ses.name}</div>
                          </div>
                          <div className="rundown-action-col">
                            {ev.need_reg ? (
                              <span className={`status-badge ${left === 0 ? 'status-closed' : 'status-open'}`}>
                                {left === 0 ? '本場已額滿' : `剩餘 ${left} / ${ses.capacity} 名`}
                              </span>
                            ) : (
                              <span className="status-badge status-info">免報名・自由入場</span>
                            )}
                            <button className="btn btn-primary btn-sm" onClick={() => openEventDetail(ev)}>
                              查看 / 報名 →
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </main>
        </>
      )}

      {/* 彈窗 1：活動詳情與報名表單 */}
      {selectedEvent && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setSelectedEvent(null)}>
          <div className="modal-box">
            <div className="modal-header">
              <span>{selectedEvent.category}｜活動詳情與報名</span>
              <button className="modal-close" onClick={() => setSelectedEvent(null)}>&times;</button>
            </div>
            <div className="modal-content">
              {regReceipt ? (
                <div style={{ textAlign: 'center', padding: '24px 12px' }}>
                  <div style={{ display: 'inline-block', background: '#E3F1E8', color: '#266338', fontWeight: 700, padding: '6px 16px', borderRadius: 99, marginBottom: 14 }}>
                    ✓ 線上報名完成
                  </div>
                  <h2 style={{ fontFamily: 'var(--font-serif)', color: 'var(--navy-primary)', marginBottom: 8 }}>報名成功，已為您保留名額</h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>系統將於 1 分鐘內寄發確認信至 <strong>{regEmail}</strong>。</p>
                  <div style={{ background: 'var(--bg-canvas)', border: '1px solid var(--border-medium)', borderRadius: 10, padding: 20, textAlign: 'left', maxWidth: 460, margin: '0 auto 24px' }}>
                    <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--navy-primary)', marginBottom: 10 }}>{regReceipt.eventTitle}</h3>
                    <p><strong>報名場次：</strong>{regReceipt.sessionName}</p>
                    {regReceipt.sessionTimeText && <p><strong>場次時間：</strong>{regReceipt.sessionTimeText}</p>}
                    <p><strong>參加者姓名：</strong>{regReceipt.name}</p>
                    <p><strong>聯絡電話：</strong>{regReceipt.phone}</p>
                    <p className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 10 }}>報名編號：{regReceipt.regId}</p>
                  </div>
                  <button className="btn btn-primary" onClick={() => setSelectedEvent(null)}>返回活動總覽</button>
                </div>
              ) : (
                <>
                  <h2 className="modal-serif-title">{selectedEvent.title}</h2>
                  {selectedEvent.poster && (
                    <img src={selectedEvent.poster} alt={selectedEvent.title} style={{ width: '100%', maxHeight: 340, objectFit: 'cover', borderRadius: 8, marginBottom: 20 }} />
                  )}
                  {selectedEvent.location && (
                    <div className="detail-section">
                      <div className="section-heading">活動地點</div>
                      <p>{selectedEvent.location}</p>
                    </div>
                  )}
                  {selectedEvent.intro && (
                    <div className="detail-section">
                      <div className="section-heading">活動詳細說明</div>
                      <p style={{ whiteSpace: 'pre-line' }}>{selectedEvent.intro}</p>
                    </div>
                  )}
                  {selectedEvent.notice && (
                    <div className="detail-section" style={{ background: '#FFF8F6', padding: 16, borderRadius: 8, border: '1px solid #EBC3BD' }}>
                      <div className="section-heading" style={{ color: 'var(--terracotta-accent)', borderLeftColor: 'var(--terracotta-accent)' }}>
                        報名與參與注意事項
                      </div>
                      <p style={{ whiteSpace: 'pre-line' }}>{selectedEvent.notice}</p>
                    </div>
                  )}

                  {selectedEvent.gallery && selectedEvent.gallery.length > 0 && (
                    <div className="detail-section">
                      <div className="section-heading">歷屆活動紀錄</div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12, marginTop: 10 }}>
                        {selectedEvent.gallery.map((imgUrl, idx) => (
                          <img
                            key={idx}
                            src={imgUrl}
                            alt={`${selectedEvent.title} 歷屆紀錄 ${idx + 1}`}
                            style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border-light)' }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 報名區塊（權限把關：需登入 Google 帳號） */}
                  {selectedEvent.need_reg && (
                    <div className="reg-box">
                      <div className="section-heading" style={{ marginBottom: 16 }}>選擇場次與填寫報名資料</div>
                      {!user ? (
                        <div style={{ textAlign: 'center', padding: '24px 16px', background: '#fff', borderRadius: 8, border: '1px dashed var(--border-medium)' }}>
                          <p style={{ fontWeight: 700, color: 'var(--navy-primary)', marginBottom: 12 }}>
                            為確保報名權益與方便後續查詢取消，請先登入 Google 帳號再進行報名
                          </p>
                          <button className="btn btn-google" onClick={handleGoogleLogin}>
                            立即使用 Google 帳號登入
                          </button>
                        </div>
                      ) : getRegStatus(selectedEvent).code !== 'open' ? (
                        <div style={{ padding: 16, background: '#F8E5E3', color: '#9E2E24', borderRadius: 6, fontWeight: 700, textAlign: 'center' }}>
                          目前狀態：{getRegStatus(selectedEvent).text}，無法進行線上報名。
                        </div>
                      ) : (
                        <form onSubmit={(e) => handleSubmitRegistration(e, false)}>
                          <div className="form-group">
                            <label>1. 請選擇欲參加的場次 *</label>
                            {(selectedEvent.sessions || []).map((ses) => {
                              const cnt = sessionCounts[ses.id] || 0;
                              const left = Math.max(0, Number(ses.capacity) - cnt);
                              const isFull = left === 0;
                              return (
                                <div
                                  key={ses.id}
                                  className={`session-item ${isFull ? 'full' : ''} ${selectedSessionId === ses.id ? 'selected' : ''}`}
                                  onClick={() => !isFull && setSelectedSessionId(ses.id)}
                                >
                                  <div>
                                    <div style={{ fontWeight: 700 }}>{ses.name}</div>
                                    <div className="mono" style={{ fontSize: '0.8rem', color: 'var(--navy-primary)' }}>
                                      {formatSessionTimeRange(ses.startTime, ses.endTime)}
                                    </div>
                                  </div>
                                  <div className="mono" style={{ fontSize: '0.84rem', fontWeight: 700, color: isFull ? '#9E2E24' : '#1E5E34' }}>
                                    {isFull ? '已額滿 (0)' : `剩餘名額：${left} / ${ses.capacity}`}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {regError && <div className="inline-alert">{regError}</div>}

                          <div className="form-group">
                          <label>2. 參加者姓名 *</label>
                          <input
                            type="text"
                            className="form-control"
                            required
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                            placeholder="輸入姓名以便現場核對"
                          />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                          <div className="form-group">
                            <label>3. 電子郵件 *</label>
                            <input
                              type="email"
                              className="form-control"
                              required
                              value={regEmail}
                              onChange={(e) => setRegEmail(e.target.value)}
                              placeholder="輸入常用信箱以接收通知"
                            />
                          </div>
                          <div className="form-group">
                            <label>4. 行動電話 *</label>
                            <input
                              type="tel"
                              className="form-control"
                              required
                              value={regPhone}
                              onChange={(e) => setRegPhone(e.target.value)}
                              placeholder="0912345678"
                            />
                          </div>
                        </div>

                          {/* 動態自訂欄位 */}
                          {(selectedEvent.custom_fields || []).map((cf, idx) => (
                            <div className="form-group" key={idx}>
                              <label>{idx + 5}. {cf.label} {cf.required && '*'}</label>
                              {cf.type === 'select' ? (
                                <select
                                  className="form-control"
                                  required={cf.required}
                                  value={customAnswers[cf.label] || ''}
                                  onChange={(e) => setCustomAnswers({ ...customAnswers, [cf.label]: e.target.value })}
                                >
                                  <option value="">請選擇...</option>
                                  {(cf.options || '').split(',').map((o) => o.trim()).filter(Boolean).map((opt) => (
                                    <option key={opt} value={opt}>{opt}</option>
                                  ))}
                                </select>
                              ) : cf.type === 'radio' ? (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                                  {(cf.options || '').split(',').map((o) => o.trim()).filter(Boolean).map((opt) => (
                                    <label key={opt} style={{ fontWeight: 400, display: 'flex', alignItems: 'center', gap: 4 }}>
                                      <input
                                        type="radio"
                                        name={`cf_${idx}`}
                                        required={cf.required}
                                        checked={customAnswers[cf.label] === opt}
                                        onChange={() => setCustomAnswers({ ...customAnswers, [cf.label]: opt })}
                                      />
                                      {opt}
                                    </label>
                                  ))}
                                </div>
                              ) : cf.type === 'checkbox' ? (
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                                  {(cf.options || '').split(',').map((o) => o.trim()).filter(Boolean).map((opt) => {
                                    const arr = customAnswers[cf.label] || [];
                                    return (
                                      <label key={opt} style={{ fontWeight: 400, display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <input
                                          type="checkbox"
                                          checked={arr.includes(opt)}
                                          onChange={(e) => {
                                            const next = e.target.checked ? [...arr, opt] : arr.filter((x: string) => x !== opt);
                                            setCustomAnswers({ ...customAnswers, [cf.label]: next });
                                          }}
                                        />
                                        {opt}
                                      </label>
                                    );
                                  })}
                                </div>
                              ) : (
                                <input
                                  type="text"
                                  className="form-control"
                                  required={cf.required}
                                  value={customAnswers[cf.label] || ''}
                                  onChange={(e) => setCustomAnswers({ ...customAnswers, [cf.label]: e.target.value })}
                                />
                              )}
                            </div>
                          ))}

                          {duplicateWarning ? (
                            <div style={{ background: '#FFF8F6', border: '1px solid var(--terracotta-accent)', padding: 16, borderRadius: 8, marginBottom: 14 }}>
                              <p style={{ fontWeight: 700, color: 'var(--terracotta-accent)', marginBottom: 8 }}>
                                偵測到您的帳號或電話已報名過此場次（原參加者：{duplicateWarning.names}）。
                              </p>
                              <p style={{ fontSize: '0.88rem', marginBottom: 12 }}>若您是家長或同行者需代為登記另一個名額，請點擊下方確認按鈕：</p>
                              <div style={{ display: 'flex', gap: 10 }}>
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => setDuplicateWarning(null)}>取消</button>
                                <button type="button" className="btn btn-accent btn-sm" onClick={() => handleSubmitRegistration(undefined, true)}>
                                  確定仍要登記一個名額
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button type="submit" disabled={regSubmitting} className="btn btn-accent" style={{ width: '100%', justifyContent: 'center', padding: 13 }}>
                              {regSubmitting ? '正在確認場次名額並送出...' : '確認送出報名資料'}
                            </button>
                          )}
                        </form>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 彈窗 2：查詢與取消我的報名（免輸資料，直接讀取該 Google 帳號紀錄） */}
      {showMyRegModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowMyRegModal(false)}>
          <div className="modal-box" style={{ maxWidth: 640 }}>
            <div className="modal-header">
              <span>我的已報名活動（{user?.email}）</span>
              <button className="modal-close" onClick={() => setShowMyRegModal(false)}>&times;</button>
            </div>
            <div className="modal-content">
              {loadingMyRegs ? (
                <p>正在讀取您的報名紀錄...</p>
              ) : myRegistrations.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--bg-canvas)', borderRadius: 8 }}>
                  目前此 Google 帳號尚無任何活動報名紀錄。
                </div>
              ) : (
                myRegistrations.map((r) => (
                  <div className="my-booking-card" key={r.reg_id}>
                    <div>
                      <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--terracotta-accent)', fontWeight: 700 }}>編號：{r.reg_id}</div>
                      <h4 style={{ fontFamily: 'var(--font-serif)', color: 'var(--navy-primary)', fontSize: '1.1rem', margin: '4px 0' }}>{r.event_title}</h4>
                      <p style={{ fontSize: '0.88rem' }}><strong>場次：</strong>{r.session_name} {r.session_time_text && `(${r.session_time_text})`}</p>
                      <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}><strong>參加者：</strong>{r.name}（{r.phone}）</p>
                    </div>
                    <button
                      className="btn btn-accent btn-sm"
                      onClick={() => handleCancelRegistration(r)}
                    >
                      {confirmCancelId === r.reg_id ? '再點一次確認取消' : '取消報名'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 彈窗 3：幹部後台新增/編輯活動表單 */}
      {showEditorModal && editingEvent && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-header">
              <span>{events.some((e) => e.id === editingEvent.id) ? '編輯單車節活動' : '新增單車節活動'}</span>
              <button className="modal-close" onClick={() => setShowEditorModal(false)}>&times;</button>
            </div>
            <div className="modal-content">
              <form onSubmit={handleSaveEvent}>
                {editorError && <div className="inline-alert">{editorError}</div>}

                {/* 第 1 排：活動名稱 & 活動類型 */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div className="form-group">
                    <label>活動名稱 *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={editingEvent.title}
                      onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>活動類型 *</label>
                    <select
                      className="form-control"
                      value={editingEvent.category}
                      onChange={(e) => setEditingEvent({ ...editingEvent, category: e.target.value })}
                    >
                      <option value="導覽體驗">導覽體驗</option>
                      <option value="分享講座">分享講座</option>
                      <option value="展演互動">展演互動</option>
                      <option value="靜態展覽">靜態展覽</option>
                    </select>
                  </div>
                </div>

                {/* 第 2 排：報名開始 & 截止時間 */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div className="form-group">
                    <label>報名開始時間 (留空代表不限)</label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={editingEvent.reg_start || ''}
                      onChange={(e) => setEditingEvent({ ...editingEvent, reg_start: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>報名截止時間 (留空代表不限)</label>
                    <input
                      type="datetime-local"
                      className="form-control"
                      value={editingEvent.reg_end || ''}
                      onChange={(e) => setEditingEvent({ ...editingEvent, reg_end: e.target.value })}
                    />
                  </div>
                </div>

                {/* 第 3 排：活動海報圖片網址 */}
                <div className="form-group">
                  <label>活動海報圖片網址 (僅支援 HTTPS 外部圖片，建議尺寸 1080x540)</label>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://..."
                    value={editingEvent.poster || ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, poster: e.target.value })}
                  />
                </div>

                {/* 第 4 排：歷屆活動紀錄照片網址（逗號分隔） */}
                <div className="form-group">
                  <label>歷屆活動紀錄照片網址 (僅支援 HTTPS，多張請用逗號「,」分隔)</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    placeholder="https://照片1.jpg, https://照片2.jpg"
                    value={(editingEvent.gallery || []).join(', ')}
                    onChange={(e) =>
                      setEditingEvent({
                        ...editingEvent,
                        gallery: e.target.value
                          .split(/[,，\n]/)
                          .map((url) => url.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </div>

                {/* 第 5 排：活動地點 & 活動標籤 */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                  <div className="form-group">
                    <label>活動地點</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="例如：學生活動中心B1"
                      value={editingEvent.location || ''}
                      onChange={(e) => setEditingEvent({ ...editingEvent, location: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>活動標籤 (用空格分隔)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="#成大單車節 #高中生"
                      value={editingEvent.tags || ''}
                      onChange={(e) => setEditingEvent({ ...editingEvent, tags: e.target.value })}
                    />
                  </div>
                </div>

                {/* 第 6～8 排：摘要、內容說明、注意事項 */}
                <div className="form-group">
                  <label>活動摘要</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    value={editingEvent.summary || ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, summary: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>活動內容說明 (簡介、流程、嘉賓等)</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={editingEvent.intro || ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, intro: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>注意事項 (無則留空，系統將自動隱藏)</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    value={editingEvent.notice || ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, notice: e.target.value })}
                  />
                </div>

                {/* 第 9 排：是否開放線上報名 */}
                <div className="form-group">
                  <label>是否開放線上報名？</label>
                  <select
                    className="form-control"
                    value={String(editingEvent.need_reg)}
                    onChange={(e) => setEditingEvent({ ...editingEvent, need_reg: e.target.value === 'true' })}
                  >
                    <option value="true">需要線上報名 (顯示場次與報名表)</option>
                    <option value="false">免報名 / 自由入場</option>
                  </select>
                </div>

                {editingEvent.need_reg && (
                  <>
                    {/* 區塊 A：場次、時段與人數上限設定（雙排卡片式） */}
                    <div className="form-group" style={{ background: '#F9F6F0', padding: 16, borderRadius: 10, border: '1px solid #E5DEC9' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <label style={{ margin: 0, fontWeight: 700, color: 'var(--navy-primary)' }}>場次、時段與人數上限設定 *</label>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            setEditingEvent({
                              ...editingEvent,
                              sessions: [
                                ...editingEvent.sessions,
                                { id: `s_${Date.now()}`, name: '新場次', capacity: 50, startTime: '', endTime: '' },
                              ],
                            })
                          }
                        >
                          ＋ 新增場次
                        </button>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {editingEvent.sessions.map((ses, idx) => (
                          <div
                            key={ses.id}
                            style={{ background: '#FFF', padding: 12, borderRadius: 8, border: '1px solid #E2DDD5' }}
                          >
                            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10, marginBottom: 8 }}>
                              <input
                                type="text"
                                className="form-control"
                                placeholder="場次名稱（如：第一場次）"
                                value={ses.name}
                                onChange={(e) => {
                                  const next = [...editingEvent.sessions];
                                  next[idx].name = e.target.value;
                                  setEditingEvent({ ...editingEvent, sessions: next });
                                }}
                              />
                              <input
                                type="number"
                                className="form-control"
                                placeholder="人數上限"
                                value={ses.capacity}
                                onChange={(e) => {
                                  const next = [...editingEvent.sessions];
                                  next[idx].capacity = Number(e.target.value);
                                  setEditingEvent({ ...editingEvent, sessions: next });
                                }}
                              />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                              <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>場次時段：</span>
                              <input
                                type="datetime-local"
                                className="form-control"
                                style={{ flex: 1, minWidth: 160 }}
                                value={ses.startTime || ''}
                                onChange={(e) => {
                                  const next = [...editingEvent.sessions];
                                  next[idx].startTime = e.target.value;
                                  setEditingEvent({ ...editingEvent, sessions: next });
                                }}
                              />
                              <span style={{ color: 'var(--text-secondary)' }}>~</span>
                              <input
                                type="datetime-local"
                                className="form-control"
                                style={{ flex: 1, minWidth: 160 }}
                                value={ses.endTime || ''}
                                onChange={(e) => {
                                  const next = [...editingEvent.sessions];
                                  next[idx].endTime = e.target.value;
                                  setEditingEvent({ ...editingEvent, sessions: next });
                                }}
                              />
                              <button
                                type="button"
                                className="btn btn-accent btn-sm"
                                title="刪除此場次"
                                onClick={() =>
                                  setEditingEvent({
                                    ...editingEvent,
                                    sessions: editingEvent.sessions.filter((_, i) => i !== idx),
                                  })
                                }
                              >
                                &times;
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 區塊 B：報名收集資料欄位 */}
                    <div className="form-group" style={{ background: '#F9F6F0', padding: 16, borderRadius: 10, border: '1px solid #E5DEC9' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: editingEvent.custom_fields.length > 0 ? 12 : 0 }}>
                        <label style={{ margin: 0, fontWeight: 700, color: 'var(--navy-primary)' }}>
                          報名收集資料欄位 (預設已有：姓名、Email、行動電話)
                        </label>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            setEditingEvent({
                              ...editingEvent,
                              custom_fields: [
                                ...editingEvent.custom_fields,
                                { label: '', type: 'text', options: '', required: true },
                              ],
                            })
                          }
                        >
                          ＋ 新增自訂欄位
                        </button>
                      </div>
                      {editingEvent.custom_fields.map((cf, idx) => (
                        <div className="dynamic-row" key={idx} style={{ marginTop: 8 }}>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="欄位標題（如：就讀學校）"
                            value={cf.label}
                            style={{ flex: 1.5 }}
                            onChange={(e) => {
                              const next = [...editingEvent.custom_fields];
                              next[idx].label = e.target.value;
                              setEditingEvent({ ...editingEvent, custom_fields: next });
                            }}
                          />
                          <select
                            className="form-control"
                            value={cf.type}
                            style={{ flex: 1 }}
                            onChange={(e) => {
                              const next = [...editingEvent.custom_fields];
                              next[idx].type = e.target.value as any;
                              setEditingEvent({ ...editingEvent, custom_fields: next });
                            }}
                          >
                            <option value="text">簡答文字</option>
                            <option value="select">下拉選單</option>
                            <option value="radio">單選按鈕</option>
                            <option value="checkbox">多選方塊</option>
                          </select>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="選項（逗號分隔）"
                            value={cf.options || ''}
                            style={{ flex: 1.5 }}
                            onChange={(e) => {
                              const next = [...editingEvent.custom_fields];
                              next[idx].options = e.target.value;
                              setEditingEvent({ ...editingEvent, custom_fields: next });
                            }}
                          />
                          <label style={{ margin: 0, fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                            <input
                              type="checkbox"
                              checked={cf.required}
                              onChange={(e) => {
                                const next = [...editingEvent.custom_fields];
                                next[idx].required = e.target.checked;
                                setEditingEvent({ ...editingEvent, custom_fields: next });
                              }}
                            />{' '}
                            必填
                          </label>
                          <button
                            type="button"
                            className="btn btn-accent btn-sm"
                            onClick={() =>
                              setEditingEvent({
                                ...editingEvent,
                                custom_fields: editingEvent.custom_fields.filter((_, i) => i !== idx),
                              })
                            }
                          >
                            &times;
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* 區塊 C：行前通知信設定 */}
                    <div className="form-group" style={{ background: '#F9F6F0', padding: 16, borderRadius: 10, border: '1px solid #E5DEC9' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                        <span style={{ fontWeight: 700, color: 'var(--navy-primary)', fontSize: '0.96rem' }}>行前通知信設定</span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>支援逐筆帶入每位報名者的專屬場次與姓名</span>
                      </div>

                      <div className="form-group">
                        <label>是否寄發行前通知信？</label>
                        <select
                          className="form-control"
                          value={String(editingEvent.pre_event_mail?.enabled || false)}
                          onChange={(e) =>
                            setEditingEvent({
                              ...editingEvent,
                              pre_event_mail: { ...editingEvent.pre_event_mail, enabled: e.target.value === 'true' },
                            })
                          }
                        >
                          <option value="false">不寄發行前通知信</option>
                          <option value="true">需要寄發行前通知信</option>
                        </select>
                      </div>

                      {editingEvent.pre_event_mail?.enabled && (
                        <div style={{ borderTop: '1px dashed #D8CFC2', paddingTop: 14, marginTop: 10 }}>
                          <div className="form-group">
                            <label>行前信主旨 (留空則使用預設主旨)</label>
                            <input
                              type="text"
                              className="form-control"
                              placeholder="預設：【行前通知】活動名稱｜成大單車節 NCKU BIKE FEST"
                              value={editingEvent.pre_event_mail.subject || ''}
                              onChange={(e) =>
                                setEditingEvent({
                                  ...editingEvent,
                                  pre_event_mail: { ...editingEvent.pre_event_mail, subject: e.target.value },
                                })
                              }
                            />
                          </div>

                          <div className="form-group">
                            <label>行前信內文文案 *</label>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
                              點擊插入動態變數 (寄信時自動替換成該參加者資料)：
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                              {['{姓名}', '{場次}', '{時間}', '{地點}', '{活動名稱}'].map((tag) => (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() => insertMailVariable(tag)}
                                  style={{
                                    background: '#E8EEF5',
                                    color: 'var(--navy-primary)',
                                    border: '1px solid #C5D3E3',
                                    borderRadius: 6,
                                    padding: '3px 10px',
                                    fontSize: '0.8rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                  }}
                                >
                                  {tag}
                                </button>
                              ))}
                            </div>
                            <textarea
                              className="form-control"
                              rows={4}
                              required={editingEvent.pre_event_mail.enabled}
                              placeholder="親愛的 {姓名} 您好：&#10;&#10;提醒您報名的「{活動名稱}」({場次}) 將於 {時間} 在 {地點} 舉行，請提前 10 分鐘至服務台報到..."
                              value={editingEvent.pre_event_mail.body || ''}
                              onChange={(e) =>
                                setEditingEvent({
                                  ...editingEvent,
                                  pre_event_mail: { ...editingEvent.pre_event_mail, body: e.target.value },
                                })
                              }
                            />
                          </div>

                          <div className="form-group">
                            <label>附上圖片網址 (選填，僅支援 HTTPS，多張請用逗號「,」分隔)</label>
                            <textarea
                              className="form-control"
                              rows={2}
                              placeholder="https://地圖或集合位置圖.jpg, https://注意事項圖.png"
                              value={(editingEvent.pre_event_mail.images || []).join(', ')}
                              onChange={(e) =>
                                setEditingEvent({
                                  ...editingEvent,
                                  pre_event_mail: {
                                    ...editingEvent.pre_event_mail,
                                    images: e.target.value
                                      .split(/[,，\n]/)
                                      .map((u) => u.trim())
                                      .filter(Boolean),
                                  },
                                })
                              }
                            />
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                            <div className="form-group" style={{ marginBottom: 0 }}>
                              <label>發信方式</label>
                              <select
                                className="form-control"
                                value={editingEvent.pre_event_mail.mode || 'manual'}
                                onChange={(e) =>
                                  setEditingEvent({
                                    ...editingEvent,
                                    pre_event_mail: {
                                      ...editingEvent.pre_event_mail,
                                      mode: e.target.value as 'schedule' | 'manual',
                                    },
                                  })
                                }
                              >
                                <option value="manual">幹部後台手動點擊發信</option>
                                <option value="schedule">預約日期時間自動排程發信</option>
                              </select>
                            </div>

                            {editingEvent.pre_event_mail.mode === 'schedule' && (
                              <div className="form-group" style={{ marginBottom: 0 }}>
                                <label>預約發信日期時間 *</label>
                                <input
                                  type="datetime-local"
                                  className="form-control"
                                  required={editingEvent.pre_event_mail.mode === 'schedule'}
                                  value={editingEvent.pre_event_mail.sendTime || ''}
                                  onChange={(e) =>
                                    setEditingEvent({
                                      ...editingEvent,
                                      pre_event_mail: { ...editingEvent.pre_event_mail, sendTime: e.target.value },
                                    })
                                  }
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
                  <button type="button" className="btn btn-outline" onClick={() => setShowEditorModal(false)}>取消</button>
                  <button type="submit" disabled={savingEvent} className="btn btn-accent">
                    {savingEvent ? '儲存中...' : '儲存活動設定'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {toastMsg && <div className="toast">{toastMsg}</div>}
    </div>
  );
}