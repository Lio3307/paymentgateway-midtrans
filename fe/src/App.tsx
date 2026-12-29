import { useRef, useState } from 'react'
import { createPayment } from './payment'

const tickets = [
  { id: 'regular', name: 'General Admission', price: 100000 },
  { id: 'vip', name: 'VIP Pass', price: 250000 },
]
const rupiah = (amount: number) => 'Rp' + amount.toLocaleString('id-ID')

const paths = {
  calendar: 'M4 5h16v16H4z M8 3v4m8-4v4M4 10h16',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.3',
  close: 'M6 6l12 12M18 6 6 18',
  minus: 'M6 12h12',
  plus: 'M6 12h12M12 6v12',
}
function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      width="1.2em"
      height="1.2em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}

function Ticket({ name }: { name: string }) {
  return (
    <article className="ticket overflow-hidden rounded-3xl">
      <div className="aspect-[500/410] bg-[url(/sunset.svg)] bg-cover bg-center pt-[7%] text-center text-white [container-type:inline-size]">
        <p className="text-[2.7cqw] font-bold tracking-[.28em] uppercase">
          Bali Music Festival
        </p>
        <h2 className="mt-[4%] font-display text-[15.8cqw] leading-[.84] font-black tracking-[-.065em] uppercase">
          Sunset
          <br />
          Sessions
        </h2>
      </div>
      <div className="ticket-details grid gap-3 bg-white px-7 py-6 font-medium max-sm:text-sm">
        <p className="flex items-center gap-3">
          <span className="text-brand">
            <Icon name="calendar" />
          </span>
          Sat, 21 Aug 2027 · 5 PM WITA
        </p>
        <p className="flex items-center gap-3">
          <span className="text-brand">
            <Icon name="pin" />
          </span>
          Echo Beach, Canggu, Bali
        </p>
      </div>
      <div className="stub bg-white px-5">
        <div className="flex items-center justify-between gap-2 border-t-2 border-dashed border-line px-2 py-5">
          <span className="text-sm font-bold">{name}</span>
          <div className="barcode h-8 w-2/5" aria-hidden="true" />
        </div>
      </div>
    </article>
  )
}

const primary =
  'flex w-full items-center justify-center gap-3 rounded-xl bg-brand p-4 font-bold text-white transition-colors enabled:hover:bg-violet-800'
