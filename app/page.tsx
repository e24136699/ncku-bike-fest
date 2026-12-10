'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

const INTRO_CONFIG = {
  slogan: '「二十載軌跡，載著青春駛向你的未來座標。」',
  bannerSlides: [
    {
      imageUrl: 'https://lh3.googleusercontent.com/d/1NeGXr3k_3D545qTreb7N8NEmV_PVU8_M',
      caption: '',
    },
    {
      imageUrl: 'https://pimg.1px.tw/rainsru/1651380475-2053519686-g.png',
      caption: '歷屆活動紀錄｜科系帳篷博覽會，學長姐一對一解答升學疑惑',
    },
    {
      imageUrl: 'https://pimg.1px.tw/rainsru/1651380476-769558818-g.png',
      caption: '歷屆活動紀錄｜教授升學講座與深入系館實作體驗',
    },
  ],
  overviewParagraphs: [
    '「成大單車節」是由國立成功大學學生自主籌辦的全國最大規模大學科系博覽會。自創辦以來，我們每年在春暖花開的三月敞開校園大門，邀請來自全台各地的高中職學生走進成大，透過學長姐的第一手經驗分享與沉浸式體驗，打破升學資訊落差，每年吸引超過兩萬名師生與家長共襄盛舉。',
    '邁入第二十屆里程碑，我們以「單車二十」為題，集結校內 45 個學系與十大專業學院的資源，規劃一對一科系帳篷諮詢、深入系館實作體驗、教授與學長姐升學講座、學習歷程靜態展、校園實境解謎、沉浸式劇場及脫口秀等多元專案，從不同面向陪你釐清選系疑問，在升學迷霧中找到屬於自己的方向。',
    '不管你現在已經有明確的目標科系，還是對未來仍感到有些迷惘，這兩天都歡迎走進台南、走進成大。讓我們陪你一起把對大學的想像變成具體的畫面，在探索中找到前進的勇氣。',
  ],
  pillars: [
    {
      tag: 'EXPLORE MAJORS',
      title: '45 學系帳篷與深入系館體驗',
      desc: '從科系帳篷一對一諮詢到實際走進系館實驗室與實作工作坊，直接與各系學長姐對話，了解真實課程與未來出路。',
    },
    {
      tag: 'ADMISSION GUIDANCE',
      title: '升學策略、學習歷程與教授座談',
      desc: '公開展示學長姐備審與學習歷程範本，並邀請各學院教授與學長姐解析審查重點與面試心法，精準掌握升學準備方向。',
    },
    {
      tag: 'CAMPUS EXPERIENCE',
      title: '沉浸式劇場、實境解謎與校園體驗',
      desc: '結合探討大學生活抉擇的沉浸式劇場、穿梭光復校區的校園實境 RPG 與脫口秀，親身感受成大的自由學風。',
    },
  ],
  timeAndPlace: [
    {
      label: '活動舉辦日期與時間',
      value: '2027 年 3 月 6 日（六）– 3 月 7 日（日）',
      note: '每日 09:00 – 17:00（各預約制場次時間請參閱活動總覽）',
      isAccent: true,
    },
    {
      label: '活動主場地與報到服務台',
      value: '國立成功大學 光復校區（台南市東區大學路 1 號）',
      note: '主舞台與科系帳篷位於雲平大道及榕園；總服務台設於學生活動中心前廣場',
      isAccent: false,
    },
  ],
  mapSection: {
    description: '活動範圍涵蓋光復校區雲平大道、榕園、學生活動中心、國際會議廳及各系館，建議提前儲存地圖方便當天移動。',
    mapImageUrl: 'https://lh3.googleusercontent.com/d/1VSnBCu-eB9hWUOP9iCqstT5D6R2vOzww',
    googleMapLink: 'https://maps.app.goo.gl/R5PEFV7RcynJcsym6',
  },
  transportModes: [
    {
      mode: '搭乘台鐵（最推薦）',
      heading: '搭乘火車至「台南火車站」後站出口',
      steps: [
        '搭乘台鐵各級列車抵達「台南站」後，請走「後站出口」（大學路方向，切勿走前站）。',
        '出後站後正前方即為國立成功大學「大學路」，沿大學路直行約 3～5 分鐘，左手邊即可抵達光復校區大門。',
        '進校門後沿指標步行約 2 分鐘即可抵達雲平大道與總服務台。',
      ],
    },
    {
      mode: '搭乘高鐵',
      heading: '抵達「高鐵台南站」後轉乘台鐵沙崙線',
      steps: [
        '抵達高鐵台南站後，依照站內指標步行至連通的台鐵「沙崙站」（約 3 分鐘）。',
        '搭乘台鐵區間車（沙崙線）往台南／善化方向，車程約 22 分鐘即可抵達「台南火車站」。',
        '於台南火車站「後站」出站，步行約 5 分鐘即達光復校區。',
      ],
    },
    {
      mode: '搭乘國道客運 / 市區公車',
      heading: '客運轉運站與成大周邊公車站牌',
      steps: [
        '國道客運（統聯、和欣、國光）：搭乘至「台南轉運站」（公園路）下車，可轉乘台南市區公車（0左、6、70路）或騎乘 YouBike 2.0 約 10 分鐘抵達光復校區。',
        '市區公車：可搭乘 2、5、6、70、77 路公車至「成大醫院」或「小東路／勝利路」站下車步行入校。',
      ],
    },
    {
      mode: '自行開車 / 騎乘機車',
      heading: '國道交流道指引與校外停車資訊',
      steps: [
        '國道一號（中山高）：下「大灣交流道」或「仁德交流道」，往台南市區方向沿小東路或東門路直行，轉入勝利路或大學路即可抵達。',
        '汽車停車建議：活動期間校園不開放外車進入，建議停放於「大學路地下停車場」、「成大醫院周邊收費停車場」或「台南後火車站停車場」。',
        '機車停車建議：大學路、勝利路與長榮路沿線皆設有機車收費停車格，請依規定停放。',
      ],
    },
  ],
};

