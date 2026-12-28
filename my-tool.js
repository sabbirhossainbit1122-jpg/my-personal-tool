‎(function() {
‎    const existing = document.getElementById('flux-personal-panel');
‎    if (existing) { existing.remove(); return; }
‎
‎    // মেইন প্যানেল ডিজাইন
‎    const panel = document.createElement('div');
‎    panel.id = 'flux-personal-panel';
‎    panel.style.cssText = `
‎        position: fixed;
‎        top: 60px;
‎        right: 15px;
‎        width: 265px;
‎        background: linear-gradient(145deg, #0f141a, #18202a);
‎        color: #ffffff;
‎        border: 1px solid #00e676;
‎        border-radius: 12px;
‎        box-shadow: 0 10px 30px rgba(0,0,0,0.85);
‎        z-index: 999999;
‎        font-family: 'Segoe UI', Arial, sans-serif;
‎        overflow: hidden;
‎        touch-action: none;
‎    `;
‎
‎    // হেডার
‎    const header = document.createElement('div');
‎    header.style.cssText = `
‎        background: #0a0e12;
‎        padding: 10px 14px;
‎        display: flex;
‎        justify-content: space-between;
‎        align-items: center;
‎        border-bottom: 1px solid #263238;
‎        cursor: move;
‎    `;
‎    header.innerHTML = `
‎        <div style="display:flex; align-items:center; gap:6px;">
‎            <span style="height:8px; width:8px; background:#00e676; border-radius:50%; display:inline-block;"></span>
‎            <span style="font-weight:bold; font-size:13px; letter-spacing:0.5px; color:#00e676;">PRO OVERLAY v2.0</span>
‎        </div>
‎    `;
‎
‎    const closeBtn = document.createElement('span');
‎    closeBtn.innerHTML = '✕';
‎    closeBtn.style.cssText = 'cursor:pointer; font-size:15px; color:#90a4ae; padding:2px 6px;';
‎    closeBtn.onclick = () => { clearInterval(timerInterval); panel.remove(); };
‎    header.appendChild(closeBtn);
‎
‎    // বডি ও কন্ট্রোলস
‎    const body = document.createElement('div');
‎    body.style.cssText = 'padding: 14px; font-size: 12px;';
‎    body.innerHTML = `
‎        <div style="display:flex; justify-content:space-between; background:#0a0e12; padding:8px 10px; border-radius:6px; margin-bottom:10px; border:1px solid #1e2832;">
‎            <span style="color:#90a4ae;">Candle Timer:</span>
‎            <span id="candle-timer" style="color:#ffca28; font-weight:bold; font-family:monospace; font-size:13px;">00:00</span>
‎        </div>
‎
‎        <label style="display:block; color:#b0bec5; margin-bottom:4px;">Select Market Pair:</label>
‎        <select id="pair-select" style="width:100%; padding:7px; background:#1e2732; color:#fff; border:1px solid #37474f; border-radius:6px; margin-bottom:10px; outline:none;">
‎            <option value="EUR/USD">EUR/USD (Live)</option>
‎            <option value="GBP/USD">GBP/USD (Live)</option>
‎            <option value="USD/JPY">USD/JPY (Live)</option>
‎            <option value="AUD/CAD">AUD/CAD (OTC)</option>
‎            <option value="EUR/JPY">EUR/JPY (OTC)</option>
‎            <option value="GOLD/USD">XAU/USD (Gold)</option>
‎        </select>
‎
‎        <div style="display:flex; gap:8px; margin-bottom:12px;">
‎            <div style="flex:1;">
‎                <label style="display:block; color:#b0bec5; margin-bottom:4px;">Timeframe:</label>
‎                <select id="tf-select" style="width:100%; padding:7px; background:#1e2732; color:#fff; border:1px solid #37474f; border-radius:6px; outline:none;">
‎                    <option value="1M">1 Minute</option>
‎                    <option value="5M">5 Minutes</option>
‎                    <option value="15M">15 Minutes</option>
‎                </select>
‎            </div>
‎            <div style="flex:1;">
‎                <label style="display:block; color:#b0bec5; margin-bottom:4px;">Risk ($):</label>
‎                <input id="risk-input" type="number" value="10" style="width:100%; box-sizing:border-box; padding:7px; background:#1e2732; color:#fff; border:1px solid #37474f; border-radius:6px; outline:none;">
‎            </div>
‎        </div>
‎
‎        <button id="analyze-btn" style="width:100%; padding:10px; background:linear-gradient(90deg, #00c853, #00e676); color:#000; border:none; border-radius:6px; font-weight:bold; font-size:13px; cursor:pointer; letter-spacing:0.5px;">
‎            ⚡ ANALYZE SETUP
‎        </button>
‎
‎        <div id="result-box" style="margin-top:12px; padding:10px; background:#0a0e12; border-radius:8px; border:1px dashed #37474f; text-align:center; display:none;">
‎            <div id="signal-dir" style="font-size:16px; font-weight:bold; margin-bottom:4px;"></div>
‎            <div id="signal-meta" style="font-size:11px; color:#90a4ae;"></div>
‎        </div>
‎    `;
‎
‎    panel.appendChild(header);
‎    panel.appendChild(body);
‎    document.body.appendChild(panel);
‎
‎    // রিয়েল-টাইম ক্যান্ডেল কাউন্টডাউন টাইমার (১ মিনিট ক্যান্ডেল অনুযায়ী)
‎    const timerInterval = setInterval(() => {
‎        const now = new Date();
‎        const secLeft = 60 - now.getSeconds();
‎        const formatted = secLeft < 10 ? '00:0' + secLeft : '00:' + secLeft;
‎        const timerEl = document.getElementById('candle-timer');
‎        if (timerEl) {
‎            timerEl.innerText = formatted;
‎            timerEl.style.color = secLeft <= 10 ? '#ff5252' : '#ffca28';
‎        }
‎    }, 1000);
‎
‎    // অ্যানালাইসিস ও রিস্ক হিসাব ফাংশন
‎    document.getElementById('analyze-btn').onclick = function() {
‎        const btn = this;
‎        const resBox = document.getElementById('result-box');
‎        const dirEl = document.getElementById('signal-dir');
‎        const metaEl = document.getElementById('signal-meta');
‎        const pair = document.getElementById('pair-select').value;
‎        const tf = document.getElementById('tf-select').value;
‎        const risk = parseFloat(document.getElementById('risk-input').value) || 10;
‎
‎        btn.innerText = '⏳ SCANNING CHART...';
‎        btn.disabled = true;
‎        resBox.style.display = 'none';
‎
‎        setTimeout(() => {
‎            btn.innerText = '⚡ ANALYZE SETUP';
‎            btn.disabled = false;
‎            resBox.style.display = 'block';
‎
‎            // সময় ও মার্কেট মুভমেন্ট সিমুলেশন লজিক
‎            const now = new Date();
‎            const isBullish = (now.getSeconds() + pair.length) % 2 === 0;
‎            const nextMartingale = (risk * 2.2).toFixed(2);
‎
‎            if (isBullish) {
‎                dirEl.innerHTML = '▲ CALL / BUY ZONE';
‎                dirEl.style.color = '#00e676';
‎                resBox.style.borderColor = '#00e676';
‎            } else {
‎                dirEl.innerHTML = '▼ PUT / SELL ZONE';
‎                dirEl.style.color = '#ff5252';
‎                resBox.style.borderColor = '#ff5252';
‎            }
‎
‎            metaEl.innerHTML = `${pair} (${tf}) • Next Step: <b style="color:#fff;">$${nextMartingale}</b>`;
‎        }, 1200);
‎    };
‎
‎    // মোবাইল ও পিসি ড্র্যাগ (Drag) সাপোর্ট
‎    let isDrag = false, offX = 0, offY = 0;
‎    const startDrag = (x, y) => { isDrag = true; offX = x - panel.offsetLeft; offY = y - panel.offsetTop; };
‎    const moveDrag = (x, y) => { if (!isDrag) return; panel.style.left = (x - offX) + 'px'; panel.style.top = (y - offY) + 'px'; panel.style.right = 'auto'; };
‎
‎    header.addEventListener('touchstart', e => startDrag(e.touches[0].clientX, e.touches[0].clientY));
‎    document.addEventListener('touchmove', e => { if (isDrag) moveDrag(e.touches[0].clientX, e.touches[0].clientY); });
‎    document.addEventListener('touchend', () => isDrag = false);
‎
‎    header.onmousedown = e => startDrag(e.clientX, e.clientY);
‎    document.onmousemove = e => { if (isDrag) moveDrag(e.clientX, e.clientY); };
‎    document.onmouseup = () => isDrag = false;
‎})();
‎
