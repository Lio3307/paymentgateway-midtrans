// Express should validate the ticket and quantity, then calculate the price itself.
export async function createPayment(ticketType: string, quantity: number) {
  const response = await fetch('/api/payments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ticketType, quantity }),
    signal: AbortSignal.timeout(15000),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    if (typeof error?.message === 'string') {
      throw new Error(error.message)
    }
    throw new Error(
      `Checkout request failed (HTTP ${response.status}). Check Express on port 3000 and POST /api/payments.`,
    )
  }

  const data = await response.json()
  const url = typeof data?.paymentUrl === 'string' && URL.parse(data.paymentUrl)
  if (
    !url ||
    url.origin !== 'https://app.sandbox.midtrans.com' ||
    !url.pathname.startsWith('/snap/')
  ) {
    throw new Error('Expected a Midtrans Sandbox checkout URL in paymentUrl.')
  }
  return url.href
}