export default function AboutPage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [transIdx, setTransIdx] = useState(0);
  const [showMapModal, setShowMapModal] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const slides = INTRO_CONFIG.bannerSlides;

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const currentTrans = INTRO_CONFIG.transportModes[transIdx];

  return (
    <main className="page-container">
      {/* 1. 主視覺輪播與活動大綱 */}
      <section className="editorial-section">
        <div
          className="carousel-wrapper"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return;
            const diff = touchStartX - e.changedTouches[0].clientX;
            if (diff > 40) setSlideIdx((slideIdx + 1) % slides.length);
            if (diff < -40) setSlideIdx((slideIdx - 1 + slides.length) % slides.length);
            setTouchStartX(null);
          }}
        >
          <div className="carousel-track" style={{ transform: `translateX(-${slideIdx * 100}%)` }}>
            {slides.map((s, idx) => (
              <div className="carousel-slide" key={idx}>
                <img src={s.imageUrl} referrerPolicy="no-referrer" alt={s.caption || '成大單車節主視覺'} />
                {s.caption && <div className="carousel-caption">{s.caption}</div>}
              </div>
            ))}
          </div>
          {slides.length > 1 && (
            <>
              <button
                type="button"
                className="carousel-btn prev"
                onClick={() => setSlideIdx((slideIdx - 1 + slides.length) % slides.length)}
                aria-label="上一張"
              >
                &#10094;
              </button>
              <button
                type="button"
                className="carousel-btn next"
                onClick={() => setSlideIdx((slideIdx + 1) % slides.length)}
                aria-label="下一張"
              >
                &#10095;
              </button>
              <div className="carousel-dots">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`carousel-dot ${idx === slideIdx ? 'active' : ''}`}
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`第 ${idx + 1} 張`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <h2 className="sec-title">活動緣起與二十週年願景</h2>
        <p style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, color: '#C04A3A', fontSize: '1.12rem', marginBottom: 16 }}>
          {INTRO_CONFIG.slogan}
        </p>
        <div className="overview-text">
          {INTRO_CONFIG.overviewParagraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
        </div>

        <div className="pillar-grid">
          {INTRO_CONFIG.pillars.map((p, idx) => (
            <div className="pillar-item" key={idx}>
              <div className="pillar-tag">{p.tag}</div>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. 活動時間、地點與現場地圖 */}
      <section className="editorial-section">
        <h2 className="sec-title">活動時間、地點與現場地圖</h2>
        <div className="info-grid">
          {INTRO_CONFIG.timeAndPlace.map((info, idx) => (
            <div className={`info-box ${info.isAccent ? 'accent-border' : ''}`} key={idx}>
              <div className="info-label">{info.label}</div>
              <div className="info-val">{info.value}</div>
              <div className="info-note">{info.note}</div>
            </div>
          ))}
        </div>
        <p className="sec-sub">{INTRO_CONFIG.mapSection.description}</p>
        <div className="map-frame">
          <img
            src={INTRO_CONFIG.mapSection.mapImageUrl}
            referrerPolicy="no-referrer"
            alt="活動現場地圖"
            onClick={() => setShowMapModal(true)}
          />
          <div className="map-actions">
            <button type="button" className="btn-map" onClick={() => setShowMapModal(true)}>
              放大檢視完整地圖
            </button>
            <a
              className="btn-map primary"
              href={INTRO_CONFIG.mapSection.googleMapLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              開啟 Google Maps 導航
            </a>
          </div>
        </div>
      </section>

      {/* 3. 抵達成功大學交通方式 */}
      <section className="editorial-section" style={{ borderBottom: 'none', marginBottom: 0, paddingBottom: 0 }}>
        <h2 className="sec-title">如何抵達國立成功大學？</h2>
        <p className="sec-sub">點擊下方交通工具切換詳細路線說明：</p>
        <div className="trans-tabs">
          {INTRO_CONFIG.transportModes.map((m, idx) => (
            <button
              key={m.mode}
              type="button"
              className={`trans-tab ${idx === transIdx ? 'active' : ''}`}
              onClick={() => setTransIdx(idx)}
            >
              {m.mode}
            </button>
          ))}
        </div>
        <div className="trans-panel">
          <h3>{currentTrans.heading}</h3>
          <ul className="trans-steps">
            {currentTrans.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. 底部前往報名引導 */}
      <div className="bottom-cta">
        <div>
          <h2>準備好探索成大了嗎？</h2>
          <p>立即預約你的專屬單車節行程。</p>
        </div>
        <Link href="/register" className="btn-cta-accent">
          前往活動總覽與報名 &rarr;
        </Link>
      </div>

      {/* 地圖放大檢視對話框 */}
      {showMapModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowMapModal(false)}>
          <div className="modal-box" style={{ maxWidth: 980 }}>
            <div className="modal-header">
              <span>現場展區與服務台配置地圖（可滾輪或雙指縮放檢視）</span>
              <button type="button" className="modal-close" onClick={() => setShowMapModal(false)}>
                &times;
              </button>
            </div>
            <div style={{ padding: 16, background: '#F6F4EF', textAlign: 'center', overflowX: 'auto' }}>
              <img
                src={INTRO_CONFIG.mapSection.mapImageUrl}
                referrerPolicy="no-referrer"
                alt="放大檢視活動現場地圖"
                style={{ width: '100%', height: 'auto', borderRadius: 6, display: 'block' }}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}