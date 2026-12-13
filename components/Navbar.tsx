'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface RegistrationItem {
  reg_id: string;
  event_id: string;
  event_title: string;
  session_id: string;
  session_name: string;
  session_time_text?: string;
  name: string;
  email: string;
  phone: string;
}

const NAV_ITEMS = [
  { label: '活動簡介', href: '/' },
  { label: '報名系統', href: '/register' },
  { label: '常見問題', href: '/faq' },
  { label: '科系手冊', href: '/handbook' },
  { label: '贊助廠商', href: '/sponsors' },
  { label: '籌備團隊', href: '/team' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // 個人報名查詢彈窗（讓使用者在任何分頁都能直接查詢報名）
  const [showMyRegModal, setShowMyRegModal] = useState(false);
  const [myRegistrations, setMyRegistrations] = useState<RegistrationItem[]>([]);
  const [loadingMyRegs, setLoadingMyRegs] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancelingId, setCancelingId] = useState<string | null>(null);

  // 右下角 Toast 提示訊息
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  useEffect(() => {
    const initNavbarAuth = async () => {
      // 1. 若網址列帶有 Google OAuth 回傳的 #access_token，主動寫入 Supabase Session
      if (typeof window !== 'undefined' && window.location.hash.includes('access_token=')) {
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const access_token = hashParams.get('access_token');
        const refresh_token = hashParams.get('refresh_token');

        if (access_token && refresh_token) {
          window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
          const { data } = await supabase.auth.setSession({
            access_token,
            refresh_token,
          });
          if (data?.session?.user) {
            setUser(data.session.user);
            setAuthLoading(false);
            return;
          }
        }
      }

      // 2. 否則讀取現有的登入狀態
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      setAuthLoading(false);
    };

    initNavbarAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.href },
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut({ scope: 'local' });
    if (typeof window !== 'undefined') {
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('sb-')) localStorage.removeItem(key);
      });
    }
    setUser(null);
    setMyRegistrations([]);
    setShowMyRegModal(false);
  };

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

  const handleCancelRegistration = async (reg: RegistrationItem) => {
    if (confirmCancelId !== reg.reg_id) {
      setConfirmCancelId(reg.reg_id);
      return;
    }

    setCancelingId(reg.reg_id);
    const { error } = await supabase.from('registrations').delete().eq('reg_id', reg.reg_id);
    setCancelingId(null);

    if (error) {
      showToast('取消失敗，請稍後再試');
      return;
    }

    setConfirmCancelId(null);
    setMyRegistrations((prev) => prev.filter((item) => item.reg_id !== reg.reg_id));

    // 右下角跳出取消完成對話框
    showToast(`✓ 已取消「${reg.event_title}」的報名，名額已釋出`);

    // 通知報名系統頁面同步釋出該場次的剩餘名額
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('registration-cancelled', {
          detail: { sessionId: reg.session_id },
        })
      );
    }

    const { data: { session } } = await supabase.auth.getSession();
    fetch('/api/send-mail', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session?.access_token || ''}`,
      },
      body: JSON.stringify({
        mailType: 'cancel',
        location: '',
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

  return (
    <>
      <header className="site-header" style={{ width: '100%' }}>
        <div className="header-container">
          <div className="brand-title">
            <div className="brand-eyebrow">
              <span>2027 NCKU 20TH BIKE FEST</span>
              <span className="dot" />
              <span>2027 第二十屆成大單車節官方網站</span>
            </div>
            <h1>
              <Link href="/" style={{ color: 'inherit', textDecoration: 'none' }}>
                2027 第二十屆成大單車節
              </Link>
            </h1>
            <p className="brand-desc">探索科系博覽、實作工作坊與主題講座，全面認識國立成功大學。</p>
          </div>

          <div className="header-right-group">
            {!authLoading && (
              <div className="auth-bar">
                {user ? (
                  <>
                    <div className="user-pill">
                      <span>{user.user_metadata?.full_name || user.email}</span>
                    </div>
                    <button className="btn btn-outline btn-sm" onClick={openMyRegistrations}>
                      查詢 / 取消我的報名
                    </button>
                    <button className="btn btn-sm" style={{ background: '#E2DDD5' }} onClick={handleLogout}>
                      登出
                    </button>
                  </>
                ) : (
                  <button className="btn btn-google" onClick={handleGoogleLogin}>
                    使用 Google 帳號登入（報名 / 查詢）
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 全站 6 大分頁導覽列（左右 100% 滿版淡米色） */}
        <nav
          style={{
            width: '100%',
            borderTop: '1px solid var(--border-light)',
            background: '#FAF8F4',
          }}
        >
          <div
            className="no-scrollbar"
            style={{
              maxWidth: 1140,
              margin: '0 auto',
              padding: '0 16px',
              display: 'flex',
              gap: 4,
              overflowX: 'auto',
              scrollbarWidth: 'none',
            }}
          >
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    padding: '13px 18px',
                    fontSize: '0.94rem',
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? 'var(--terracotta-accent)' : 'var(--navy-primary)',
                    borderBottom: isActive
                      ? '3px solid var(--terracotta-accent)'
                      : '3px solid transparent',
                    textDecoration: 'none',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      {/* 個人報名查詢彈窗 */}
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
                      disabled={cancelingId === r.reg_id}
                      onClick={() => handleCancelRegistration(r)}
                    >
                      {cancelingId === r.reg_id
                        ? '取消處理中...'
                        : confirmCancelId === r.reg_id
                        ? '再點一次確認取消'
                        : '取消報名'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 右下角取消完成提示框 */}
      {toastMsg && (
        <div
          className="toast"
          style={{
            borderLeft: '4px solid var(--terracotta-accent)',
          }}
        >
          {toastMsg}
        </div>
      )}
    </>
  );
}