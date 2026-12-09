import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer
      style={{
        marginTop: 'auto',
        borderTop: '1px solid var(--border-medium)',
        background: 'var(--navy-primary)',
        color: '#F5F2EB',
        padding: '40px 24px',
      }}
    >
      <div
        style={{
          maxWidth: 1140,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 32,
        }}
      >
        <div>
          <div style={{ fontSize: '0.76rem', letterSpacing: '0.12em', opacity: 0.75, marginBottom: 6 }}>
            2027 NCKU 20TH BIKE FEST
          </div>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', marginBottom: 10 }}>
            2027 第二十屆成大單車節
          </h3>
          <p style={{ fontSize: '0.88rem', opacity: 0.85, lineHeight: 1.7 }}>
            由國立成功大學學生自主籌辦之大型科系博覽與校園體驗盛會，陪伴高中生探索未來方向。
          </p>
        </div>

        <div>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 12 }}>快速導覽</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem' }}>
            <Link href="/" style={{ color: '#F5F2EB', opacity: 0.85, textDecoration: 'none' }}>• 線上報名系統</Link>
            <Link href="/about" style={{ color: '#F5F2EB', opacity: 0.85, textDecoration: 'none' }}>• 活動簡介與交通資訊</Link>
            <Link href="/faq" style={{ color: '#F5F2EB', opacity: 0.85, textDecoration: 'none' }}>• 常見問題 FAQ</Link>
            <Link href="/handbook" style={{ color: '#F5F2EB', opacity: 0.85, textDecoration: 'none' }}>• 科系手冊總覽</Link>
          </div>
        </div>

        <div>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 12 }}>活動資訊與官方社群</h4>
          <div style={{ fontSize: '0.88rem', opacity: 0.9, lineHeight: 1.9, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span>📍 活動地點：國立成功大學光復校區</span>
            <span>
              📧 聯絡信箱：
              <a
                href="mailto:112h018@gs.ncku.edu.tw"
                style={{ color: '#F5F2EB', textDecoration: 'underline', textUnderlineOffset: 3 }}
              >
                112h018@gs.ncku.edu.tw
              </a>
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
              <span>🔗 官方社群：</span>
              <a
                href="https://www.instagram.com/nckubike_official/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#F5F2EB', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 3 }}
              >
                Instagram ↗
              </a>
              <span style={{ opacity: 0.5 }}>|</span>
              <a
                href="https://www.facebook.com/NCKUbikefestival/photos?locale=zh_TW"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#F5F2EB', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: 3 }}
              >
                Facebook 粉專 ↗
              </a>
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          maxWidth: 1140,
          margin: '28px auto 0',
          paddingTop: 20,
          borderTop: '1px solid rgba(255,255,255,0.14)',
          fontSize: '0.8rem',
          opacity: 0.7,
          textAlign: 'center',
        }}
      >
        © 2027 國立成功大學第二十屆單車節籌備團隊 NCKU 20th Bike Festival. All Rights Reserved.
      </div>
    </footer>
  );
}