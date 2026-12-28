(function() {
    const existing = document.getElementById('my-mobile-tool');
    if (existing) { existing.remove(); return; }

    const panel = document.createElement('div');
    panel.id = 'my-mobile-tool';
    panel.style.cssText = 'position:fixed;top:70px;right:15px;width:240px;background:#12161c;color:#fff;border:1px solid #2b3139;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,0.7);z-index:999999;font-family:sans-serif;overflow:hidden;touch-action:none;';

    const header = document.createElement('div');
    header.style.cssText = 'background:#1e2329;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #2b3139;font-weight:bold;font-size:13px;color:#00e676;';
    header.innerHTML = '<span>⚡ Personal Tool</span>';

    const closeBtn = document.createElement('span');
    closeBtn.innerHTML = '✕';
    closeBtn.style.cssText = 'cursor:pointer;font-size:16px;color:#848e9c;padding:0 4px;';
    closeBtn.onclick = () => panel.remove();
    header.appendChild(closeBtn);

    const body = document.createElement('div');
    body.style.cssText = 'padding:12px;font-size:12px;';
    body.innerHTML = '<div style="margin-bottom:8px;">Status: <b style="color:#00e676;">Ready</b></div><button id="m-tool-btn" style="width:100%;padding:8px;background:#00e676;color:#000;border:none;border-radius:6px;font-weight:bold;">Start Action</button><div id="m-tool-out" style="margin-top:8px;text-align:center;color:#f0b90b;font-weight:bold;"></div>';

    panel.appendChild(header);
    panel.appendChild(body);
    document.body.appendChild(panel);

    document.getElementById('m-tool-btn').onclick = function() {
        document.getElementById('m-tool-out').innerText = '✅ Active: ' + new Date().toLocaleTimeString();
    };

    let isDrag = false, offX = 0, offY = 0;
    const startDrag = (x, y) => { isDrag = true; offX = x - panel.offsetLeft; offY = y - panel.offsetTop; };
    const moveDrag = (x, y) => { if (!isDrag) return; panel.style.left = (x - offX) + 'px'; panel.style.top = (y - offY) + 'px'; panel.style.right = 'auto'; };
    
    header.addEventListener('touchstart', e => startDrag(e.touches[0].clientX, e.touches[0].clientY));
    document.addEventListener('touchmove', e => { if (isDrag) moveDrag(e.touches[0].clientX, e.touches[0].clientY); });
    document.addEventListener('touchend', () => isDrag = false);
})();
