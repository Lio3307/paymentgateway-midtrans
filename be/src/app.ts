import express from 'express'
import { pool } from './config/database.ts'
import { randomUUID } from 'node:crypto'
import { snap } from './config/midtrans.ts'

export const app = express()

app.use(express.json())

type PaymentRequest = {
  ticketType?: unknown
  quantity?: unknown
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.get('/api/orders', async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM orders ORDER BY created_at DESC'
    )

    return res.status(200).json({
      data: result.rows,
    })
  } catch (error) {
    console.error(
      'Database query failed:',
      error instanceof Error ? error.message : 'Unknown error',
    )

    return res.status(500).json({
      message: 'Failed to retrieve orders',
    })
  }
})

const ticketPrices = {
  regular: 100000,
  vip: 250000,
}

app.post('/api/payments', async (req, res) => {
  const { ticketType, quantity }: PaymentRequest = req.body ?? {}

  if (ticketType !== 'regular' && ticketType !== 'vip') {
    return res.status(400).json({
      message: 'Invalid ticket type',
    })
  }

  if (
    typeof quantity !== 'number' ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 5
  ) {
    return res.status(400).json({
      message: 'Quantity must be between 1 and 5',
    })
  }

  const unitPrice = ticketPrices[ticketType]
  const totalPrice = unitPrice * quantity

  const orderId = `ORDER-${randomUUID()}`

  const parameter = {
    transaction_details: {
      order_id: orderId,
      gross_amount: totalPrice,
    },
  callbacks: {
    finish: 'http://127.0.0.1:5173/payment/success',
    error: 'http://127.0.0.1:5173/payment/error',
  },
  }

  try {
    const transaction = await snap.createTransaction(parameter)

    return res.status(201).json({
      orderId,
      totalPrice,
      paymentUrl: transaction.redirect_url,
    })
  } catch (error) {
    // The SDK's raw error can contain authentication details.
    const status =
      error instanceof Error && 'httpStatusCode' in error
        ? Number(error.httpStatusCode)
        : 0
    console.error('Midtrans checkout failed', status || 'no HTTP status')

    if (status === 403) {
      return res.status(502).json({
        message: 'Midtrans denied access (403). Check Snap Checkout write permission on the Sandbox Server Key.',
      })
    }

    if (status === 401) {
      return res.status(502).json({
        message: 'Midtrans authentication failed (401). Check the Sandbox Server Key.',
      })
    }

    return res.status(502).json({
      message: 'Midtrans checkout failed. Check the backend terminal for the status.',
    })
  }
})

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' })
})
