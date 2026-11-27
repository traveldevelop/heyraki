import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

// Pre-configured PayHere Sandbox Dummy Credentials for immediate testing
const DEFAULT_SANDBOX_MERCHANT_ID = process.env.PAYHERE_MERCHANT_ID || '1211149';
const DEFAULT_SANDBOX_MERCHANT_SECRET =
  process.env.PAYHERE_MERCHANT_SECRET || 'MjI1NDI4MDE5MzE4NjI5NDc1MjAxMjc4NDUzMTI0MjA0Nzg5NjE=';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      order_id,
      amount,
      currency = 'LKR',
      merchant_id = DEFAULT_SANDBOX_MERCHANT_ID,
      merchant_secret = DEFAULT_SANDBOX_MERCHANT_SECRET,
    } = body;

    if (!order_id || amount === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields: order_id and amount' },
        { status: 400 }
      );
    }

    const formattedAmount = Number(amount).toFixed(2);
    const hashedSecret = crypto
      .createHash('md5')
      .update(String(merchant_secret))
      .digest('hex')
      .toUpperCase();

    const rawString = `${merchant_id}${order_id}${formattedAmount}${currency}${hashedSecret}`;
    const hash = crypto
      .createHash('md5')
      .update(rawString)
      .digest('hex')
      .toUpperCase();

    return NextResponse.json({
      merchant_id,
      order_id,
      amount: formattedAmount,
      currency,
      hash,
      sandbox: true,
      checkout_url: 'https://sandbox.payhere.lk/pay/checkout',
      generated_at: new Date().toISOString(),
    });
  } catch (error) {
    console.error('PayHere hash generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate PayHere security hash' },
      { status: 500 }
    );
  }
}
