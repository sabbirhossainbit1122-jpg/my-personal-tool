(function() {
    const existing = document.getElementById('tv-overlay-panel');
    if (existing) { existing.remove(); return; }

    // মেইন প্যানেল
    const panel = document.createElement('div');
    panel.id = 'tv-overlay-panel';
    panel.style.cssText = `
        position: fixed;
        top: 50px;
        right: 10px;
        width: 310px;
        background: #131722;
        color: #ffffff;
        border: 1px solid #2962ff;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.85);
        z-index: 999999;
        font-family: -apple-system, BlinkMacSystemFont, sans-serif;
        overflow: hidden;
        touch-action: none;
    `;

    // হেডার (ড্র্যাগ করার জন্য)
    const header = document.createElement('div');
    header.style.cssText = `
        background: #1e222d;
        padding: 8px 12px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #2a2e39;
        cursor: move;
    `;
    header.innerHTML = `
        <div style="display:flex; align-items:center; gap:6px;">
            <span style="height:8px; width:8px; background:#2962ff; border-radius:50%; display:inline-block;"></span>
            <span style="font-weight:bold; font-size:12px; color:#fff;">TRADINGVIEW LIVE CHART</span>
        </div>
    `;

    const closeBtn = document.createElement('span');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = 'cursor:pointer; font-size:15px; color:#787b86; padding:2px 6px;';
    closeBtn.onclick = () => { clearInterval(timerInterval); panel.remove(); };
    header.appendChild(closeBtn);

    // কন্ট্রোল বার (পেয়ার পরিবর্তন ও টাইমার)
    const controls = document.createElement('div');
    controls.style.cssText = 'padding: 8px 10px; background: #131722; display: flex; justify-content: space-between; align-items: center; gap: 6px; border-bottom: 1px solid #2a2e39;';
    controls.innerHTML = `
        <select id="tv-symbol-select" style="flex:1; padding:5px; background:#2a2e39; color:#fff; border:1px solid #363a45; border-radius:4px; font-size:11px; outline:none;">
            <option value="FX:EURUSD">EUR/USD</option>
            <option value="FX:GBPUSD">GBP/USD</option>
            <option value="FX:USDJPY">USD/JPY</option>
            <option value="FX:AUDCAD">AUD/CAD</option>
            <option value="OANDA:XAUUSD">GOLD (XAU/USD)</option>
            <option value="BINANCE:BTCUSDT">BTC/USDT</option>
        </select>
        <div style="background:#1e222d; padding:4px 8px; border-radius:4px; font-size:11px; border:1px solid #2a2e39;">
            ⏱ <span id="candle-timer" style="color:#ffca28; font-weight:bold; font-family:monospace;">00:00</span>
        </div>
    `;

    // TradingView চার্ট কন্টেইনার
    const chartBox = document.createElement('div');
    chartBox.id = 'tv-chart-container';
    chartBox.style.cssText = 'width: 100%; height: 230px; background: #131722;';

    panel.appendChild(header);
    panel.appendChild(controls);
    panel.appendChild(chartBox);
    document.body.appendChild(panel);

    // TradingView লাইভ চার্ট লোড করার ফাংশন (Iframe Widget)
    function loadTVChart(symbol) {
        chartBox.innerHTML = '';
        const iframe = document.createElement('iframe');
        const tvUrl = `https://tradingview.com{encodeURIComponent(symbol)}&interval=1&hidesidetoolbar=1&symboledit=0&saveimage=0&toolbarbg=131722&studies=RSI%40tv-basicstudies&theme=dark&style=1&timezone=Asia%2FDhaka`;
        iframe.src = tvUrl;
        iframe.style.cssText = 'width: 100%; height: 100%; border: none;';
        chartBox.appendChild(iframe);
    }

    // প্রথমবার ডিফল্ট চার্ট লোড
    loadTVChart('FX:EURUSD');

    // পেয়ার পরিবর্তন করলে নতুন চার্ট লোড হবে
    document.getElementById('tv-symbol-select').onchange = function() {
        loadTVChart(this.value);
    };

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

    // মোবাইল টাচ ও মাউস ড্র্যাগ সাপোর্ট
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
