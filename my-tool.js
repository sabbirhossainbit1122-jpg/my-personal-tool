(function() {
    const existing = document.getElementById('live-pointer-panel');
    if (existing) { existing.remove(); return; }

    // মেইন প্যানেল
    const panel = document.createElement('div');
    panel.id = 'live-pointer-panel';
    panel.style.cssText = `
        position: fixed;
        top: 55px;
        right: 12px;
        width: 280px;
        background: linear-gradient(145deg, #0b0f14, #151d26);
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
        background: #06090c;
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
            <span style="font-weight:bold; font-size:12px; color:#00e676;">5S CANDLE & VALUE POINTER</span>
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
        <div style="display:flex; justify-content:space-between; background:#06090c; padding:7px 10px; border-radius:6px; margin-bottom:9px; border:1px solid #1e2832;">
            <span style="color:#90a4ae;">5s Candle Timer:</span>
            <span id="candle-5s-timer" style="color:#ffca28; font-weight:bold; font-family:monospace; font-size:13px;">00:05</span>
        </div>

        <select id="asset-select" style="width:100%; padding:7px; background:#1c2530; color:#fff; border:1px solid #37474f; border-radius:6px; margin-bottom:10px; outline:none; font-size:12px;">
            <option value="EURUSDT">EUR/USD (Live Feed)</option>
            <option value="GBPUSDT">GBP/USD (Live Feed)</option>
            <option value="PAXGUSDT">GOLD / XAUUSD (Live)</option>
            <option value="BTCUSDT">BTC/USD (Live Feed)</option>
            <option value="ETHUSDT">ETH/USD (Live Feed)</option>
        </select>

        <!-- লাইভ প্রাইস বক্স -->
        <div style="background:#06090c; padding:9px; border-radius:8px; border:1px solid #263238; margin-bottom:10px; text-align:center;">
            <div style="display:flex; justify-content:space-between; font-size:10px; color:#90a4ae; margin-bottom:3px;">
                <span>5s Open: <b id="open-5s-price" style="color:#fff;">--</b></span>
                <span>Live Price</span>
            </div>
            <div id="live-price" style="font-size:20px; font-weight:bold; font-family:monospace; color:#fff;">Connecting...</div>
            <div id="price-diff" style="font-size:11px; margin-top:2px; color:#90a4ae;">Waiting for tick...</div>
        </div>

        <!-- ভ্যালু পয়েন্টার (Value Pointer Gauge) -->
        <div style="background:#06090c; padding:10px; border-radius:8px; border:1px solid #263238; margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; font-size:10px; margin-bottom:6px; font-weight:bold;">
                <span style="color:#ff5252;">▼ SELL ZONE</span>
                <span id="pointer-val-text" style="color:#ffca28;">0% (NEUTRAL)</span>
                <span style="color:#00e676;">BUY ZONE ▲</span>
            </div>
            
            <!-- পয়েন্টার ট্র্যাক বার -->
            <div style="position:relative; width:100%; height:12px; background:linear-gradient(90deg, #ff5252 0%, #37474f 50%, #00e676 100%); border-radius:6px;">
                <!-- মাঝখানের সেন্টার মার্কার -->
                <div style="position:absolute; left:50%; top:-2px; bottom:-2px; width:2px; background:#ffffff; opacity:0.6;"></div>
                <!-- মুভিং ভ্যালু পয়েন্টার (কাঁটা) -->
                <div id="value-pointer" style="position:absolute; left:50%; top:-4px; width:6px; height:20px; background:#ffffff; border:1px solid #000; border-radius:3px; transform:translateX(-50%); transition:left 0.3s ease; box-shadow:0 0 8px #fff;"></div>
            </div>
        </div>

        <!-- ক্যান্ডেল স্ট্যাটাস -->
        <div id="candle-status-box" style="padding:8px; background:#090d12; border-radius:8px; border:1px solid #37474f; text-align:center;">
            <div id="candle-signal" style="font-size:13px; font-weight:bold; color:#ffca28;">INITIALIZING 5S CANDLE...</div>
        </div>
    `;

    panel.appendChild(header);
    panel.appendChild(body);
    document.body.appendChild(panel);

    let currentSymbol = 'EURUSDT';
    let candleOpenPrice = null;
    let last5sSlot = -1;

    // সঠিক Binance Public REST API লিংক (যাতে ব্লক বা এরর না হয়)
    async function fetchLivePrice() {
        const priceEl = document.getElementById('live-price');
        const openEl = document.getElementById('open-5s-price');
        const diffEl = document.getElementById('price-diff');
        const pointerEl = document.getElementById('value-pointer');
        const ptrTextEl = document.getElementById('pointer-val-text');
        const sigEl = document.getElementById('candle-signal');
        const boxEl = document.getElementById('candle-status-box');

        if (!priceEl) return;

        try {
            const apiUrl = 'https://binance.com' + currentSymbol;
            const res = await fetch(apiUrl);
            if (!res.ok) throw new Error('Network error');
            
            const data = await res.json();
            const price = parseFloat(data.price);
            const decimals = (currentSymbol.includes('EUR') || currentSymbol.includes('GBP')) ? 5 : 2;

            // প্রতি ৫ সেকেন্ডে নতুন ক্যান্ডেল ওপেন প্রাইস সেট করা
            const nowSec = Math.floor(Date.now() / 1000);
            const current5sSlot = Math.floor(nowSec / 5);

            if (current5sSlot !== last5sSlot || candleOpenPrice === null) {
                last5sSlot = current5sSlot;
                candleOpenPrice = price;
                openEl.innerText = candleOpenPrice.toFixed(decimals);
            }

            priceEl.innerText = price.toFixed(decimals);

            // ৫ সেকেন্ড ক্যান্ডেল ওপেন প্রাইস থেকে বর্তমান প্রাইসের পার্থক্য
            const diff = price - candleOpenPrice;
            const pctChange = (diff / candleOpenPrice) * 100;

            // ভ্যালু পয়েন্টার পজিশন হিসাব (৫০% হলো মাঝখান; প্রাইস বাড়লে ৫০%-১০০%, কমলে ০%-৫০%)
            const sensitivity = currentSymbol.includes('EUR') || currentSymbol.includes('GBP') ? 4000 : 1200;
            let pointerPercent = 50 + (pctChange * sensitivity);
            pointerPercent = Math.max(4, Math.min(96, pointerPercent)); // ৪% থেকে ৯৬% এর মধ্যে সীমাবদ্ধ

            pointerEl.style.left = pointerPercent + '%';

            if (diff > 0) {
                priceEl.style.color = '#00e676';
                diffEl.innerHTML = `<span style="color:#00e676;">▲ +${diff.toFixed(decimals)} (5s Bullish)</span>`;
                ptrTextEl.innerText = `+${Math.round((pointerPercent - 50) * 2)}% (UP)`;
                ptrTextEl.style.color = '#00e676';
                sigEl.innerText = '▲ 5S CANDLE PUSHING UP';
                sigEl.style.color = '#00e676';
                boxEl.style.borderColor = '#00e676';
            } else if (diff < 0) {
                priceEl.style.color = '#ff5252';
                diffEl.innerHTML = `<span style="color:#ff5252;">▼ ${diff.toFixed(decimals)} (5s Bearish)</span>`;
                ptrTextEl.innerText = `-${Math.round((50 - pointerPercent) * 2)}% (DOWN)`;
                ptrTextEl.style.color = '#ff5252';
                sigEl.innerText = '▼ 5S CANDLE PUSHING DOWN';
                sigEl.style.color = '#ff5252';
                boxEl.style.borderColor = '#ff5252';
            } else {
                priceEl.style.color = '#ffffff';
                diffEl.innerHTML = `<span style="color:#90a4ae;">● At 5s Candle Open</span>`;
                ptrTextEl.innerText = '0% (CENTER)';
                ptrTextEl.style.color = '#ffca28';
                sigEl.innerText = '⚖️ 5S CANDLE NEUTRAL';
                sigEl.style.color = '#ffca28';
                boxEl.style.borderColor = '#37474f';
            }

        } catch (err) {
            priceEl.innerText = 'CSP Blocked';
            priceEl.style.color = '#ff5252';
            diffEl.innerHTML = '<span style="color:#ffca28;">এই পেজটি বাইরের API ব্লক করেছে</span>';
            sigEl.innerText = '⚠️ USE IN NORMAL TAB';
        }
    }

    // পেয়ার পরিবর্তন করলে ক্যান্ডেল রিসেট
    document.getElementById('asset-select').onchange = function() {
        currentSymbol = this.value;
        candleOpenPrice = null;
        last5sSlot = -1;
        document.getElementById('live-price').innerText = 'Loading...';
        fetchLivePrice();
    };

    // প্রতি ১ সেকেন্ডে লাইভ প্রাইস ও ভ্যালু পয়েন্টার আপডেট
    fetchLivePrice();
    const dataInterval = setInterval(fetchLivePrice, 1000);

    // ৫ সেকেন্ড ক্যান্ডেল কাউন্টডাউন টাইমার
    const timerInterval = setInterval(() => {
        const sec = new Date().getSeconds();
        const rem = 5 - (sec % 5);
        const timerEl = document.getElementById('candle-5s-timer');
        if (timerEl) {
            timerEl.innerText = '00:0' + rem;
            timerEl.style.color = rem === 1 ? '#ff5252' : '#ffca28';
        }
    }, 500);

    // মোবাইল টাচ ও পিসি মাউস ড্র্যাগ সাপোর্ট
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
