'use client';

import React, { useState } from 'react';

// =========================================================================
// 【工作人員編輯區】複製一個 { ... } 區塊貼上即可新增問題，分類會自動產生按鈕！
// =========================================================================
const FAQ_LIST = [
  {
    category: '報名相關',
    q: '參加成大單車節需要報名費嗎？',
    a: '成大單車節所有展覽、講座與體驗活動皆為完全免費！部分場次因空間限制需提前線上預約名額，其餘「開放式活動」皆可直接自由入場。',
  },
  {
    category: '報名相關',
    q: '報名成功後如何查詢或取消預約？',
    a: '請使用原報名時的 Google 帳號登入網站，點擊右上角的「查詢 / 取消我的報名」按鈕，即可檢視所有已預約場次或線上辦理取消。',
  },
  {
    category: '參加資格',
    q: '不是高中生（例如國中生、家長或一般民眾）可以參加嗎？',
    a: '非常歡迎！活動主要針對高中職學生規劃升學與科系探索內容，同時也歡迎家長陪同參與。若家長需替多位孩子報名同一場次，可使用同一組 Google 帳號在系統中分別登記名額。',
  },
  {
    category: '交通指引',
    q: '活動當天如何前往國立成功大學？',
    a: '搭乘台鐵至「台南火車站」後站出口步行約 5 分鐘即可抵達光復校區；若搭乘高鐵至「高鐵台南站」，可轉乘台鐵沙崙線至台南火車站後站。',
  },
];

export default function FaqPage() {
  const [currentCat, setCurrentCat] = useState('全部');
  const cats = ['全部', ...Array.from(new Set(FAQ_LIST.map((item) => item.category)))];
  const filtered = currentCat === '全部' ? FAQ_LIST : FAQ_LIST.filter((x) => x.category === currentCat);

  return (
    <main className="page-container">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div className="trans-tabs" style={{ marginBottom: 0 }}>
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              className={`trans-tab ${c === currentCat ? 'active' : ''}`}
              onClick={() => setCurrentCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div style={{ fontSize: '0.84rem', color: '#858077', fontWeight: 500 }}>
          共 {filtered.length} 則問題
        </div>
      </div>

      <div>
        {filtered.map((item, idx) => (
          <details className="faq-details" key={`${currentCat}_${idx}`} open={idx === 0}>
            <summary>
              <span>
                <span className="cat-badge">{item.category}</span>
                {item.q}
              </span>
            </summary>
            <div className="faq-ans">{item.a}</div>
          </details>
        ))}
      </div>
    </main>
  );
}