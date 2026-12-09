'use client';

import React, { useMemo, useState } from 'react';

interface TeamMember {
  dept: string;
  role: string;
  name: string;
  major: string;
  photoUrl: string;
}

// =========================================================================
// 【工作人員編輯區】複製一個 { ... } 區塊貼上即可新增幹部或部員，部門標籤會自動產生！
// =========================================================================
const TEAM_MEMBERS: TeamMember[] = [
  {
    dept: '總召團隊',
    role: '第二十屆總召',
    name: '王小明',
    major: '電機工程學系 116級',
    photoUrl: 'https://placehold.co/200x200/1E3A5F/F6F4EF?text=Avatar',
  },
  {
    dept: '總召團隊',
    role: '第二十屆副召',
    name: '陳小華',
    major: '企業管理學系 116級',
    photoUrl: 'https://placehold.co/200x200/C04A3A/F6F4EF?text=Avatar',
  },
  {
    dept: '學術部',
    role: '學術部部長',
    name: '林小美',
    major: '資訊工程學系 117級',
    photoUrl: 'https://placehold.co/200x200/1E3A5F/F6F4EF?text=Avatar',
  },
];

export default function TeamPage() {
  const [currentDept, setCurrentDept] = useState<string>('全部');

  const allDepts = useMemo(
    () => Array.from(new Set(TEAM_MEMBERS.map((m) => m.dept).filter(Boolean))),
    []
  );

  const tabs = ['全部', ...allDepts];

  const visibleMembers = useMemo(
    () =>
      currentDept === '全部'
        ? TEAM_MEMBERS
        : TEAM_MEMBERS.filter((m) => m.dept === currentDept),
    [currentDept]
  );

  const displayDepts = currentDept === '全部' ? allDepts : [currentDept];

  return (
    <main className="page-container" style={{ paddingBottom: 80 }}>
      {/* 部門快速篩選列與人數統計 */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 24,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {tabs.map((dept) => {
            const isActive = dept === currentDept;
            return (
              <button
                key={dept}
                type="button"
                onClick={() => setCurrentDept(dept)}
                className={`tab-btn ${isActive ? 'active' : ''}`}
                style={
                  isActive
                    ? { boxShadow: '0 3px 10px rgba(30, 58, 95, 0.2)' }
                    : undefined
                }
              >
                {dept}
              </button>
            );
          })}
        </div>

        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontWeight: 500 }}>
          共 {visibleMembers.length} 位團隊成員
        </div>
      </div>

      {/* 部門區塊與成員卡片 */}
      <div>
        {displayDepts.map((dept) => {
          const list = visibleMembers.filter((m) => m.dept === dept);
          return (
            <section key={dept} style={{ marginBottom: 36 }}>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  color: 'var(--navy-primary)',
                  fontSize: '1.3rem',
                  borderLeft: '4px solid var(--navy-primary)',
                  paddingLeft: 14,
                  marginBottom: 18,
                }}
              >
                {dept}
              </h2>

              <div className="team-grid">
                {list.map((m, idx) => (
                  <div className="member-card" key={`${m.name}-${idx}`}>
                    <img
                      className="member-avatar"
                      src={m.photoUrl}
                      referrerPolicy="no-referrer"
                      alt={m.name}
                      style={{ background: 'var(--bg-subtle)' }}
                    />
                    <div
                      style={{
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: 'var(--terracotta-accent)',
                        letterSpacing: '0.06em',
                      }}
                    >
                      {m.role}
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.18rem',
                        fontWeight: 700,
                        color: 'var(--navy-primary)',
                        margin: '4px 0',
                      }}
                    >
                      {m.name}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {m.major}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}