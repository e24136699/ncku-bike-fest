import React from 'react';

const SPONSORS = [
  { tier: '特別感謝與協力單位', name: '國立成功大學學務處／教務處', desc: '指導與校園場地行政支援' },
  { tier: '企業合作夥伴（待更新）', name: '第二十屆合作企業夥伴招募中', desc: '歡迎各大企業與品牌支持成大單車節教育推廣' },
];

export default function SponsorsPage() {
  return (
    <main className="container" style={{ paddingTop: 36 }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--terracotta-accent)', fontWeight: 700, letterSpacing: '0.1em' }}>
          SPONSORS & PARTNERS
        </div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', color: 'var(--navy-primary)' }}>
          贊助廠商與合作夥伴
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
          誠摯感謝各界單位與企業夥伴對 2027 第二十屆成大單車節的支持與贊助。
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
        {SPONSORS.map((sp, idx) => (
          <div key={idx} style={{ background: '#FFF', border: '1px solid var(--border-light)', borderRadius: 12, padding: 26 }}>
            <span className="card-category-pill" style={{ position: 'static', display: 'inline-block', marginBottom: 12 }}>
              {sp.tier}
            </span>
            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--navy-primary)', fontSize: '1.2rem', marginBottom: 8 }}>
              {sp.name}
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{sp.desc}</p>
          </div>
        ))}
      </div>
    </main>
  );
}