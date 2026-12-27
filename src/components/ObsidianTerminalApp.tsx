import { Activity, ArrowDown, ArrowUp, CheckCircle2, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import styles from './ObsidianTerminalDemo.module.scss';

type Pair = 'BTC/USDT' | 'ETH/USDT' | 'SOL/USDT';
type Side = 'buy' | 'sell';
type OrderType = 'limit' | 'market';

interface PairConfig {
  base: string;
  price: number;
  change24h: number;
  vol24h: string;
  step: number;
  history: number[];
}

interface PlacedOrder {
  id: string;
  pair: Pair;
  side: Side;
  type: OrderType;
  price: number;
  amount: number;
  total: number;
  status: 'Filled' | 'Open';
  time: string;
}

const PAIRS: Record<Pair, PairConfig> = {
  'BTC/USDT': {
    base: 'BTC',
    price: 96420.5,
    change24h: 3.42,
    vol24h: '$1.84B',
    step: 12.5,
    history: [93100, 93840, 93520, 94290, 94810, 94600, 95320, 95910, 95680, 96150, 96420],
  },
  'ETH/USDT': {
    base: 'ETH',
    price: 3482.2,
    change24h: 2.18,
    vol24h: '$842M',
    step: 1.4,
    history: [3380, 3402, 3395, 3420, 3412, 3445, 3438, 3460, 3452, 3474, 3482],
  },
  'SOL/USDT': {
    base: 'SOL',
    price: 214.85,
    change24h: -1.14,
    vol24h: '$490M',
    step: 0.25,
    history: [219.2, 218.5, 217.9, 218.4, 216.8, 216.1, 215.4, 216.2, 215.1, 214.6, 214.85],
  },
};

export function ObsidianTerminalDemo() {
  const [pair, setPair] = useState<Pair>('BTC/USDT');
  const [tickDelta, setTickDelta] = useState(0);
  const [side, setSide] = useState<Side>('buy');
  const [orderType, setOrderType] = useState<OrderType>('limit');
  const [limitPrice, setLimitPrice] = useState<string>('96420.50');
  const [amount, setAmount] = useState<string>('0.25');
  const [orders, setOrders] = useState<PlacedOrder[]>([
    {
      id: 'ORD-8821',
      pair: 'BTC/USDT',
      side: 'buy',
      type: 'limit',
      price: 95800,
      amount: 0.15,
      total: 14370,
      status: 'Open',
      time: '14:21:08',
    },
    {
      id: 'ORD-8819',
      pair: 'ETH/USDT',
      side: 'sell',
      type: 'market',
      price: 3478.4,
      amount: 2.5,
      total: 8696,
      status: 'Filled',
      time: '13:54:42',
    },
  ]);

  const cfg = PAIRS[pair];
  const livePrice = Number((cfg.price + tickDelta).toFixed(2));

  useEffect(() => {
    setTickDelta(0);
    setLimitPrice(PAIRS[pair].price.toFixed(2));
  }, [pair]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTickDelta((prev) => {
        const wave = (Math.random() - 0.48) * cfg.step * 0.6;
        return Number((prev * 0.65 + wave).toFixed(2));
      });
    }, 1800);
    return () => window.clearInterval(id);
  }, [cfg.step]);

  const orderbook = useMemo(() => {
    const asks = Array.from({ length: 6 }, (_, i) => {
      const price = Number((livePrice + (6 - i) * cfg.step).toFixed(2));
      const size = Number((0.4 + ((i * 7 + 3) % 9) * 0.32).toFixed(3));
      const depth = 25 + ((i * 19 + 15) % 72);
      return { price, size, depth };
    });
    const bids = Array.from({ length: 6 }, (_, i) => {
      const price = Number((livePrice - (i + 1) * cfg.step).toFixed(2));
      const size = Number((0.45 + ((i * 5 + 4) % 8) * 0.35).toFixed(3));
      const depth = 28 + ((i * 23 + 12) % 70);
      return { price, size, depth };
    });
    return { asks, bids };
  }, [livePrice, cfg.step]);

  const sparkPath = useMemo(() => {
    const vals = [...cfg.history.slice(0, -1), livePrice];
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = max - min || 1;
    const w = 520;
    const h = 150;
    const pad = 12;
    const pts = vals.map((v, idx) => {
      const x = pad + (idx / (vals.length - 1)) * (w - pad * 2);
      const y = h - pad - ((v - min) / span) * (h - pad * 2);
      return `${x},${y}`;
    });
    return {
      line: `M ${pts.join(' L ')}`,
      area: `M ${pts[0]} L ${pts.join(' L ')} L ${w - pad},${h - pad} L ${pad},${h - pad} Z`,
    };
  }, [cfg.history, livePrice]);

  const parsedPrice = orderType === 'market' ? livePrice : Number(limitPrice) || livePrice;
  const parsedAmount = Math.max(0, Number(amount) || 0);
  const estTotal = parsedPrice * parsedAmount;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) return;
    const now = new Date();
    const time = now.toTimeString().slice(0, 8);
    const next: PlacedOrder = {
      id: `ORD-${Math.floor(8830 + Math.random() * 900)}`,
      pair,
      side,
      type: orderType,
      price: Number(parsedPrice.toFixed(2)),
      amount: parsedAmount,
      total: Number(estTotal.toFixed(2)),
      status: orderType === 'market' ? 'Filled' : 'Open',
      time,
    };
    setOrders((prev) => [next, ...prev]);
  };

  const cancelOrder = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id));
  };

  return (
    <div className={styles.page}>
      <header className={styles.tickerBar}>
        <div className={styles.pairTabs}>
          {(Object.keys(PAIRS) as Pair[]).map((item) => (
            <button
              key={item}
              type="button"
              className={`${styles.pairBtn} ${pair === item ? styles.pairActive : ''}`}
              onClick={() => setPair(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className={styles.tickerStats}>
          <div>
            <span>MARK PRICE</span>
            <strong className={cfg.change24h >= 0 ? styles.up : styles.down}>
              ${livePrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </strong>
          </div>
          <div>
            <span>24H CHANGE</span>
            <strong className={cfg.change24h >= 0 ? styles.up : styles.down}>
              {cfg.change24h >= 0 ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
              {Math.abs(cfg.change24h)}%
            </strong>
          </div>
          <div>
            <span>24H VOLUME</span>
            <strong>{cfg.vol24h}</strong>
          </div>
        </div>
      </header>

      <div className={styles.grid}>
        <section className={styles.chartPanel}>
          <div className={styles.panelHead}>
            <span><Activity size={14} /> {pair} · LIVE INDEX FEED</span>
            <span className={styles.liveTag}>STREAMING</span>
          </div>
          <svg viewBox="0 0 520 150" className={styles.sparkSvg} role="img" aria-label="Live price chart">
            <defs>
              <linearGradient id="obsGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={cfg.change24h >= 0 ? 'rgba(52,211,153,0.26)' : 'rgba(251,113,133,0.26)'} />
                <stop offset="100%" stopColor="rgba(9,9,11,0)" />
              </linearGradient>
            </defs>
            <path d={sparkPath.area} fill="url(#obsGrad)" />
            <path
              d={sparkPath.line}
              fill="none"
              stroke={cfg.change24h >= 0 ? '#34d399' : '#fb7185'}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div className={styles.ordersPanel}>
            <div className={styles.panelHead}>
              <span>ORDERS & EXECUTIONS ({orders.length})</span>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Pair</th>
                    <th>Side</th>
                    <th>Price</th>
                    <th>Amount</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className={styles.mono}>{ord.id}</td>
                      <td className={styles.mono}>{ord.pair}</td>
                      <td>
                        <span className={ord.side === 'buy' ? styles.buyTag : styles.sellTag}>
                          {ord.side.toUpperCase()}
                        </span>
                      </td>
                      <td className={styles.mono}>${ord.price.toLocaleString()}</td>
                      <td className={styles.mono}>{ord.amount}</td>
                      <td className={styles.mono}>${ord.total.toLocaleString()}</td>
                      <td>
                        <span className={styles.statusCell}>
                          {ord.status === 'Filled' && <CheckCircle2 size={12} />}
                          {ord.status}
                        </span>
                      </td>
                      <td>
                        {ord.status === 'Open' && (
                          <button type="button" className={styles.cancelBtn} onClick={() => cancelOrder(ord.id)}>
                            <Trash2 size={13} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <aside className={styles.bookPanel}>
          <div className={styles.panelHead}>
            <span>ORDERBOOK</span>
            <span>SIZE ({cfg.base})</span>
          </div>

          <div className={styles.bookRows}>
            {orderbook.asks.map((row) => (
              <button
                key={`ask-${row.price}`}
                type="button"
                className={styles.bookRow}
                onClick={() => {
                  setOrderType('limit');
                  setLimitPrice(row.price.toFixed(2));
                }}
              >
                <span className={styles.depthAsk} style={{ width: `${row.depth}%` }} />
                <span className={styles.down}>{row.price.toFixed(2)}</span>
                <span>{row.size.toFixed(3)}</span>
              </button>
            ))}
          </div>

          <div className={styles.spreadBar}>
            <strong>${livePrice.toFixed(2)}</strong>
            <span>Spread 0.01%</span>
          </div>

          <div className={styles.bookRows}>
            {orderbook.bids.map((row) => (
              <button
                key={`bid-${row.price}`}
                type="button"
                className={styles.bookRow}
                onClick={() => {
                  setOrderType('limit');
                  setLimitPrice(row.price.toFixed(2));
                }}
              >
                <span className={styles.depthBid} style={{ width: `${row.depth}%` }} />
                <span className={styles.up}>{row.price.toFixed(2)}</span>
                <span>{row.size.toFixed(3)}</span>
              </button>
            ))}
          </div>
        </aside>

        <aside className={styles.ticketPanel}>
          <div className={styles.sideTabs}>
            <button
              type="button"
              className={`${styles.sideBtn} ${side === 'buy' ? styles.sideBuyActive : ''}`}
              onClick={() => setSide('buy')}
            >
              Buy {cfg.base}
            </button>
            <button
              type="button"
              className={`${styles.sideBtn} ${side === 'sell' ? styles.sideSellActive : ''}`}
              onClick={() => setSide('sell')}
            >
              Sell {cfg.base}
            </button>
          </div>

          <div className={styles.typeRow}>
            {(['limit', 'market'] as OrderType[]).map((t) => (
              <button
                key={t}
                type="button"
                className={orderType === t ? styles.typeActive : ''}
                onClick={() => setOrderType(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            <label className={styles.field}>
              <span>Price (USDT)</span>
              <input
                type="number"
                step="0.01"
                disabled={orderType === 'market'}
                value={orderType === 'market' ? livePrice.toFixed(2) : limitPrice}
                onChange={(e) => setLimitPrice(e.target.value)}
              />
            </label>

            <label className={styles.field}>
              <span>Amount ({cfg.base})</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>

            <div className={styles.quickAmounts}>
              {['0.1', '0.25', '0.5', '1.0'].map((val) => (
                <button key={val} type="button" onClick={() => setAmount(val)}>
                  {val} {cfg.base}
                </button>
              ))}
            </div>

            <div className={styles.summaryRow}>
              <span>Est. Total</span>
              <strong>${estTotal.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong>
            </div>

            <button
              type="submit"
              className={`${styles.submitBtn} ${side === 'buy' ? styles.submitBuy : styles.submitSell}`}
            >
              Place {orderType === 'market' ? 'Market' : 'Limit'} {side === 'buy' ? 'Buy' : 'Sell'}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
