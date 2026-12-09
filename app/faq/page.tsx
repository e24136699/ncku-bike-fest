'use client';

import React, { useState } from 'react';

const FAQ_LIST = [
  {
    q: '參加 2027 成大單車節需要買門票或付費嗎？',
    a: '不需要！成大單車節全區科系博覽與露天舞台皆為免費自由入場；部分室內工作坊、模擬面試與導覽體驗因場地座位有限，需事先於本網站「報名系統」免費預約名額。',
  },
  {
    q: '如何報名特定講座或工作坊？沒有 Google 帳號怎麼辦？',
    a: '請先點擊網站右上角「使用 Google 帳號登入」，即可選擇欲參加的活動場次並填寫報名表單。若無個人 Google 帳號，可使用家長或師長的 Google 帳號登入，並在報名表中填寫參加者本人的姓名與聯絡資訊。',
  },
  {
    q: '報名成功後臨時有事無法參加，該如何取消？',
    a: '請使用原報名時登入的 Google 帳號登入網站，點擊右上角「查詢 / 取消我的報名」，找到該筆活動紀錄後點擊「取消報名」即可釋出名額，系統亦會寄發取消通知信。',
  },
  {
    q: '現場會有提供參加證明或學習歷程佐證嗎？',
    a: '部分工作坊與模擬面試活動將於活動結束並完成簽到退後核發電子或紙本參與證明，詳細規定請參閱各活動詳情頁面之「報名與參與注意事項」。',
  },
  {
    q: '活動當天如果下雨，會取消或延期嗎？',
    a: '活動原則上風雨無阻照常舉行，若遇豪雨或颱風等不可抗力天候因素，室內講座與工作坊將照常舉辦，戶外攤位調整資訊將第一時間公告於官方 Instagram 與 Facebook 粉專。',
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <main className="container" style={{ paddingTop: 36, maxWidth: 880 }}>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--terracotta-accent)', fontWeight: 700, letterSpacing: '0.1em' }}>
          FREQUENTLY ASKED QUESTIONS
        </div>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', color: 'var(--navy-primary)' }}>
          常見問題 FAQ
        </h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {FAQ_LIST.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              style={{
                background: '#FFF',
                border: '1px solid var(--border-light)',
                borderRadius: 10,
                overflow: 'hidden',
              }}
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '18px 22px',
                  background: 'transparent',
                  border: 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '1rem',
                  color: 'var(--navy-primary)',
                }}
              >
                <span>Q{idx + 1}. {item.q}</span>
                <span style={{ color: 'var(--terracotta-accent)', fontSize: '1.2rem' }}>{isOpen ? '−' : '＋'}</span>
              </button>
              {isOpen && (
                <div style={{ padding: '0 22px 18px', color: 'var(--text-secondary)', lineHeight: 1.75, borderTop: '1px dashed var(--border-light)', paddingTop: 14 }}>
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}