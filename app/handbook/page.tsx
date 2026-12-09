'use client';

import React, { useState } from 'react';
import Link from 'next/link';

// =========================================================================
// 【工作人員編輯區】
// 1. 只需複製一個 { college: "...", deptName: "...", pdfUrl: "..." }, 貼上即可新增
// 2. pdfUrl 直接貼上 Google 雲端硬碟「知道連結的任何人皆可檢視」的分享網址即可
// =========================================================================
const COLLEGE_ORDER = [
  '全部學院',
  '文學院',
  '理學院',
  '工學院',
  '電機資訊學院',
  '規劃與設計學院',
  '管理學院',
  '社會科學院',
  '醫學院',
  '生物科學與科技學院',
  '敏求智慧運算學院 / 不分系',
];

const HANDBOOKS_LIST = [
  {
    college: '電機資訊學院',
    deptName: '電機工程學系',
    pdfUrl: 'https://drive.google.com/file/d/1NeGXr3k_3D545qTreb7N8NEmV_PVU8_M/view?usp=sharing',
  },
  { college: '電機資訊學院', deptName: '資訊工程學系', pdfUrl: '' },
  { college: '工學院', deptName: '機械工程學系', pdfUrl: '' },
  { college: '規劃與設計學院', deptName: '建築學系', pdfUrl: '' },
  { college: '醫學院', deptName: '醫學系', pdfUrl: '' },
  { college: '管理學院', deptName: '工業與資訊管理學系', pdfUrl: '' },
  { college: '文學院', deptName: '台灣文學系', pdfUrl: '' },
  { college: '理學院', deptName: '物理學系', pdfUrl: '' },
  { college: '社會科學院', deptName: '心理學系', pdfUrl: '' },
  { college: '生物科學與科技學院', deptName: '生命科學系', pdfUrl: '' },
  { college: '敏求智慧運算學院 / 不分系', deptName: '全校不分系學士學位學程', pdfUrl: '' },
];

function parsePdfLinks(rawUrl: string) {
  const url = String(rawUrl || '').trim();
  if (!url || !/^https?:\/\//i.test(url)) {
    return { valid: false, previewUrl: '', externalUrl: '' };
  }
  const driveMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    const fileId = driveMatch[1];
    return {
      valid: true,
      previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
      externalUrl: `https://drive.google.com/file/d/${fileId}/view`,
    };
  }
  return { valid: true, previewUrl: url, externalUrl: url };
}

export default function HandbookPage() {
  const [activeCollege, setActiveCollege] = useState('全部學院');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [previewModal, setPreviewModal] = useState<{ title: string; previewUrl: string; externalUrl: string } | null>(null);

  const filtered = HANDBOOKS_LIST.filter((item) => {
    const matchCollege = activeCollege === '全部學院' || item.college === activeCollege;
    if (!matchCollege) return false;
    if (!searchKeyword.trim()) return true;
    return `${item.deptName} ${item.college}`.toLowerCase().includes(searchKeyword.trim().toLowerCase());
  });

  return (
    <main className="page-container">
      {/* 搜尋與學院篩選列 */}
      <section style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 240, maxWidth: 420 }}>
            <input
              type="text"
              className="form-control"
              placeholder="搜尋學系或學院名稱（例如：電機、建築、醫學院）..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <div style={{ fontSize: '0.85rem', color: '#858077', fontWeight: 700 }}>
            顯示 {filtered.length} / {HANDBOOKS_LIST.length} 個學系手冊
          </div>
        </div>

        <div className="trans-tabs" style={{ marginBottom: 0 }}>
          {COLLEGE_ORDER.map((col) => (
            <button
              key={col}
              type="button"
              className={`trans-tab ${col === activeCollege ? 'active' : ''}`}
              onClick={() => setActiveCollege(col)}
            >
              {col}
            </button>
          ))}
        </div>
      </section>

      {/* 科系手冊卡片列表 */}
      <section className="dept-grid">
        {filtered.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', background: '#FFF', border: '1px solid #E2DDD5', borderRadius: 10, padding: '48px 20px', textAlign: 'center' }}>
            <p style={{ fontWeight: 700, color: '#1E3A5F', marginBottom: 6 }}>找不到符合條件的科系手冊</p>
            <p style={{ fontSize: '0.88rem', color: '#595650' }}>請嘗試切換其他學院標籤，或清除搜尋關鍵字重新瀏覽。</p>
          </div>
        ) : (
          filtered.map((item) => {
            const links = parsePdfLinks(item.pdfUrl);
            return (
              <article className={`dept-card ${links.valid ? '' : 'is-pending'}`} key={item.deptName}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: '0.76rem', fontWeight: 700, color: links.valid ? '#C04A3A' : '#858077' }}>
                      {item.college}
                    </span>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 99,
                        background: links.valid ? 'rgba(30, 58, 95, 0.08)' : '#EFECE6',
                        color: links.valid ? '#1E3A5F' : '#858077',
                      }}
                    >
                      {links.valid ? 'PDF 已上線' : '籌備中'}
                    </span>
                  </div>
                  <h2 className="dept-name">{item.deptName}</h2>
                </div>
                <div className="dept-actions">
                  {links.valid ? (
                    <>
                      <button
                        type="button"
                        className="btn-card btn-preview"
                        onClick={() =>
                          setPreviewModal({
                            title: `${item.deptName}｜科系手冊電子檔`,
                            previewUrl: links.previewUrl,
                            externalUrl: links.externalUrl,
                          })
                        }
                      >
                        線上預覽
                      </button>
                      <a className="btn-card btn-download" href={links.externalUrl} target="_blank" rel="noopener noreferrer">
                        開啟 / 下載 &rarr;
                      </a>
                    </>
                  ) : (
                    <span className="btn-card btn-disabled">手冊電子檔籌備中</span>
                  )}
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* 底部前往報名引導 */}
      <div className="bottom-cta">
        <div>
          <h2>想親自走進系館與學長姐面對面聊嗎？</h2>
          <p>立即預約成大單車節「深入科系」實作體驗與教授升學講座。</p>
        </div>
        <Link href="/register" className="btn-cta-accent">
          前往活動總覽與報名 &rarr;
        </Link>
      </div>

      {/* PDF 線上預覽彈出視窗 */}
      {previewModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setPreviewModal(null)}>
          <div className="modal-box" style={{ maxWidth: 900 }}>
            <div className="modal-header">
              <span>{previewModal.title}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <a
                  href={previewModal.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ background: '#C04A3A', color: '#FFF', textDecoration: 'none', fontSize: '0.82rem', fontWeight: 700, padding: '6px 14px', borderRadius: 6 }}
                >
                  另開視窗 / 下載 PDF &rarr;
                </a>
                <button type="button" className="modal-close" onClick={() => setPreviewModal(null)}>
                  &times;
                </button>
              </div>
            </div>
            <div style={{ width: '100%', height: '72vh', minHeight: 460, background: '#EFECE6' }}>
              <iframe src={previewModal.previewUrl} style={{ width: '100%', height: '100%', border: 'none' }} allow="autoplay" />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}