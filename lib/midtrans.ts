// Midtrans configuration and utilities
// Install: npm install midtrans-client
//
// ENVIRONMENT VARIABLES REQUIRED:
// For Sandbox (Development/Testing):
//   MIDTRANS_IS_PRODUCTION=false (or leave unset)
//   NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION=false (or leave unset)
//   MIDTRANS_SERVER_KEY=REMOVED
//   NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=your-sandbox-client-key (from Midtrans dashboard)
//
// For Production:
//   MIDTRANS_IS_PRODUCTION=true
//   NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION=true
//   MIDTRANS_SERVER_KEY=REMOVED
//   NEXT_PUBLIC_MIDTRANS_CLIENT_KEY=your-production-client-key

const midtransClient = require('midtrans-client');

// Determine if we're in production mode (defaults to sandbox/false if not explicitly 'true')
const isProduction = process.env.MIDTRANS_IS_PRODUCTION === 'true';

// Validate required environment variables
if (!process.env.MIDTRANS_SERVER_KEY) {
  console.warn('⚠️ MIDTRANS_SERVER_KEY is not set. Payment functionality will not work.');
}

if (!process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY) {
  console.warn('⚠️ NEXT_PUBLIC_MIDTRANS_CLIENT_KEY is not set. Payment functionality will not work.');
}

// Create Snap API instance (SERVER-SIDE ONLY - NO CLIENT KEY!)
// Client key should NEVER be used in server-side code
export const snap = new midtransClient.Snap({
  isProduction: isProduction,
  serverKey: process.env.MIDTRANS_SERVER_KEY || '',
  // NOTE: clientKey is NOT needed for server-side Snap instance
  // Client key is only used in frontend JavaScript
});

// Create Core API instance (SERVER-SIDE ONLY - NO CLIENT KEY!)
export const core = new midtransClient.CoreApi({
  isProduction: isProduction,
  serverKey: process.env.MIDTRANS_SERVER_KEY || '',
  // NOTE: clientKey is NOT needed for server-side Core API instance
});

// Transaction interface
export interface MidtransTransaction {
  transaction_id: string;
  order_id: string;
  gross_amount: number;
  payment_type: string;
  transaction_status: string;
  fraud_status: string;
  transaction_time: string;
  customer_details: {
    first_name: string;
    email: string;
    phone?: string;
  };
  item_details: Array<{
    id: string;
    price: number;
    quantity: number;
    name: string;
  }>;
}

// Create transaction
export async function createTransaction(params: {
  orderId: string;
  grossAmount: number;
  customerDetails: {
    firstName: string;
    email: string;
    phone?: string;
  };
  itemDetails: Array<{
    id: string;
    price: number;
    quantity: number;
    name: string;
  }>;
}) {
  try {
    const parameter = {
      transaction_details: {
        order_id: params.orderId,
        gross_amount: params.grossAmount,
      },
      customer_details: {
        first_name: params.customerDetails.firstName,
        email: params.customerDetails.email,
        phone: params.customerDetails.phone,
      },
      item_details: params.itemDetails,
      enabled_payments: [
        'credit_card',
        'mandiri_clickpay',
        'cimb_clicks',
        'bca_klikbca',
        'bca_klikpay',
        'bri_epay',
        'echannel',
        'permata_va',
        'bca_va',
        'bni_va',
        'bri_va',
        'other_va',
        'gopay',
        'indomaret',
        'alfamart',
        'danamon_online',
        'akulaku',
        'shopeepay',
        'qris',
      ],
      credit_card: {
        secure: true,
      },
      callbacks: {
        finish: `${process.env.NEXT_PUBLIC_SITE_URL}/payment/finish`,
        error: `${process.env.NEXT_PUBLIC_SITE_URL}/payment/error`,
        pending: `${process.env.NEXT_PUBLIC_SITE_URL}/payment/pending`,
      },
    };

    const transaction = await snap.createTransaction(parameter);
    return {
      token: transaction.token,
      redirect_url: transaction.redirect_url,
    };
  } catch (error) {
    console.error('Midtrans create transaction error:', error);
    throw error;
  }
}

// Get transaction status
export async function getTransactionStatus(orderId: string) {
  try {
    const statusResponse = await snap.transaction.status(orderId);
    return statusResponse;
  } catch (error) {
    console.error('Midtrans get status error:', error);
    throw error;
  }
}

// Cancel transaction
export async function cancelTransaction(orderId: string) {
  try {
    const cancelResponse = await core.transaction.cancel(orderId);
    return cancelResponse;
  } catch (error) {
    console.error('Midtrans cancel error:', error);
    throw error;
  }
}

// Approve transaction (for testing)
export async function approveTransaction(orderId: string) {
  try {
    const approveResponse = await core.transaction.approve(orderId);
    return approveResponse;
  } catch (error) {
    console.error('Midtrans approve error:', error);
    throw error;
  }
}

// Verify notification signature
export function verifySignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  signatureKey: string
): boolean {
  const crypto = require('crypto');
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  
  const hash = crypto
    .createHash('sha512')
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest('hex');
  
  return hash === signatureKey;
}

// Map Midtrans status to our status
export function mapTransactionStatus(midtransStatus: string): 'pending' | 'completed' | 'failed' {
  switch (midtransStatus) {
    case 'capture':
    case 'settlement':
      return 'completed';
    case 'pending':
      return 'pending';
    case 'deny':
    case 'expire':
    case 'cancel':
      return 'failed';
    default:
      return 'pending';
  }
}