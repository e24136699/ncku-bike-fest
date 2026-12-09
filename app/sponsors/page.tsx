'use client';

import React, { useState } from 'react';

// =========================================================================
// 【工作人員編輯區】
// 1. 複製一個 { ... }, 區塊貼上即可新增冠名贊助廠商
// 2. 任何選填欄位只要留空 "" 或 []，彈窗內就會自動隱藏該區塊！
// =========================================================================
const SPONSORS_LIST = [
  {
    name: '範例品牌股份有限公司',
    tagline: '陪伴青年探索未來的永續生活品牌',
    logoUrl: 'https://thumb.wikimedia.org/wikipedia/zh/thumb/8/83/Taiwan_Semiconductor_Manufacturing_Co_logo.svg/250px-Taiwan_Semiconductor_Manufacturing_Co_logo.svg.png',
    hashtags: ['#永續生活', '#青年培育', '#成大單車節限定'],
    intro: '成立於台灣，致力於結合創新設計與環境永續理念，打造貼近學生與年輕世代日常的實用好物。\n本次攜手第二十屆成大單車節，期盼鼓勵每位高中生在探索升學道路的同時，也能勇敢實踐對生活的想像。',
    products: [
      {
        name: '經典隨行保溫杯系列',
        imageUrl: 'https://placehold.co/400x260/EFECE6/1E3A5F?text=Product+1',
        desc: '採用醫療級不鏽鋼與防漏杯蓋設計，適合上課與通勤隨身攜帶。',
      },
      {
        name: '輕量機能後背包',
        imageUrl: 'https://placehold.co/400x260/EFECE6/C04A3A?text=Product+2',
        desc: '防潑水耐磨布料搭配減壓背帶，輕鬆收納筆電與原文書。',
      },
    ],
    eventBoothInfo: '活動兩日於光復校區「能量加值站」設有品牌互動攤位，現場追蹤官方 IG 即可兌換限量品牌貼紙與折價券。',
    links: {
      website: 'https://example.com',
      instagram: 'https://instagram.com',
      facebook: 'https://facebook.com',
      youtube: '',
      line: 'https://line.me',
      threads: '',
      tiktok: '',
    },
  },
  {
    name: '第二家冠名企業',
    tagline: '深耕教育科技，打造無界限學習體驗',
    logoUrl: 'https://upload.wikimedia.org/wikipedia/zh/7/7a/50_Lan_logo.png',
    hashtags: ['#數位學習', '#升學資源', '#AI輔助'],
    intro: '專注於提供高中生與大學生多元線上課程與職涯探索工具，協助學子發掘個人天賦與跨領域潛能。',
    products: [
      {
        name: '高中生選系與學習歷程探索平台',
        imageUrl: '',
        desc: '整合上百個大學學系介紹影片與學長姐經驗庫，免費開放高中職學生註冊使用。',
      },
    ],
    eventBoothInfo: '',
    links: {
      website: 'https://example.com',
      instagram: 'https://instagram.com',
      facebook: '',
      youtube: 'https://youtube.com',
      line: '',
      threads: 'https://threads.net',
      tiktok: '',
    },
  },
  {
    name: '台南在地飲品品牌',
    tagline: '',
    logoUrl: 'https://www.see-more.com.tw/archive/image/RWDfullscreen01711/logo.jpg',
    hashtags: ['#台南在地', '#能量補給'],
    intro: '嚴選台灣在地茶葉與天然食材，為參與成大單車節的同學與工作人員提供最清爽的能量補給。',
    products: [],
    eventBoothInfo: '單車節當日憑大會四折頁集章，可至服務台兌換限量飲品兌換券。',
    links: {
      website: '',
      instagram: 'https://instagram.com',
      facebook: 'https://facebook.com',
      youtube: '',
      line: '',
      threads: '',
      tiktok: '',
    },
  },
];

