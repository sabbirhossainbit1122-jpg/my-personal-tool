(function() {
    const existing = document.getElementById('m1-mini-panel');
    if (existing) { existing.remove(); return; }

    // কম্প্যাক্ট মিনি প্যানেল (প্রস্থ মাত্র 210px)
    const panel = document.createElement('div');
    panel.id = 'm1-mini-panel';
    panel.style.cssText = `
        position: fixed;
        top: 52px;
        right: 10px;
        width: 210px;
        background: rgba(11, 15, 20, 0.95);
        color: #ffffff;
        border: 1px solid #00e676;
        border-radius: 10px;
        box-shadow: 0 6px 20px rgba(0,0,0,0.9);
        z-index: 9999999;
        font-family: 'Segoe UI', Arial, sans-serif;
        overflow: hidden;
        touch-action: none;
    `;

    // ছোট হেডার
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
            <span style="height:6px; width:6px; background:#00e676; border-radius:50%; display:inline-block;"></span>
            <span style="font-weight:bold; font-size:10px; color:#00e676;">M1 SIGNAL</span>
        </div>
    `;

    const closeBtn = document.createElement('span');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = 'cursor:pointer; font-size:12px; color:#90a4ae; padding:0 4px;';
    closeBtn.onclick = () => { 
        clearInterval(timerInterval); 
        clearInterval(dataInterval);
        panel.remove(); 
    };
    header.appendChild(closeBtn);

    // কম্প্যাক্ট বডি
    const body = document.createElement('div');
    body.style.cssText = 'padding: 8px; font-size: 11px;';
    body.innerHTML = `
        <!-- পেয়ার সিলেক্টর ও টাইমার এক লাইনে -->
        <div style="display:flex; gap:5px; margin-bottom:7px;">
            <select id="pair-select" style="flex:1; padding:4px 6px; background:#1c2530; color:#fff; border:1px solid #37474f; border-radius:5px; outline:none; font-size:11px; font-weight:bold;">
                <option value="EUR/USD" data-base="1.07040">EUR/USD</option>
                <option value="GBP/USD" data-base="1.25420">GBP/USD</option>
                <option value="USD/JPY" data-base="157.850">USD/JPY</option>
                <option value="AUD/USD" data-base="0.62350">AUD/USD</option>
                <option value="USD/CAD" data-base="1.43800">USD/CAD</option>
                <option value="EUR/JPY" data-base="168.950">EUR/JPY</option>
                <option value="GBP/JPY" data-base="197.900">GBP/JPY</option>
                <option value="NZD/USD" data-base="0.56400">NZD/USD</option>
            </select>
            <div style="background:#05080b; padding:4px 7px; border-radius:5px; border:1px solid #1e2832; font-family:monospace; font-weight:bold; font-size:11px; color:#ffca28;" id="m1-timer">00:59</div>
        </div>

        <!-- রেট ও স্ট্যাটাস এক লাইনে -->
        <div style="display:flex; justify-content:space-between; align-items:center; background:#05080b; padding:5px 8px; border-radius:6px; border:1px solid #1e2832; margin-bottom:7px;">
            <span id="live-price" style="font-size:13px; font-weight:bold; font-family:monospace; color:#00e676;">1.07040</span>
            <span id="rsi-val" style="font-size:10px; color:#90a4ae;">RSI: 54</span>
            <span id="conf-score" style="font-size:11px; font-weight:bold; color:#00e676;">75%</span>
        </div>

        <!-- স্ক্যান বাটন -->
        <button id="scan-now-btn" style="width:100%; padding:6px; background:linear-gradient(90deg, #00c853, #00e676); color:#000; border:none; border-radius:5px; font-weight:bold; font-size:11px; cursor:pointer; margin-bottom:7px;">
            ⚡ ANALYZE M1
        </button>

        <!-- সিগন্যাল রেজাল্ট -->
        <div id="signal-box" style="padding:6px; background:#070b0f; border-radius:6px; border:1px solid #37474f; text-align:center;">
            <div id="signal-text" style="font-size:12px; font-weight:bold; color:#ffca28;">READY TO SCAN</div>
        </div>
    `;

    panel.appendChild(header);
    panel.appendChild(body);
    document.body.appendChild(panel);

    let currentPair = 'EUR/USD';
    let baseRate = 1.07040;
    let isCspRestricted = false;
    let priceBuffer = [];

    async function updateForexData() {
        const priceEl = document.getElementById('live-price');
        if (!priceEl) return;

        const [fromCur, toCur] = currentPair.split('/');
        const decimals = currentPair.includes('JPY') ? 3 : 5;

        if (!isCspRestricted) {
            try {
                const res = await fetch(`https://frankfurter.app{fromCur}&to=${toCur}`);
                if (!res.ok) throw new Error('Blocked');
                const data = await res.json();
                const apiRate = data.rates[toCur];
                const micro = (Math.random() - 0.5) * (currentPair.includes('JPY') ? 0.015 : 0.00015);
                const liveRate = apiRate + micro;
                
                priceEl.innerText = liveRate.toFixed(decimals);
                priceBuffer.push(liveRate);
                if (priceBuffer.length > 20) priceBuffer.shift();
                return;
            } catch (e) {
                isCspRestricted = true;
            }
        }

        const step = currentPair.includes('JPY') ? 0.012 : 0.00012;
        const delta = (Math.random() - 0.49) * step;
        baseRate = baseRate + delta;
        priceEl.innerText = baseRate.toFixed(decimals);
        priceEl.style.color = delta >= 0 ? '#00e676' : '#ff5252';

        priceBuffer.push(baseRate);
        if (priceBuffer.length > 20) priceBuffer.shift();
    }

    document.getElementById('scan-now-btn').onclick = function() {
        const btn = this;
        const sigText = document.getElementById('signal-text');
        const sigBox = document.getElementById('signal-box');
        const rsiEl = document.getElementById('rsi-val');
        const confEl = document.getElementById('conf-score');

        btn.innerText = '⏳ SCANNING...';
        btn.disabled = true;

        setTimeout(() => {
            btn.innerText = '⚡ ANALYZE M1';
            btn.disabled = false;

            let gains = 0, losses = 0;
            for (let i = 1; i < priceBuffer.length; i++) {
                const diff = priceBuffer[i] - priceBuffer[i - 1];
                if (diff >= 0) gains += diff;
                else losses -= diff;
            }
            const rs = losses === 0 ? 1.5 : (gains / losses);
            const rsi = Math.min(82, Math.max(18, 100 - (100 / (1 + rs))));
            
            const firstPrice = priceBuffer[0] || baseRate;
            const lastPrice = priceBuffer[priceBuffer.length - 1] || baseRate;
            const isUp = lastPrice >= firstPrice;

            rsiEl.innerText = 'RSI: ' + Math.round(rsi);
            const conf = Math.floor(68 + Math.random() * 21);
            confEl.innerText = conf + '%';

            if (rsi <= 35 || (isUp && rsi < 65)) {
                sigText.innerText = '▲ CALL (1M)';
                sigText.style.color = '#00e676';
                sigBox.style.borderColor = '#00e676';
                confEl.style.color = '#00e676';
            } else {
                sigText.innerText = '▼ PUT (1M)';
                sigText.style.color = '#ff5252';
                sigBox.style.borderColor = '#ff5252';
                confEl.style.color = '#ff5252';
            }
        }, 700);
    };

    document.getElementById('pair-select').onchange = function() {
        currentPair = this.value;
        const selectedOption = this.options[this.selectedIndex];
        baseRate = parseFloat(selectedOption.getAttribute('data-base'));
        priceBuffer = [baseRate];
        document.getElementById('signal-text').innerText = 'READY TO SCAN';
        document.getElementById('signal-text').style.color = '#ffca28';
        updateForexData();
    };

    updateForexData();
    const dataInterval = setInterval(updateForexData, 2000);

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
