import React from 'react';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <main className="container" style={{ paddingTop: 36 }}>
      <div style={{ background: '#FFF', border: '1px solid var(--border-light)', borderRadius: 12, padding: '36px 32px', marginBottom: 28 }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--terracotta-accent)', fontWeight: 700, letterSpacing: '0.1em', marginBottom: 8 }}>
          ABOUT NCKU 20TH BIKE FEST
        </div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', color: 'var(--navy-primary)', marginBottom: 16 }}>
          活動簡介｜2027 第二十屆成大單車節
        </h2>
        <p style={{ lineHeight: 1.85, color: 'var(--text-primary)', marginBottom: 16 }}>
          「成大單車節」是國立成功大學規模最大的學生自主籌辦科系博覽會，至今已邁入第二十屆里程碑。我們以「單車」象徵在廣闊校園與未來人生道路上的自由探索，匯集全校各學院學系、社團與學生團隊，為全國高中生與家長打造最貼近大學真實生活的體驗平台。
        </p>
        <p style={{ lineHeight: 1.85, color: 'var(--text-primary)', marginBottom: 24 }}>
          活動期間規劃有「科系博覽攤位」、「深度模擬面試與學習歷程分享」、「校園實境導覽」以及「主題實作工作坊」，協助每一位前來的學子釐清志願方向、認識成大特色。
        </p>
        <Link href="/" className="btn btn-accent" style={{ textDecoration: 'none' }}>
          前往線上報名系統 →
        </Link>
      </div>

      {/* 三大活動資訊卡片 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
        <div style={{ background: '#FFF', border: '1px solid var(--border-light)', borderRadius: 12, padding: 24 }}>
          <div style={{ fontWeight: 700, color: 'var(--terracotta-accent)', marginBottom: 8 }}>📅 活動日期與時間</div>
          <p style={{ lineHeight: 1.7, fontSize: '0.94rem' }}>
            2027 年 3 月（詳細兩日時間依官方粉專公告為準）<br />每日 09:00 – 17:00
          </p>
        </div>
        <div style={{ background: '#FFF', border: '1px solid var(--border-light)', borderRadius: 12, padding: 24 }}>
          <div style={{ fontWeight: 700, color: 'var(--terracotta-accent)', marginBottom: 8 }}>📍 活動地點</div>
          <p style={{ lineHeight: 1.7, fontSize: '0.94rem' }}>
            國立成功大學 光復校區<br />（台南市東區大學路 1 號）
          </p>
        </div>
        <div style={{ background: '#FFF', border: '1px solid var(--border-light)', borderRadius: 12, padding: 24 }}>
          <div style={{ fontWeight: 700, color: 'var(--terracotta-accent)', marginBottom: 8 }}>🚆 交通方式指引</div>
          <p style={{ lineHeight: 1.7, fontSize: '0.94rem' }}>
            搭乘台鐵至「台南火車站」後站出口，步行約 3 分鐘即達光復校區大門口。
          </p>
        </div>
      </div>
    </main>
  );
}