export default function SponsorsPage() {
  const [selectedSponsor, setSelectedSponsor] = useState<(typeof SPONSORS_LIST)[0] | null>(null);

  return (
    <main className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <h2 style={{ fontFamily: 'var(--font-serif)', color: '#1E3A5F', fontSize: '1.22rem', borderLeft: '4px solid #C04A3A', paddingLeft: 12 }}>
          冠名贊助廠商一覽
        </h2>
        <div style={{ fontSize: '0.84rem', color: '#858077', fontWeight: 500 }}>
          共 {SPONSORS_LIST.length} 家贊助夥伴（點擊查看詳情）
        </div>
      </div>

      <div className="logo-grid">
        {SPONSORS_LIST.map((s, idx) => (
          <div className="sponsor-card" key={idx} onClick={() => setSelectedSponsor(s)}>
            <div className="logo-box">
              <img src={s.logoUrl} alt={s.name} />
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, color: '#1E3A5F', fontSize: '1.1rem', marginBottom: 6 }}>
                {s.name}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#858077', fontWeight: 700 }}>點擊查看介紹 &rarr;</div>
            </div>
          </div>
        ))}
      </div>

      {/* 廠商詳情彈出視窗 */}
      {selectedSponsor && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setSelectedSponsor(null)}>
          <div className="modal-box" style={{ maxWidth: 760 }}>
            <div className="modal-header">
              <span>冠名贊助廠商｜品牌詳情</span>
              <button type="button" className="modal-close" onClick={() => setSelectedSponsor(null)}>
                &times;
              </button>
            </div>
            <div className="modal-content">
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, paddingBottom: 20, borderBottom: '1px solid #E2DDD5', marginBottom: 22, flexWrap: 'wrap' }}>
                <div style={{ width: 110, height: 76, border: '1px solid #E2DDD5', borderRadius: 10, padding: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FFF' }}>
                  <img src={selectedSponsor.logoUrl} alt={selectedSponsor.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                </div>
                <div>
                  <span style={{ display: 'inline-block', fontSize: '0.75rem', fontWeight: 700, color: '#C04A3A', background: '#F8E5E3', padding: '2px 10px', borderRadius: 4, marginBottom: 6 }}>
                    冠名贊助廠商
                  </span>
                  <h2 style={{ fontFamily: 'var(--font-serif)', color: '#1E3A5F', fontSize: '1.5rem' }}>{selectedSponsor.name}</h2>
                  {selectedSponsor.tagline && <div style={{ fontSize: '0.92rem', color: '#595650', marginTop: 4 }}>{selectedSponsor.tagline}</div>}
                </div>
              </div>

              {selectedSponsor.hashtags?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
                  {selectedSponsor.hashtags.map((t, i) => (
                    <span key={i} style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1E3A5F', background: '#EFECE6', padding: '4px 11px', borderRadius: 6 }}>
                      {t.startsWith('#') ? t : `#${t}`}
                    </span>
                  ))}
                </div>
              )}

              {selectedSponsor.intro && (
                <div style={{ marginBottom: 24 }}>
                  <h3 className="section-heading">品牌與企業介紹</h3>
                  <p style={{ whiteSpace: 'pre-line', lineHeight: 1.78 }}>{selectedSponsor.intro}</p>
                </div>
              )}

              {selectedSponsor.products?.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                  <h3 className="section-heading">精選商品與服務介紹</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, marginTop: 10 }}>
                    {selectedSponsor.products.map((p, i) => (
                      <div key={i} style={{ background: '#F6F4EF', border: '1px solid #E2DDD5', borderRadius: 10, overflow: 'hidden' }}>
                        {p.imageUrl && <img src={p.imageUrl} alt={p.name} style={{ width: '100%', height: 145, objectFit: 'cover' }} />}
                        <div style={{ padding: '14px 16px' }}>
                          <h4 style={{ fontSize: '0.98rem', color: '#1E3A5F', marginBottom: 4 }}>{p.name}</h4>
                          <p style={{ fontSize: '0.85rem', color: '#595650', lineHeight: 1.6 }}>{p.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedSponsor.eventBoothInfo && (
                <div style={{ background: '#FFF8F6', border: '1px solid #EBC3BD', borderLeft: '4px solid #C04A3A', borderRadius: 8, padding: '15px 18px', marginBottom: 24 }}>
                  <h3 style={{ color: '#C04A3A', fontSize: '0.98rem', marginBottom: 6 }}>單車節現場攤位與限定活動</h3>
                  <p style={{ fontSize: '0.9rem', whiteSpace: 'pre-line' }}>{selectedSponsor.eventBoothInfo}</p>
                </div>
              )}

              <div style={{ borderTop: '1px solid #E2DDD5', paddingTop: 18, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {selectedSponsor.links.website && (
                  <a className="btn btn-primary btn-sm" href={selectedSponsor.links.website} target="_blank" rel="noopener noreferrer">
                    官方網站 &rarr;
                  </a>
                )}
                {selectedSponsor.links.instagram && (
                  <a className="btn btn-outline btn-sm" href={selectedSponsor.links.instagram} target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                )}
                {selectedSponsor.links.facebook && (
                  <a className="btn btn-outline btn-sm" href={selectedSponsor.links.facebook} target="_blank" rel="noopener noreferrer">
                    Facebook 粉專
                  </a>
                )}
                {selectedSponsor.links.youtube && (
                  <a className="btn btn-outline btn-sm" href={selectedSponsor.links.youtube} target="_blank" rel="noopener noreferrer">
                    YouTube 頻道
                  </a>
                )}
                {selectedSponsor.links.line && (
                  <a className="btn btn-outline btn-sm" href={selectedSponsor.links.line} target="_blank" rel="noopener noreferrer">
                    LINE 官方帳號
                  </a>
                )}
                {selectedSponsor.links.threads && (
                  <a className="btn btn-outline btn-sm" href={selectedSponsor.links.threads} target="_blank" rel="noopener noreferrer">
                    Threads
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}