export default function App() {
  const [ticket, setTicket] = useState(tickets[0])
  const [quantity, setQuantity] = useState(1)
  const [sandbox, setSandbox] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [screen, setScreen] = useState<'guide' | 'demo' | 'success' | 'failed'>(
    'guide',
  )
  const dialog = useRef<HTMLDialogElement>(null)
  const total = rupiah(ticket.price * quantity)

  function show(view: typeof screen) {
    setScreen(view)
    dialog.current?.showModal()
  }

  async function checkout() {
    if (!sandbox) return show('demo')
    setBusy(true)
    setError('')
    try {
      const url = await createPayment(ticket.id, quantity)
      window.location.assign(url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to open checkout.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-5 py-5 sm:px-10">
          <div className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
            <img width="36" height="36" src="/ticket.svg" alt="" />
            Tixwave
          </div>
          <button
            onClick={() => show('guide')}
            className="flex items-center gap-2 text-sm font-semibold hover:text-brand"
          >
            <Icon name="info" />
            How it works
          </button>
        </div>
      </header>
      <main className="mx-auto grid max-w-[1020px] items-center gap-9 px-5 py-8 sm:px-10 md:grid-cols-[.95fr_1.05fr] md:gap-12 md:py-14 lg:gap-22 lg:py-18">
        <Ticket name={ticket.name} />
        <section>
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-[42px]">
            Checkout
          </h1>
          <div
            role="group"
            aria-label="Payment mode"
            className="mt-5 flex rounded-xl bg-[#eae9f2] p-1 text-sm font-bold text-muted"
          >
            {['Local demo', 'Midtrans Sandbox'].map((label, i) => (
              <button
                key={label}
                disabled={busy}
                aria-pressed={sandbox === Boolean(i)}
                onClick={() => {
                  setSandbox(Boolean(i))
                  setError('')
                }}
                className="flex flex-1 items-center justify-center rounded-lg py-2.5 aria-pressed:bg-white aria-pressed:text-brand aria-pressed:shadow-sm"
              >
                {label}
              </button>
            ))}
          </div>
          <fieldset disabled={busy} className="mt-7 grid gap-3">
            <legend className="mb-3 font-bold">Ticket type</legend>
            {tickets.map((option) => (
              <label
                key={option.id}
                className="flex items-center gap-3 rounded-xl border border-line bg-white p-4 text-sm font-semibold has-checked:border-brand has-checked:bg-[#f1eeff] has-checked:ring-1 has-checked:ring-brand sm:text-base"
              >
                <input
                  type="radio"
                  name="ticket"
                  className="size-5 accent-brand"
                  checked={ticket.id === option.id}
                  onChange={() => setTicket(option)}
                />
                {option.name}
                <span className="ml-auto font-bold">
                  {rupiah(option.price)}
                </span>
              </label>
            ))}
          </fieldset>
          <div className="my-6 flex items-center justify-between">
            <span className="font-bold">Quantity</span>
            <div className="flex items-center rounded-xl border border-line bg-white">
              <button
                disabled={busy || quantity === 1}
                aria-label="Remove ticket"
                className="grid size-11 place-items-center hover:text-brand"
                onClick={() => setQuantity(quantity - 1)}
              >
                <Icon name="minus" />
              </button>
              <span className="w-8 text-center font-bold">{quantity}</span>
              <button
                disabled={busy || quantity === 5}
                aria-label="Add ticket"
                className="grid size-11 place-items-center hover:text-brand"
                onClick={() => setQuantity(quantity + 1)}
              >
                <Icon name="plus" />
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-line py-6 font-bold">
            <span>
              Total{' '}
              <span className="text-sm font-normal text-muted">
                ({quantity} ticket{quantity > 1 && 's'})
              </span>
            </span>
            <output className="text-2xl tracking-tight">{total}</output>
          </div>
          <button
            disabled={busy}
            aria-busy={busy}
            className={primary}
            onClick={checkout}
          >
            {busy
              ? 'Opening checkout…'
              : sandbox
                ? 'Pay with Midtrans'
                : 'Simulate payment'}
            {busy ? (
              <span className="size-5 motion-safe:animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <Icon name="arrow" />
            )}
          </button>
          {error && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {error}
            </p>
          )}
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted">
            <Icon name="lock" />
            {sandbox
              ? 'Midtrans Sandbox · No real charges'
              : 'Local simulation · No money moves'}
          </p>
        </section>
      </main>
      <dialog
        ref={dialog}
        aria-labelledby="heading"
        className="m-auto w-[min(92%,440px)] rounded-3xl p-7 text-ink backdrop:bg-ink/45"
      >
        <button
          className="absolute top-5 right-5 p-2"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <Icon name="close" />
        </button>
        <h2 id="heading" className="mb-5 pr-9 text-2xl font-bold">
          {
            {
              guide: 'How it works',
              demo: 'Simulate payment',
              success: 'Demo payment successful',
              failed: 'Demo payment failed',
            }[screen]
          }
        </h2>
        {screen === 'guide' ? (
          <div className="space-y-4">
            <p>
              <b>Local demo</b> lets you choose the outcome in your browser. No
              order is saved.
            </p>
            <p>
              <b>Midtrans Sandbox</b> sends this request to your Express
              backend.
            </p>
            <pre className="rounded-xl bg-violet-50 p-4 text-sm">
              POST /api/payments{'\n'}
              {JSON.stringify({ ticketType: ticket.id, quantity }, null, 2)}
            </pre>
            <p>
              Express calculates the price and requests a Snap checkout from
              Midtrans. React opens the returned <code>paymentUrl</code>.
            </p>
            <p>
              Only mark an order paid after the backend verifies its status with
              Midtrans.
            </p>
          </div>
        ) : (
          <>
            <p>
              {quantity} × {ticket.name} · {total}
            </p>
            <p className="my-5 text-sm text-muted">
              Browser demo only. No payment or ticket was created.
            </p>
            {screen === 'demo' ? (
              <>
                <button
                  className={primary}
                  onClick={() => setScreen('success')}
                >
                  Simulate success
                </button>
                <button
                  className="mt-3 w-full rounded-xl border border-line p-3 font-semibold"
                  onClick={() => setScreen('failed')}
                >
                  Simulate failure
                </button>
              </>
            ) : (
              <button
                className={primary}
                onClick={() => dialog.current?.close()}
              >
                Back to checkout
              </button>
            )}
          </>
        )}
      </dialog>
    </>
  )
}
