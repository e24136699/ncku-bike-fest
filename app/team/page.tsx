import React from 'react';

const DEPARTMENTS = [
  { name: '總召團', role: '統籌第二十屆單車節整體方向、跨部門協調與對外代表' },
  { name: '學術部', role: '規劃科系博覽攤位、模擬面試、科系手冊編撰與講座內容' },
  { name: '行銷部', role: '負責官方社群經營、主視覺宣傳推廣與高中端招生聯繫' },
  { name: '設計部', role: '操刀第二十屆主視覺識別、場地佈置美學與周邊紀念品設計' },
  { name: '公關部', role: '洽談企業贊助合作、物資募集與媒體合作聯繫' },
  { name: '場務與行政部', role: '負責光復校區動線規劃、硬體設備搭建與活動當日安全維護' },
];

export default function TeamPage() {
  return (
    <main className="page-container" style={{ paddingTop: 36 }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--terracotta-accent)', fontWeight: 700, letterSpacing: '0.1em' }}>
          ORGANIZING TEAM
        </div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', color: 'var(--navy-primary)' }}>
          2027 第二十屆成大單車節籌備團隊
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
          由一群熱愛成大、致力於為高中生搭建探索橋樑的成大學生共同組成。
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
        {DEPARTMENTS.map((dept) => (
          <div key={dept.name} style={{ background: '#FFF', border: '1px solid var(--border-light)', borderRadius: 12, padding: 24 }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--navy-primary)', fontSize: '1.15rem', marginBottom: 8 }}>
              {dept.name}
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{dept.role}</p>
          </div>
        ))}
      </div>
    </main>
  );
}