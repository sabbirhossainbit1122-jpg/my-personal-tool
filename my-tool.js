(function() {
    const existing = document.getElementById('live-data-panel');
    if (existing) { existing.remove(); return; }

    // মেইন প্যানেল
    const panel = document.createElement('div');
    panel.id = 'live-data-panel';
    panel.style.cssText = `
        position: fixed;
        top: 60px;
        right: 15px;
        width: 270px;
        background: linear-gradient(145deg, #0b0f14, #141b24);
        color: #ffffff;
        border: 1px solid #00e676;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.9);
        z-index: 999999;
        font-family: 'Segoe UI', Arial, sans-serif;
        overflow: hidden;
        touch-action: none;
    `;

    // হেডার
    const header = document.createElement('div');
    header.style.cssText = `
        background: #070a0d;
        padding: 10px 14px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #1f2933;
        cursor: move;
    `;
    header.innerHTML = `
        <div style="display:flex; align-items:center; gap:6px;">
            <span id="live-dot" style="height:8px; width:8px; background:#00e676; border-radius:50%; display:inline-block;"></span>
            <span style="font-weight:bold; font-size:12px; color:#00e676;">LIVE MARKET DATA ENGINE</span>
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
    body.style.cssText = 'padding: 14px; font-size: 12px;';
    body.innerHTML = `
        <div style="display:flex; justify-content:space-between; background:#070a0d; padding:8px 10px; border-radius:6px; margin-bottom:10px; border:1px solid #1e2832;">
            <span style="color:#90a4ae;">Candle Timer:</span>
            <span id="candle-timer" style="color:#ffca28; font-weight:bold; font-family:monospace; font-size:13px;">00:00</span>
        </div>

        <label style="display:block; color:#b0bec5; margin-bottom:4px;">Select Live Feed Asset:</label>
        <select id="asset-select" style="width:100%; padding:7px; background:#1c2530; color:#fff; border:1px solid #37474f; border-radius:6px; margin-bottom:10px; outline:none;">
            <option value="EURUSDT">EUR/USD (Live Feed)</option>
            <option value="GBPUSDT">GBP/USD (Live Feed)</option>
            <option value="PAXGUSDT">GOLD / XAUUSD (Live Feed)</option>
            <option value="BTCUSDT">BTC/USD (Live Feed)</option>
        </select>

        <!-- লাইভ প্রাইস ডিসপ্লে বক্স -->
        <div style="background:#070a0d; padding:10px; border-radius:8px; border:1px solid #263238; margin-bottom:10px; text-align:center;">
            <div style="font-size:10px; color:#90a4ae; margin-bottom:2px;">REAL-TIME MARKET PRICE</div>
            <div id="live-price" style="font-size:18px; font-weight:bold; font-family:monospace; color:#fff;">Loading...</div>
            <div id="price-change" style="font-size:11px; margin-top:2px; color:#90a4ae;">Connecting to live feed...</div>
        </div>

        <!-- রিয়েল-টাইম ক্যালকুলেশন আউটপুট -->
        <div id="signal-box" style="padding:10px; background:#0a0e12; border-radius:8px; border:1px solid #37474f; text-align:center;">
            <div style="font-size:10px; color:#90a4ae; margin-bottom:3px;">LIVE MOMENTUM & RSI (14)</div>
            <div id="signal-status" style="font-size:14px; font-weight:bold; color:#ffca28;">COLLECTING TICKS...</div>
            <div id="rsi-value" style="font-size:11px; color:#b0bec5; margin-top:3px;">Need 5 live ticks to calculate</div>
        </div>
    `;

    panel.appendChild(header);
    panel.appendChild(body);
    document.body.appendChild(panel);

    let priceHistory = [];
    let currentSymbol = 'EURUSDT';

    // আসল লাইভ মার্কেট ডেটা ফেচ করার ফাংশন (Binance Public API - No Key Required)
    async function fetchLivePrice() {
        try {
            const res = await fetch(`https://binance.com{currentSymbol}`);
            const data = await res.json();
            const price = parseFloat(data.price);
            
            const priceEl = document.getElementById('live-price');
            const changeEl = document.getElementById('price-change');
            const statusEl = document.getElementById('signal-status');
            const rsiEl = document.getElementById('rsi-value');
            const boxEl = document.getElementById('signal-box');

            if (!priceEl) return;

            // প্রাইস ফরম্যাটিং
            const decimals = currentSymbol.includes('EUR') || currentSymbol.includes('GBP') ? 5 : 2;
            const prevPrice = priceHistory.length > 0 ? priceHistory[priceHistory.length - 1] : price;
            
            priceEl.innerText = price.toFixed(decimals);
            
            if (price > prevPrice) {
                priceEl.style.color = '#00e676';
                changeEl.innerHTML = `<span style="color:#00e676;">▲ +${(price - prevPrice).toFixed(decimals)} (Tick Up)</span>`;
            } else if (price < prevPrice) {
                priceEl.style.color = '#ff5252';
                changeEl.innerHTML = `<span style="color:#ff5252;">▼ ${(price - prevPrice).toFixed(decimals)} (Tick Down)</span>`;
            }

            priceHistory.push(price);
            if (priceHistory.length > 15) priceHistory.shift();

            // আসল প্রাইস ডেটা থেকে RSI এবং Momentum হিসাব
            if (priceHistory.length >= 5) {
                let gains = 0, losses = 0;
                for (let i = 1; i < priceHistory.length; i++) {
                    let diff = priceHistory[i] - priceHistory[i - 1];
                    if (diff >= 0) gains += diff;
                    else losses -= diff;
                }
                let rs = losses === 0 ? 100 : gains / losses;
                let rsi = 100 - (100 / (1 + rs));

                rsiEl.innerText = `Live Micro-RSI: ${rsi.toFixed(1)} | Ticks: ${priceHistory.length}`;

                if (rsi >= 70) {
                    statusEl.innerText = '▼ OVERBOUGHT (SELL ZONE)';
                    statusEl.style.color = '#ff5252';
                    boxEl.style.borderColor = '#ff5252';
                } else if (rsi <= 30) {
                    statusEl.innerText = '▲ OVERSOLD (BUY ZONE)';
                    statusEl.style.color = '#00e676';
                    boxEl.style.borderColor = '#00e676';
                } else {
                    statusEl.innerText = '⚖️ NEUTRAL / WAITING';
                    statusEl.style.color = '#ffca28';
                    boxEl.style.borderColor = '#37474f';
                }
            }
        } catch (err) {
            const changeEl = document.getElementById('price-change');
            if (changeEl) changeEl.innerText = '⚠️ Feed blocked by site security (CSP)';
        }
    }

    // পেয়ার পরিবর্তন করলে ডেটা রিসেট হবে
    document.getElementById('asset-select').onchange = function() {
        currentSymbol = this.value;
        priceHistory = [];
        document.getElementById('live-price').innerText = 'Loading...';
        document.getElementById('signal-status').innerText = 'COLLECTING TICKS...';
        fetchLivePrice();
    };

    // প্রতি ২ সেকেন্ডে আসল মার্কেট প্রাইস আপডেট হবে
    fetchLivePrice();
    const dataInterval = setInterval(fetchLivePrice, 2000);

    // ক্যান্ডেল টাইমার
    const timerInterval = setInterval(() => {
        const now = new Date();
        const secLeft = 60 - now.getSeconds();
        const formatted = secLeft < 10 ? '00:0' + secLeft : '00:' + secLeft;
        const timerEl = document.getElementById('candle-timer');
        if (timerEl) {
            timerEl.innerText = formatted;
            timerEl.style.color = secLeft <= 10 ? '#ff5252' : '#ffca28';
        }
    }, 1000);

    // মোবাইল ও পিসি ড্র্যাগ সাপোর্ট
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
