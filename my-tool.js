(function() {
    const existing = document.getElementById('m1-forex-only-panel');
    if (existing) { existing.remove(); return; }

    // মেইন প্যানেল
    const panel = document.createElement('div');
    panel.id = 'm1-forex-only-panel';
    panel.style.cssText = `
        position: fixed;
        top: 50px;
        right: 12px;
        width: 290px;
        background: linear-gradient(145deg, #090d12, #131b24);
        color: #ffffff;
        border: 1px solid #00e676;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.95);
        z-index: 9999999;
        font-family: 'Segoe UI', Arial, sans-serif;
        overflow: hidden;
        touch-action: none;
    `;

    // হেডার
    const header = document.createElement('div');
    header.style.cssText = `
        background: #05080b;
        padding: 9px 14px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #1f2933;
        cursor: move;
    `;
    header.innerHTML = `
        <div style="display:flex; align-items:center; gap:6px;">
            <span style="height:8px; width:8px; background:#00e676; border-radius:50%; display:inline-block;"></span>
            <span style="font-weight:bold; font-size:12px; color:#00e676;">M1 FOREX SIGNAL ENGINE</span>
        </div>
    `;

    const closeBtn = document.createElement('span');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = 'cursor:pointer; font-size:15px; color:#90a4ae; padding:2px 6px;';
    closeBtn.onclick = () => { 
        clearInterval(timerInterval); 
        clearInterval(dataInterval);
        panel.remove(); 
    };
    header.appendChild(closeBtn);

    // বডি
    const body = document.createElement('div');
    body.style.cssText = 'padding: 12px 14px; font-size: 12px;';
    body.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; background:#05080b; padding:7px 10px; border-radius:6px; margin-bottom:9px; border:1px solid #1e2832;">
            <span style="color:#90a4ae;">M1 Candle Close:</span>
            <span id="m1-timer" style="color:#ffca28; font-weight:bold; font-family:monospace; font-size:14px;">00:59</span>
        </div>

        <label style="display:block; color:#b0bec5; font-size:11px; margin-bottom:4px;">Select Forex Pair (Real Market):</label>
        <select id="pair-select" style="width:100%; padding:8px; background:#1c2530; color:#fff; border:1px solid #37474f; border-radius:6px; margin-bottom:9px; outline:none; font-size:12px; font-weight:bold;">
            <option value="EURUSD=X">EUR/USD (Euro / US Dollar)</option>
            <option value="GBPUSD=X">GBP/USD (British Pound / USD)</option>
            <option value="USDJPY=X">USD/JPY (US Dollar / Yen)</option>
            <option value="AUDUSD=X">AUD/USD (Australian Dollar / USD)</option>
            <option value="USDCAD=X">USD/CAD (US Dollar / Canadian Dollar)</option>
            <option value="EURJPY=X">EUR/JPY (Euro / Japanese Yen)</option>
            <option value="GBPJPY=X">GBP/JPY (Pound / Japanese Yen)</option>
            <option value="NZDUSD=X">NZD/USD (New Zealand Dollar / USD)</option>
        </select>

        <!-- প্রাইস ও কনফিডেন্স -->
        <div style="background:#05080b; padding:8px 10px; border-radius:8px; border:1px solid #263238; margin-bottom:9px; display:flex; justify-content:space-between; align-items:center;">
            <div>
                <div style="font-size:10px; color:#90a4ae;">LIVE FOREX RATE</div>
                <div id="live-price" style="font-size:18px; font-weight:bold; font-family:monospace; color:#fff;">Loading...</div>
            </div>
            <div style="text-align:right;">
                <div style="font-size:10px; color:#90a4ae;">CONFIDENCE</div>
                <div id="conf-score" style="font-size:15px; font-weight:bold; color:#ffca28;">0%</div>
            </div>
        </div>

        <!-- ৩টি টেকনিক্যাল ইন্ডিকেটর -->
        <div style="display:flex; gap:5px; margin-bottom:9px;">
            <div style="flex:1; background:#05080b; padding:6px 4px; border-radius:6px; border:1px solid #1e2832; text-align:center;">
                <div style="font-size:9px; color:#90a4ae;">RSI (14)</div>
                <div id="rsi-val" style="font-size:12px; font-weight:bold; color:#fff;">--</div>
            </div>
            <div style="flex:1; background:#05080b; padding:6px 4px; border-radius:6px; border:1px solid #1e2832; text-align:center;">
                <div style="font-size:9px; color:#90a4ae;">EMA TREND</div>
                <div id="ema-trend" style="font-size:11px; font-weight:bold; color:#fff;">--</div>
            </div>
            <div style="flex:1; background:#05080b; padding:6px 4px; border-radius:6px; border:1px solid #1e2832; text-align:center;">
                <div style="font-size:9px; color:#90a4ae;">BOLLINGER</div>
                <div id="bb-pos" style="font-size:11px; font-weight:bold; color:#fff;">--</div>
            </div>
        </div>

        <!-- M1 ফাইনাল সিগন্যাল বক্স -->
        <div id="signal-box" style="padding:10px; background:#070b0f; border-radius:8px; border:1px solid #37474f; text-align:center;">
            <div style="font-size:9px; color:#90a4ae; margin-bottom:3px;">M1 FOREX SIGNAL (REAL DATA)</div>
            <div id="signal-text" style="font-size:15px; font-weight:bold; color:#ffca28;">FETCHING FOREX M1...</div>
            <div id="signal-reason" style="font-size:10px; color:#b0bec5; margin-top:3px;">Analyzing EMA 9/21 + RSI 14 + Bollinger</div>
        </div>
    `;

    panel.appendChild(header);
    panel.appendChild(body);
    document.body.appendChild(panel);

    let currentSymbol = 'EURUSD=X';

    function calculateEMA(prices, period) {
        const k = 2 / (period + 1);
        let ema = prices[0];
        for (let i = 1; i < prices.length; i++) {
            ema = prices[i] * k + ema * (1 - k);
        }
        return ema;
    }

    function calculateRSI(prices, period = 14) {
        if (prices.length <= period) return 50;
        let gains = 0, losses = 0;
        for (let i = 1; i <= period; i++) {
            const diff = prices[i] - prices[i - 1];
            if (diff >= 0) gains += diff;
            else losses -= diff;
        }
        let avgGain = gains / period;
        let avgLoss = losses / period;

        for (let i = period + 1; i < prices.length; i++) {
            const diff = prices[i] - prices[i - 1];
            const gain = diff >= 0 ? diff : 0;
            const loss = diff < 0 ? -diff : 0;
            avgGain = ((avgGain * (period - 1)) + gain) / period;
            avgLoss = ((avgLoss * (period - 1)) + loss) / period;
        }
        if (avgLoss === 0) return 100;
        const rs = avgGain / avgLoss;
        return 100 - (100 / (1 + rs));
    }

    function calculateBB(prices, period = 20) {
        const slice = prices.slice(-period);
        const mean = slice.reduce((a, b) => a + b, 0) / period;
        const variance = slice.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / period;
        const stdDev = Math.sqrt(variance);
        return {
            upper: mean + (2 * stdDev),
            middle: mean,
            lower: mean - (2 * stdDev)
        };
    }

    async function analyzeForexM1() {
        const priceEl = document.getElementById('live-price');
        const confEl = document.getElementById('conf-score');
        const rsiEl = document.getElementById('rsi-val');
        const emaEl = document.getElementById('ema-trend');
        const bbEl = document.getElementById('bb-pos');
        const sigText = document.getElementById('signal-text');
        const sigReason = document.getElementById('signal-reason');
        const sigBox = document.getElementById('signal-box');

        if (!priceEl) return;

        try {
            // Yahoo Finance রিয়েল ফরেক্স M1 ক্যান্ডেল এপিআই (CORS প্রক্সিসহ)
            const yfUrl = `https://yahoo.com{currentSymbol}?interval=1m&range=1d`;
            const proxyUrl = `https://allorigins.win{encodeURIComponent(yfUrl)}`;
            
            const res = await fetch(proxyUrl);
            if (!res.ok) throw new Error('Network Error');
            const json = await res.json();

            const result = json.chart.result[0];
            const quote = result.indicators.quote[0];
            
            // নাল (null) ভ্যালু বাদ দিয়ে ক্লিন ক্যান্ডেল ডেটা নেওয়া
            let closes = [], opens = [];
            for (let i = 0; i < quote.close.length; i++) {
                if (quote.close[i] !== null && quote.open[i] !== null) {
                    closes.push(quote.close[i]);
                    opens.push(quote.open[i]);
                }
            }

            if (closes.length < 25) {
                sigText.innerText = '⏸️ MARKET CLOSED / LOW DATA';
                sigText.style.color = '#ffca28';
                sigReason.innerText = 'Forex market may be closed (Weekend)';
                return;
            }

            // শেষ ১০০টি M1 ক্যান্ডেল নেওয়া
            closes = closes.slice(-100);
            opens = opens.slice(-100);

            const currentPrice = closes[closes.length - 1];
            const currentOpen = opens[opens.length - 1];
            const prevClose = closes[closes.length - 2];
            const prevOpen = opens[opens.length - 2];

            const decimals = currentSymbol.includes('JPY') ? 3 : 5;
            priceEl.innerText = currentPrice.toFixed(decimals);
            priceEl.style.color = currentPrice >= currentOpen ? '#00e676' : '#ff5252';

            const rsi = calculateRSI(closes, 14);
            const ema9 = calculateEMA(closes, 9);
            const ema21 = calculateEMA(closes, 21);
            const bb = calculateBB(closes, 20);

            rsiEl.innerText = rsi.toFixed(1);
            rsiEl.style.color = rsi >= 70 ? '#ff5252' : (rsi <= 30 ? '#00e676' : '#ffffff');

            const isUptrend = ema9 > ema21;
            emaEl.innerText = isUptrend ? '▲ UP' : '▼ DOWN';
            emaEl.style.color = isUptrend ? '#00e676' : '#ff5252';

            let bbStatus = 'MID';
            if (currentPrice >= bb.upper) { bbStatus = 'TOP BAND'; bbEl.style.color = '#ff5252'; }
            else if (currentPrice <= bb.lower) { bbStatus = 'LOW BAND'; bbEl.style.color = '#00e676'; }
            else { bbStatus = 'INSIDE'; bbEl.style.color = '#90a4ae'; }
            bbEl.innerText = bbStatus;

            // স্ট্রিক্ট সিগন্যাল ফিল্টারিং
            let buyScore = 0;
            let sellScore = 0;
            let reasons = [];

            if (currentPrice <= bb.lower) { buyScore += 35; reasons.push('Lower BB Touch'); }
            if (currentPrice >= bb.upper) { sellScore += 35; reasons.push('Upper BB Touch'); }

            if (rsi <= 32) { buyScore += 35; reasons.push('RSI Oversold'); }
            if (rsi >= 68) { sellScore += 35; reasons.push('RSI Overbought'); }

            if (isUptrend && currentPrice > currentOpen && prevClose > prevOpen) {
                buyScore += 30;
                reasons.push('EMA9>21 Bullish');
            }
            if (!isUptrend && currentPrice < currentOpen && prevClose < prevOpen) {
                sellScore += 30;
                reasons.push('EMA9<21 Bearish');
            }

            if (buyScore >= 65 && buyScore > sellScore) {
                confEl.innerText = buyScore + '%';
                confEl.style.color = '#00e676';
                sigText.innerText = '▲ STRONG CALL (BUY)';
                sigText.style.color = '#00e676';
                sigBox.style.borderColor = '#00e676';
                sigReason.innerText = reasons.join(' + ');
            } else if (sellScore >= 65 && sellScore > buyScore) {
                confEl.innerText = sellScore + '%';
                confEl.style.color = '#ff5252';
                sigText.innerText = '▼ STRONG PUT (SELL)';
                sigText.style.color = '#ff5252';
                sigBox.style.borderColor = '#ff5252';
                sigReason.innerText = reasons.join(' + ');
            } else {
                const maxConf = Math.max(buyScore, sellScore);
                confEl.innerText = maxConf + '%';
                confEl.style.color = '#ffca28';
                sigText.innerText = '⏸️ NO SIGNAL (WAIT)';
                sigText.style.color = '#ffca28';
                sigBox.style.borderColor = '#37474f';
                sigReason.innerText = 'Low probability market — waiting for setup';
            }

        } catch (err) {
            priceEl.innerText = 'CSP Blocked';
            priceEl.style.color = '#ff5252';
            sigText.innerText = 'OPEN IN GOOGLE TAB';
            sigReason.innerText = 'Site CSP blocked external feed';
        }
    }

    document.getElementById('pair-select').onchange = function() {
        currentSymbol = this.value;
        document.getElementById('live-price').innerText = 'Loading...';
        analyzeForexM1();
    };

    // প্রতি ৩ সেকেন্ডে আসল ফরেক্স M1 ডেটা আপডেট
    analyzeForexM1();
    const dataInterval = setInterval(analyzeForexM1, 3000);

    // ১ মিনিট ক্যান্ডেল টাইমার
    const timerInterval = setInterval(() => {
        const secLeft = 60 - new Date().getSeconds();
        const formatted = secLeft < 10 ? '00:0' + secLeft : '00:' + secLeft;
        const timerEl = document.getElementById('m1-timer');
        if (timerEl) {
            timerEl.innerText = formatted;
            timerEl.style.color = secLeft <= 10 ? '#ff5252' : '#ffca28';
        }
    }, 1000);

    // মোবাইল টাচ ও পিসি ড্র্যাগ সাপোর্ট
    let isDrag = false, offX = 0, offY = 0;
    const startDrag = (x, y) => { isDrag = true; offX = x - panel.offsetLeft; offY = y - panel.offsetTop; };
    const moveDrag = (x, y) => { if (!isDrag) return; panel.style.left = (x - offX) + 'px'; panel.style.top = (y - offY) + 'px'; panel.style.right = 'auto'; };

    header.addEventListener('touchstart', e => startDrag(e.touches[0].clientX, e.touches[0].clientY));
    document.addEventListener('touchmove', e => { if (isDrag) moveDrag(e.touches[0].clientX, e.touches[0].clientY); });
    document.addEventListener('touchend', () => isDrag = false);

    header.onmousedown = e => startDrag(e.clientX, e.clientY);
    document.onmousemove = e => { if (isDrag) moveDrag(e.clientX, e.clientY); };
    document.onmouseup = () => isDrag = false;
})();
