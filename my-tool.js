(function() {
    const existing = document.getElementById('m1-mini-panel');
    if (existing) { existing.remove(); return; }

    // ছোট মিনি প্যানেল (215px)
    const panel = document.createElement('div');
    panel.id = 'm1-mini-panel';
    panel.style.cssText = `
        position: fixed;
        top: 55px;
        left: 10px;
        width: 215px;
        background: rgba(11, 15, 20, 0.96);
        color: #ffffff;
        border: 1px solid #00e676;
        border-radius: 10px;
        box-shadow: 0 6px 20px rgba(0,0,0,0.9);
        z-index: 9999999;
        font-family: 'Segoe UI', Arial, sans-serif;
        overflow: hidden;
        touch-action: none;
    `;

    // হেডার
    const header = document.createElement('div');
    header.style.cssText = `
        background: #05080b;
        padding: 6px 10px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 1px solid #1f2933;
        cursor: move;
    `;
    header.innerHTML = `
        <div style="display:flex; align-items:center; gap:5px;">
            <span id="sync-dot" style="height:6px; width:6px; background:#00e676; border-radius:50%; display:inline-block;"></span>
            <span style="font-weight:bold; font-size:10px; color:#00e676;">M1 CHART SYNC</span>
        </div>
    `;

    const closeBtn = document.createElement('span');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = 'cursor:pointer; font-size:12px; color:#90a4ae; padding:0 4px;';
    closeBtn.onclick = () => { 
        clearInterval(timerInterval); 
        clearInterval(syncInterval);
        panel.remove(); 
    };
    header.appendChild(closeBtn);

    // বডি
    const body = document.createElement('div');
    body.style.cssText = 'padding: 8px; font-size: 11px;';
    body.innerHTML = `
        <!-- ফরেক্স পেয়ার ও টাইমার -->
        <div style="display:flex; gap:5px; margin-bottom:7px;">
            <select id="pair-select" style="flex:1; padding:4px 6px; background:#1c2530; color:#fff; border:1px solid #37474f; border-radius:5px; outline:none; font-size:11px; font-weight:bold;">
                <option value="EUR/USD">EUR/USD</option>
                <option value="GBP/USD">GBP/USD</option>
                <option value="USD/JPY">USD/JPY</option>
                <option value="AUD/USD">AUD/USD</option>
                <option value="USD/CAD">USD/CAD</option>
                <option value="EUR/JPY">EUR/JPY</option>
                <option value="GBP/JPY">GBP/JPY</option>
                <option value="NZD/USD">NZD/USD</option>
            </select>
            <div style="background:#05080b; padding:4px 7px; border-radius:5px; border:1px solid #1e2832; font-family:monospace; font-weight:bold; font-size:11px; color:#ffca28;" id="m1-timer">00:59</div>
        </div>

        <!-- চার্টের সাথে সিঙ্ক করা লাইভ প্রাইস ও RSI -->
        <div style="display:flex; justify-content:space-between; align-items:center; background:#05080b; padding:5px 8px; border-radius:6px; border:1px solid #1e2832; margin-bottom:7px;">
            <span id="live-price" style="font-size:13px; font-weight:bold; font-family:monospace; color:#00e676;">Scanning...</span>
            <span id="rsi-val" style="font-size:10px; color:#90a4ae;">Ticks: 0</span>
        </div>

        <!-- সিগন্যাল বাটন -->
        <button id="scan-now-btn" style="width:100%; padding:6px; background:linear-gradient(90deg, #00c853, #00e676); color:#000; border:none; border-radius:5px; font-weight:bold; font-size:11px; cursor:pointer; margin-bottom:7px;">
            ⚡ GET M1 SIGNAL
        </button>

        <!-- সিগন্যাল রেজাল্ট -->
        <div id="signal-box" style="padding:7px; background:#070b0f; border-radius:6px; border:1px solid #37474f; text-align:center;">
            <div id="signal-text" style="font-size:12px; font-weight:bold; color:#ffca28;">COLLECTING CHART DATA</div>
            <div id="signal-sub" style="font-size:9px; color:#90a4ae; margin-top:2px;">Reading live chart ticks...</div>
        </div>
    `;

    panel.appendChild(header);
    panel.appendChild(body);
    document.body.appendChild(panel);

    let tickHistory = [];

    // পেজের স্ক্রিন থেকে আসল লাইভ প্রাইস সংখ্যা খুঁজে বের করার ফাংশন
    function readOnScreenPrice() {
        const textNodes = document.body.innerText.match(/\b\d{1,3}\.\d{3,5}\b/g);
        if (!textNodes || textNodes.length === 0) return null;

        // ব্যালেন্স (যেমন 9741.87) বাদ দিয়ে কারেন্সি রেট ফিল্টার করা
        for (let i = textNodes.length - 1; i >= 0; i--) {
            const val = parseFloat(textNodes[i]);
            if (val > 0.4 && val < 300 && textNodes[i].split('.')[1].length >= 3) {
                return val;
            }
        }
        return null;
    }

    // প্রতি ১ সেকেন্ডে স্ক্রিনের আসল প্রাইস রেকর্ড করা
    const syncInterval = setInterval(() => {
        const priceEl = document.getElementById('live-price');
        const rsiEl = document.getElementById('rsi-val');
        const dotEl = document.getElementById('sync-dot');
        if (!priceEl) return;

        const screenPrice = readOnScreenPrice();
        if (screenPrice !== null) {
            const prev = tickHistory.length > 0 ? tickHistory[tickHistory.length - 1] : screenPrice;
            priceEl.innerText = screenPrice;
            priceEl.style.color = screenPrice >= prev ? '#00e676' : '#ff5252';
            dotEl.style.background = '#00e676';

            tickHistory.push(screenPrice);
            if (tickHistory.length > 30) tickHistory.shift();
            rsiEl.innerText = 'Ticks: ' + tickHistory.length;
        } else {
            priceEl.innerText = 'No Chart';
            dotEl.style.background = '#ffca28';
        }
    }, 1000);

    // বাটনে চাপ দিলে রেকর্ড করা আসল টিক ডেটা বিশ্লেষণ করে M1 সিগন্যাল দেবে
    document.getElementById('scan-now-btn').onclick = function() {
        const btn = this;
        const sigText = document.getElementById('signal-text');
        const sigSub = document.getElementById('signal-sub');
        const sigBox = document.getElementById('signal-box');
        const pair = document.getElementById('pair-select').value;

        if (tickHistory.length < 5) {
            sigText.innerText = '⏳ WAIT 5 SECONDS';
            sigText.style.color = '#ffca28';
            sigSub.innerText = 'Reading live price movement first...';
            return;
        }

        btn.innerText = '⏳ ANALYZING...';
        btn.disabled = true;

        setTimeout(() => {
            btn.innerText = '⚡ GET M1 SIGNAL';
            btn.disabled = false;

            // আসল টিক ডেটা থেকে RSI ও ট্রেন্ড হিসাব
            let gains = 0, losses = 0;
            for (let i = 1; i < tickHistory.length; i++) {
                const diff = tickHistory[i] - tickHistory[i - 1];
                if (diff >= 0) gains += diff;
                else losses -= diff;
            }
            const rs = losses === 0 ? 10 : (gains / losses);
            const rsi = 100 - (100 / (1 + rs));

            const startP = tickHistory[0];
            const endP = tickHistory[tickHistory.length - 1];
            const isUpTrend = endP > startP;

            if (rsi <= 35 || (isUpTrend && rsi < 65)) {
                sigText.innerText = '▲ CALL (BUY 1M)';
                sigText.style.color = '#00e676';
                sigBox.style.borderColor = '#00e676';
                sigSub.innerText = `${pair} • RSI: ${rsi.toFixed(0)} | Bullish Momentum`;
            } else if (rsi >= 65 || (!isUpTrend && rsi > 35)) {
                sigText.innerText = '▼ PUT (SELL 1M)';
                sigText.style.color = '#ff5252';
                sigBox.style.borderColor = '#ff5252';
                sigSub.innerText = `${pair} • RSI: ${rsi.toFixed(0)} | Bearish Momentum`;
            } else {
                sigText.innerText = '⚖️ WAIT / SIDEWAYS';
                sigText.style.color = '#ffca28';
                sigBox.style.borderColor = '#37474f';
                sigSub.innerText = `${pair} • Flat movement — wait`;
            }
        }, 600);
    };

    document.getElementById('pair-select').onchange = function() {
        tickHistory = [];
        document.getElementById('signal-text').innerText = 'COLLECTING CHART DATA';
        document.getElementById('signal-text').style.color = '#ffca28';
        document.getElementById('signal-sub').innerText = 'Pair switched — wait 5s';
    };

    // M1 ক্যান্ডেল টাইমার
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
