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
// 【部門順序與業務簡介設定】固定依照八大部門順序排列，並顯示各部門核心業務說明
// =========================================================================
const DEPT_CONFIG: Record<string, { order: number; description: string }> = {
  總籌: {
    order: 1,
    description: '統籌第二十屆成大單車節整體活動願景、跨部門專案進度協調、預算配置與重大決策，帶領團隊邁向二十週年里程碑。',
  },
  秘書: {
    order: 2,
    description: '負責團隊內部行政庶務、會議紀錄歸檔、人力資源調度、場地器材借用及活動當日總服務台與動線控管。',
  },
  學術: {
    order: 3,
    description: '規劃 45 學系帳篷博覽、深入系館實作體驗、教授升學講座及學習歷程靜態展，為高中生搭建最直接的科系探索橋樑。',
  },
  策展: {
    order: 4,
    description: '策劃校園實境解謎、沉浸式劇場、主舞台展演與特色互動專案，透過多元體驗形式傳遞成大校園文化與大學生活樣貌。',
  },
  行銷: {
    order: 5,
    description: '操刀線上線下宣傳策略、社群媒體經營（IG / FB）、高中入班宣講與報名推廣，將單車節的品牌理念傳遞至全台各高中。',
  },
  公關: {
    order: 6,
    description: '負責企業贊助洽談、合作夥伴關係維護、校內外單位及媒體公關聯繫，為活動爭取豐富資源與跨界合作機會。',
  },
  設計: {
    order: 7,
    description: '建構第二十屆主視覺識別系統（CIS）、官方網站視覺、場佈裝置藝術及各式文宣周邊設計，打造兼具質感與記憶點的視覺體驗。',
  },
  影紀: {
    order: 8,
    description: '執掌前導宣傳片拍攝、活動兩日平面攝影與動態紀錄片剪輯，用鏡頭捕捉青春軌跡與單車節的每一個動人瞬間。',
  },
};

// =========================================================================
// 【工作人員編輯區】複製一個 { ... } 區塊貼上即可新增幹部或部員！
// dept 請填寫：總籌、秘書、學術、策展、行銷、公關、設計、影紀
// =========================================================================
const TEAM_MEMBERS: TeamMember[] = [
  {
    dept: '總籌',
    role: '第二十屆總召',
    name: '王小明',
    major: '電機工程學系 116級',
    photoUrl: 'https://placehold.co/200x200/1E3A5F/F6F4EF?text=Avatar',
  },
  {
    dept: '總籌',
    role: '第二十屆副召',
    name: '陳小華',
    major: '企業管理學系 116級',
    photoUrl: 'https://placehold.co/200x200/C04A3A/F6F4EF?text=Avatar',
  },
  {
    dept: '秘書',
    role: '秘書部部長',
    name: '張雅婷',
    major: '會計學系 117級',
    photoUrl: 'https://placehold.co/200x200/1E3A5F/F6F4EF?text=Avatar',
  },
  {
    dept: '學術',
    role: '學術部部長',
    name: '林小美',
    major: '資訊工程學系 117級',
    photoUrl: 'https://placehold.co/200x200/1E3A5F/F6F4EF?text=Avatar',
  },
  {
    dept: '策展',
    role: '策展部部長',
    name: '李冠宇',
    major: '建築學系 116級',
    photoUrl: 'https://placehold.co/200x200/C04A3A/F6F4EF?text=Avatar',
  },
  {
    dept: '行銷',
    role: '行銷部部長',
    name: '黃詩涵',
    major: '外國語文學系 117級',
    photoUrl: 'https://placehold.co/200x200/1E3A5F/F6F4EF?text=Avatar',
  },
  {
    dept: '公關',
    role: '公關部部長',
    name: '周柏翰',
    major: '經濟學系 117級',
    photoUrl: 'https://placehold.co/200x200/C04A3A/F6F4EF?text=Avatar',
  },
  {
    dept: '設計',
    role: '設計部部長',
    name: '吳欣怡',
    major: '工業設計學系 117級',
    photoUrl: 'https://placehold.co/200x200/1E3A5F/F6F4EF?text=Avatar',
  },
  {
    dept: '影紀',
    role: '影紀部部長',
    name: '蔡承恩',
    major: '台灣文學系 117級',
    photoUrl: 'https://placehold.co/200x200/C04A3A/F6F4EF?text=Avatar',
  },
];

export default function TeamPage() {
  const [currentDept, setCurrentDept] = useState<string>('全部');

  // 依照 DEPT_CONFIG 固定排序八大部門（若未來新增其他名稱也能自動排在後方）
  const allDepts = useMemo(() => {
    const configKeys = Object.keys(DEPT_CONFIG);
    const memberDepts = Array.from(new Set(TEAM_MEMBERS.map((m) => m.dept).filter(Boolean)));
    const combined = Array.from(new Set([...configKeys, ...memberDepts]));
    return combined.sort((a, b) => (DEPT_CONFIG[a]?.order ?? 99) - (DEPT_CONFIG[b]?.order ?? 99));
  }, []);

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
          marginBottom: 28,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <div
          className="no-scrollbar"
          style={{
            display: 'flex',
            gap: 8,
            overflowX: 'auto',
            maxWidth: '100%',
            paddingBottom: 4,
            scrollbarWidth: 'none',
          }}
        >
          {tabs.map((dept) => {
            const isActive = dept === currentDept;
            return (
              <button
                key={dept}
                type="button"
                onClick={() => setCurrentDept(dept)}
                className={`tab-btn ${isActive ? 'active' : ''}`}
                style={{
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  ...(isActive ? { boxShadow: '0 3px 10px rgba(30, 58, 95, 0.2)' } : {}),
                }}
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

      {/* 八大部門區塊、部門業務簡介與成員卡片 */}
      <div>
        {displayDepts.map((dept) => {
          const list = visibleMembers.filter((m) => m.dept === dept);
          const deptDesc = DEPT_CONFIG[dept]?.description;

          return (
            <section
              key={dept}
              style={{
                marginBottom: 42,
                paddingBottom: 32,
                borderBottom: '1px solid var(--border-light)',
              }}
            >
              <div style={{ marginBottom: 20 }}>
                <h2
                  style={{
                    fontFamily: 'var(--font-serif)',
                    color: 'var(--navy-primary)',
                    fontSize: '1.35rem',
                    borderLeft: '4px solid var(--navy-primary)',
                    paddingLeft: 14,
                    marginBottom: deptDesc ? 8 : 0,
                  }}
                >
                  {dept}
                </h2>
                {deptDesc && (
                  <p
                    style={{
                      fontSize: '0.93rem',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.75,
                      paddingLeft: 18,
                      maxWidth: 860,
                    }}
                  >
                    {deptDesc}
                  </p>
                )}
              </div>

              {list.length > 0 ? (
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
              ) : (
                <div
                  style={{
                    padding: '18px 20px',
                    background: 'var(--bg-surface)',
                    border: '1px dashed var(--border-medium)',
                    borderRadius: 10,
                    fontSize: '0.88rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  本部門成員名單持續更新中。
                </div>
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
}