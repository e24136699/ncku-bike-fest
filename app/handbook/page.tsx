import React from 'react';

const COLLEGES = [
  { name: '文學院', depts: '中文系、外文系、歷史系、台文系' },
  { name: '理學院', depts: '數學系、物理系、化學系、地科系、光電系' },
  { name: '工學院', depts: '機械系、化工系、資源系、材料系、土木系、水利系、工科系、系統系、航太系、環工系、測量系、醫工系' },
  { name: '管理學院', depts: '會計系、統計系、工資系、企管系、交管系' },
  { name: '醫學院', depts: '醫學系、牙醫系、藥學系、護理系、醫技系、物治系、職治系、公衛系' },
  { name: '社會科學院', depts: '法律系、政治系、經濟系、心理系' },
  { name: '電機資訊學院', depts: '電機系、資訊系' },
  { name: '規劃與設計學院', depts: '建築系、都計系、工設系' },
  { name: '生物科學與科技學院', depts: '生科系、生技系' },
];

export default function HandbookPage() {
  return (
    <main className="container" style={{ paddingTop: 36 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: 'var(--terracotta-accent)', fontWeight: 700, letterSpacing: '0.1em' }}>
            DEPARTMENT HANDBOOK
          </div>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', color: 'var(--navy-primary)' }}>
            2027 成大單車節｜科系手冊總覽
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
            彙整國立成功大學九大學院學系特色、課程地圖與學長姐經驗分享。
          </p>
        </div>
        {/* 日後可將 href 換成你們科系手冊的 Google Drive 雲端 PDF 連結 */}
        <a
          href="https://sites.google.com/gs.ncku.edu.tw/ncku20thbikefest/%E7%A7%91%E7%B3%BB%E6%89%8B%E5%86%8A"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
          style={{ textDecoration: 'none' }}
        >
          開啟完整版科系手冊雲端連結 ↗
        </a>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18 }}>
        {COLLEGES.map((col) => (
          <div key={col.name} style={{ background: '#FFF', border: '1px solid var(--border-light)', borderRadius: 10, padding: 22 }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--navy-primary)', fontSize: '1.15rem', marginBottom: 8 }}>
              {col.name}
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{col.depts}</p>
          </div>
        ))}
      </div>
    </main>
  );
}