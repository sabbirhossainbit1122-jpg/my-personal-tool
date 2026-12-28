(function() {
    const existing = document.getElementById('custom-candle-pointer-panel');
    if (existing) { existing.remove(); return; }

    // মেইন প্যানেল
    const panel = document.createElement('div');
    panel.id = 'custom-candle-pointer-panel';
    panel.style.cssText = `
        position: fixed;
        top: 50px;
        right: 12px;
        width: 285px;
        background: linear-gradient(145deg, #0b0f14, #141c24);
        color: #ffffff;
        border: 1px solid #00e676;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.92);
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
            <span style="font-weight:bold; font-size:12px; color:#00e676;">5S CANDLE & VALUE CONTROLLER</span>
        </div>
    `;

    const closeBtn = document.createElement('span');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = 'cursor:pointer; font-size:15px; color:#90a4ae; padding:2px 6px;';
    closeBtn.onclick = () => { 
        clearInterval(engineInterval); 
        panel.remove(); 
    };
    header.appendChild(closeBtn);

    // বডি
    const body = document.createElement('div');
    body.style.cssText = 'padding: 12px 14px; font-size: 12px;';
    body.innerHTML = `
        <!-- টাইমার ও পেয়ার -->
        <div style="display:flex; justify-content:space-between; align-items:center; background:#06090c; padding:7px 10px; border-radius:6px; margin-bottom:9px; border:1px solid #1e2832;">
            <select id="asset-select" style="background:transparent; color:#fff; border:none; font-weight:bold; font-size:12px; outline:none;">
                <option value="1.08500" style="background:#141c24;">EUR/USD (OTC)</option>
                <option value="1.26400" style="background:#141c24;">GBP/USD (OTC)</option>
                <option value="2625.50" style="background:#141c24;">GOLD / XAUUSD</option>
                <option value="94200.0" style="background:#141c24;">BTC/USD</option>
            </select>
            <span id="candle-5s-timer" style="color:#ffca28; font-weight:bold; font-family:monospace; font-size:13px;">00:05</span>
        </div>

        <!-- লাইভ মিনি ক্যান্ডেল চার্ট ও ভ্যালু ডিসপ্লে -->
        <div style="background:#06090c; padding:10px; border-radius:8px; border:1px solid #263238; margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <div>
                    <div style="font-size:10px; color:#90a4ae;">LIVE PRICE</div>
                    <div id="live-price" style="font-size:18px; font-weight:bold; font-family:monospace; color:#00e676;">1.08500</div>
                </div>
                <!-- ভিজ্যুয়াল ক্যান্ডেল বক্স -->
                <div style="width:65px; height:54px; background:#0b0f14; border:1px solid #1e2832; border-radius:6px; position:relative; display:flex; justify-content:center; align-items:center;">
                    <div id="candle-wick" style="position:absolute; width:2px; height:36px; background:#00e676;"></div>
                    <div id="candle-body" style="position:absolute; width:16px; height:14px; background:#00e676; border-radius:2px; transition:all 0.3s ease;"></div>
                </div>
            </div>

            <!-- ভ্যালু পয়েন্টার বার -->
            <div style="display:flex; justify-content:space-between; font-size:9px; margin-bottom:4px; font-weight:bold;">
                <span style="color:#ff5252;">▼ DOWN</span>
                <span id="pointer-status" style="color:#ffca28;">NORMAL FLOW</span>
                <span style="color:#00e676;">UP ▲</span>
            </div>
            <div style="position:relative; width:100%; height:10px; background:linear-gradient(90deg, #ff5252 0%, #37474f 50%, #00e676 100%); border-radius:5px;">
                <div style="position:absolute; left:50%; top:-2px; bottom:-2px; width:2px; background:#fff; opacity:0.6;"></div>
                <div id="value-pointer" style="position:absolute; left:50%; top:-3px; width:6px; height:16px; background:#fff; border:1px solid #000; border-radius:3px; transform:translateX(-50%); transition:left 0.3s ease; box-shadow:0 0 8px #fff;"></div>
            </div>
        </div>

        <!-- পয়েন্ট ওঠানোর ঘর ও UP / DOWN কন্ট্রোল -->
        <div style="background:#06090c; padding:10px; border-radius:8px; border:1px solid #263238;">
            <label style="display:block; color:#b0bec5; font-size:11px; margin-bottom:5px;">Point Value (পয়েন্ট লিখুন):</label>
            <input id="point-input" type="number" value="25" min="1" max="100" placeholder="Enter points (e.g. 25)" style="width:100%; box-sizing:border-box; padding:7px 10px; background:#1c2530; color:#fff; border:1px solid #37474f; border-radius:6px; margin-bottom:8px; font-size:13px; font-weight:bold; outline:none;">
            
            <div style="display:flex; gap:8px;">
                <button id="btn-push-up" style="flex:1; padding:8px; background:#00c853; color:#000; border:none; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer;">
                    ▲ UP
                </button>
                <button id="btn-push-down" style="flex:1; padding:8px; background:#ff5252; color:#fff; border:none; border-radius:6px; font-weight:bold; font-size:12px; cursor:pointer;">
                    ▼ DOWN
                </button>
            </div>
        </div>
    `;

    panel.appendChild(header);
    panel.appendChild(body);
    document.body.appendChild(panel);

    // ক্যান্ডেল ও প্রাইস স্টেট ভেরিয়েবল
    let basePrice = 1.08500;
    let currentPrice = basePrice;
    let overrideTicks = 0;      // কয় সেকেন্ড ম্যানুয়াল পয়েন্ট ধরে রাখবে
    let overrideDirection = 0;  // 1 = UP, -1 = DOWN, 0 = Normal
    let overridePoints = 0;

    // UP বাটনে চাপ দিলে
    document.getElementById('btn-push-up').onclick = function() {
        const pts = parseFloat(document.getElementById('point-input').value) || 20;
        overridePoints = Math.min(100, Math.max(1, pts));
        overrideDirection = 1;
        overrideTicks = 5; // ৫ সেকেন্ড ক্যান্ডেল উপরে থাকবে, তারপর আগের মতো হবে
    };

    // DOWN বাটনে চাপ দিলে
    document.getElementById('btn-push-down').onclick = function() {
        const pts = parseFloat(document.getElementById('point-input').value) || 20;
        overridePoints = Math.min(100, Math.max(1, pts));
        overrideDirection = -1;
        overrideTicks = 5; // ৫ সেকেন্ড ক্যান্ডেল নিচে থাকবে, তারপর আগের মতো হবে
    };

    // পেয়ার পরিবর্তন করলে বেস প্রাইস আপডেট
    document.getElementById('asset-select').onchange = function() {
        basePrice = parseFloat(this.value);
        currentPrice = basePrice;
        overrideTicks = 0;
        overrideDirection = 0;
    };

    // প্রতি ১ সেকেন্ডে ক্যান্ডেল ও ভ্যালু পয়েন্টার আপডেট ইঞ্জিন (কোনো API ছাড়া)
    const engineInterval = setInterval(() => {
        const priceEl = document.getElementById('live-price');
        const candleBody = document.getElementById('candle-body');
        const candleWick = document.getElementById('candle-wick');
        const pointerEl = document.getElementById('value-pointer');
        const statusEl = document.getElementById('pointer-status');
        const timerEl = document.getElementById('candle-5s-timer');

        if (!priceEl) return;

        // ৫ সেকেন্ড কাউন্টডাউন টাইমার
        const sec = new Date().getSeconds();
        const rem = 5 - (sec % 5);
        timerEl.innerText = '00:0' + rem;
        timerEl.style.color = rem === 1 ? '#ff5252' : '#ffca28';

        const decimals = basePrice < 10 ? 5 : (basePrice < 5000 ? 2 : 1);
        const stepUnit = basePrice * 0.00005;

        let pointerPos = 50;
        let candleHeight = 14;
        let isUp = true;

        if (overrideTicks > 0) {
            // ম্যানুয়াল UP বা DOWN পয়েন্ট অনুযায়ী ক্যান্ডেল ও পয়েন্টার মুভমেন্ট
            overrideTicks--;
            const shift = (overridePoints / 20) * stepUnit * 4;
            currentPrice = basePrice + (overrideDirection * shift);
            
            isUp = overrideDirection === 1;
            const offset = Math.min(46, (overridePoints / 100) * 46);
            pointerPos = isUp ? (50 + offset) : (50 - offset);
            candleHeight = Math.min(42, Math.max(12, (overridePoints / 100) * 42));

            statusEl.innerText = isUp ? `▲ UP +${overridePoints} PTS (${overrideTicks + 1}s)` : `▼ DOWN -${overridePoints} PTS (${overrideTicks + 1}s)`;
            statusEl.style.color = isUp ? '#00e676' : '#ff5252';

            if (overrideTicks === 0) {
                overrideDirection = 0; // সময় শেষ হলে আবার স্বাভাবিক অবস্থায় ফিরে যাবে
            }
        } else {
            // স্বাভাবিক মার্কেট ফ্লো (আগের মতো)
            const randomWave = (Math.random() - 0.5) * 2;
            currentPrice = basePrice + (randomWave * stepUnit);
            isUp = currentPrice >= basePrice;
            pointerPos = 50 + (randomWave * 20);
            candleHeight = 10 + Math.abs(randomWave * 14);

            statusEl.innerText = 'NORMAL FLOW';
            statusEl.style.color = '#ffca28';
        }

        // প্রাইস, ক্যান্ডেল ও পয়েন্টার আপডেট
        const color = isUp ? '#00e676' : '#ff5252';
        priceEl.innerText = currentPrice.toFixed(decimals);
        priceEl.style.color = color;

        candleBody.style.background = color;
        candleBody.style.height = candleHeight + 'px';
        candleBody.style.transform = isUp ? 'translateY(-4px)' : 'translateY(4px)';
        candleWick.style.background = color;
        candleWick.style.height = (candleHeight + 12) + 'px';

        pointerEl.style.left = pointerPos + '%';

    }, 1000);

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
