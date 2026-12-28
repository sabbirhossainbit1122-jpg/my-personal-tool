(function() {
    const existing = document.getElementById('ai-scan-panel');
    if (existing) { existing.remove(); return; }

    // ফুল-স্ক্রিন স্ক্যানার লাইন তৈরি (ভিজ্যুয়াল ইফেক্ট)
    const scannerLine = document.createElement('div');
    scannerLine.id = 'ai-screen-scanner';
    scannerLine.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 3px;
        background: linear-gradient(90deg, transparent, #00e676, #00b0ff, transparent);
        box-shadow: 0 0 15px #00e676, 0 0 30px #00b0ff;
        z-index: 999998;
        display: none;
        pointer-events: none;
    `;
    document.body.appendChild(scannerLine);

    // মেইন প্যানেল
    const panel = document.createElement('div');
    panel.id = 'ai-scan-panel';
    panel.style.cssText = `
        position: fixed;
        top: 60px;
        right: 15px;
        width: 265px;
        background: linear-gradient(145deg, #0b0f14, #151c24);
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
            <span style="height:8px; width:8px; background:#00e676; border-radius:50%; display:inline-block;"></span>
            <span style="font-weight:bold; font-size:13px; color:#00e676;">AI VISION SCANNER</span>
        </div>
    `;

    const closeBtn = document.createElement('span');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = 'cursor:pointer; font-size:15px; color:#90a4ae; padding:2px 6px;';
    closeBtn.onclick = () => { 
        clearInterval(timerInterval); 
        panel.remove(); 
        scannerLine.remove();
    };
    header.appendChild(closeBtn);

    // বডি
    const body = document.createElement('div');
    body.style.cssText = 'padding: 14px; font-size: 12px;';
    body.innerHTML = `
        <div style="display:flex; justify-content:space-between; background:#070a0d; padding:8px 10px; border-radius:6px; margin-bottom:10px; border:1px solid #1e2832;">
            <span style="color:#90a4ae;">Next Candle:</span>
            <span id="candle-timer" style="color:#ffca28; font-weight:bold; font-family:monospace; font-size:13px;">00:00</span>
        </div>

        <label style="display:block; color:#b0bec5; margin-bottom:4px;">Target Asset:</label>
        <select id="pair-select" style="width:100%; padding:7px; background:#1c2530; color:#fff; border:1px solid #37474f; border-radius:6px; margin-bottom:10px; outline:none;">
            <option value="EUR/USD">EUR/USD</option>
            <option value="GBP/USD">GBP/USD</option>
            <option value="USD/JPY">USD/JPY</option>
            <option value="AUD/CAD">AUD/CAD (OTC)</option>
            <option value="XAU/USD">GOLD (XAU/USD)</option>
        </select>

        <div style="display:flex; gap:8px; margin-bottom:12px;">
            <div style="flex:1;">
                <label style="display:block; color:#b0bec5; margin-bottom:4px;">Timeframe:</label>
                <select id="tf-select" style="width:100%; padding:7px; background:#1c2530; color:#fff; border:1px solid #37474f; border-radius:6px; outline:none;">
                    <option value="1M">1 Min</option>
                    <option value="5M">5 Min</option>
                </select>
            </div>
            <div style="flex:1;">
                <label style="display:block; color:#b0bec5; margin-bottom:4px;">Amount ($):</label>
                <input id="risk-input" type="number" value="10" style="width:100%; box-sizing:border-box; padding:7px; background:#1c2530; color:#fff; border:1px solid #37474f; border-radius:6px; outline:none;">
            </div>
        </div>

        <button id="start-scan-btn" style="width:100%; padding:10px; background:linear-gradient(90deg, #00c853, #00e676); color:#000; border:none; border-radius:6px; font-weight:bold; font-size:13px; cursor:pointer;">
            ▶ START AI SCAN
        </button>

        <div id="scan-status" style="margin-top:10px; font-size:11px; color:#00b0ff; text-align:center; display:none;"></div>

        <div id="result-box" style="margin-top:10px; padding:10px; background:#070a0d; border-radius:8px; border:1px dashed #37474f; text-align:center; display:none;">
            <div id="signal-dir" style="font-size:16px; font-weight:bold; margin-bottom:4px;"></div>
            <div id="signal-meta" style="font-size:11px; color:#90a4ae;"></div>
        </div>
    `;

    panel.appendChild(header);
    panel.appendChild(body);
    document.body.appendChild(panel);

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

    // ফুল-স্ক্রিন স্ক্যান অ্যানিমেশন ও রেজাল্ট
    document.getElementById('start-scan-btn').onclick = function() {
        const btn = this;
        const statusEl = document.getElementById('scan-status');
        const resBox = document.getElementById('result-box');
        const dirEl = document.getElementById('signal-dir');
        const metaEl = document.getElementById('signal-meta');
        const pair = document.getElementById('pair-select').value;
        const tf = document.getElementById('tf-select').value;
        const amt = parseFloat(document.getElementById('risk-input').value) || 10;

        btn.disabled = true;
        btn.innerText = 'SCANNING SCREEN...';
        resBox.style.display = 'none';
        statusEl.style.display = 'block';
        statusEl.innerText = '🔍 Analyzing screen viewport & price zones...';

        // স্ক্রিন স্ক্যান অ্যানিমেশন চালু
        scannerLine.style.display = 'block';
        let pos = 0;
        let direction = 1;
        const scanAnim = setInterval(() => {
            pos += 12 * direction;
            if (pos >= window.innerHeight) direction = -1;
            if (pos <= 0) direction = 1;
            scannerLine.style.top = pos + 'px';
        }, 16);

        setTimeout(() => {
            clearInterval(scanAnim);
            scannerLine.style.display = 'none';
            statusEl.style.display = 'none';
            btn.disabled = false;
            btn.innerText = '▶ START AI SCAN';
            resBox.style.display = 'block';

            // ভিজ্যুয়াল আউটপুট (শুধুমাত্র ডেমো/অ্যানালাইসিস প্রদর্শনের জন্য)
            const isUp = (new Date().getSeconds() + pair.length) % 2 === 0;
            if (isUp) {
                dirEl.innerHTML = '▲ CALL (SIMULATED)';
                dirEl.style.color = '#00e676';
                resBox.style.borderColor = '#00e676';
            } else {
                dirEl.innerHTML = '▼ PUT (SIMULATED)';
                dirEl.style.color = '#ff5252';
                resBox.style.borderColor = '#ff5252';
            }
            metaEl.innerHTML = `${pair} (${tf}) • Suggested Size: <b>$${amt}</b><br><span style="color:#ffca28;font-size:10px;">Manual confirmation required</span>`;
        }, 2500);
    };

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
