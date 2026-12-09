import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request) {
  try {
    // 1. 檢查請求是否附帶登入 Token
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: '未登入，拒絕發送通知信' }, { status: 401 });
    }

    // 2. 向 Supabase 驗證此 Token 是否為真實有效的使用者
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json({ error: '登入憑證無效或已過期' }, { status: 401 });
    }

    // 3. 驗證通過，帶上 GAS 規定的 action 與 mailSecret 轉發寄信
    const body = await request.json();
    const gasUrl = process.env.GAS_MAIL_WEBHOOK_URL;
    const secretToken = process.env.GAS_MAIL_SECRET;

    if (!gasUrl || !secretToken) {
      return NextResponse.json(
        { error: '伺服器缺少 GAS_MAIL_WEBHOOK_URL 或 GAS_MAIL_SECRET 環境變數' },
        { status: 500 }
      );
    }

    const res = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'sendMailFromNext',
        mailSecret: secretToken,
        ...body,
      }),
    });

    const rawText = await res.text();
    try {
      const data = JSON.parse(rawText);
      return NextResponse.json(data);
    } catch {
      return NextResponse.json(
        { error: 'GAS 回傳非 JSON 格式', detail: rawText.slice(0, 300) },
        { status: 502 }
      );
    }
  } catch (err) {
    return NextResponse.json(
      { error: '寄信轉發失敗', detail: err?.message || String(err) },
      { status: 500 }
    );
  }
}