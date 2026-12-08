import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const gasUrl = process.env.GAS_MAIL_WEBHOOK_URL;
    const mailSecret = process.env.GAS_MAIL_SECRET;

    if (!gasUrl || !mailSecret) {
      return NextResponse.json({ status: 'skipped', message: '未設定 GAS 寄信環境變數' });
    }

    const res = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'sendMailFromNext',
        mailSecret,
        ...body,
      }),
    });

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('呼叫 GAS 寄信失敗:', error);
    return NextResponse.json({ status: 'error', message: '寄信排程異常' }, { status: 500 });
  }
}