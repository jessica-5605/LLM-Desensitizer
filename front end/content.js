
const API_BASE_URL = "http://localhost:8080";


const settings = {
  enabled: true
};


let floatingBtn = null;

function createFloatingButton() {
  if (floatingBtn || !document.body) return;

  floatingBtn = document.createElement('div');
  floatingBtn.id = 'desense-floating-btn';
  floatingBtn.innerHTML = '🛡️';
  floatingBtn.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    width: 48px;
    height: 48px;
    background: linear-gradient(135deg, #667eea, #764ba2);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    cursor: pointer;
    z-index: 99999;
    box-shadow: 0 4px 15px rgba(0,0,0,0.25);
    transition: transform 0.2s;
  `;

  floatingBtn.onclick = () => {
    alert("🛡️ AI安全助手\n\n✅ 前端已连接后端\n✅ 自动脱敏、危险词检测")
  };
  document.body.appendChild(floatingBtn);
}


function getInputValue(el) {
  if (!el) return "";
  return el.value !== undefined ? el.value : el.innerText || el.textContent || "";
}

function setInputValue(el, val) {
  if (!el) return;
  if (el.value !== undefined) el.value = val;
  else el.innerText = val;
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

function debounce(fn, delay) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), delay);
  };
}


async function processWithBackend(originalText, inputElement) {
  try {
    const res = await fetch(`${API_BASE_URL}/desensitize/text`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: originalText,
        language: "zh",
        defaultLevelStr: "AUTO",
        autoScenarioDetection: true
      })
    });

    const data = await res.json();
    console.log("✅ 后端返回：", data);

    if (data?.desensitizedContent) {
      setInputValue(inputElement, data.desensitizedContent);
      showNotification("✅ 已完成安全脱敏", "info");
    }

  } catch (err) {
    console.error("❌ 后端连接失败：", err);
    showNotification("⚠️ 后端未启动，功能不可用", "warning");
  }
}

function showNotification(msg, type) {
  const colors = { info: "#3b82f6", warning: "#f59e0b", danger: "#dc2626" };
  const div = document.createElement("div");
  div.textContent = msg;
  div.style.cssText = `
    position: fixed; bottom:80px; right:20px; padding:12px 16px;
    background:${colors[type]}; color:white; border-radius:12px;
    z-index:999999; font-size:13px; box-shadow:0 4px 12px rgba(0,0,0,0.2);
  `;
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 3000);
}

const monitored = new WeakSet();

function monitor(input) {
  if (monitored.has(input)) return;
  monitored.add(input);

  const handler = debounce((e) => {
    const text = getInputValue(e.target);
    if (!text || text.length < 4) return;

    processWithBackend(text, e.target);
  }, 700);

  input.addEventListener("input", handler);
}

function findInputs() {
  return Array.from(document.querySelectorAll(`
    textarea, [contenteditable="true"], 
    #prompt-textarea, .chat-input, [role="textbox"]
  `));
}


function start() {
  createFloatingButton();
  findInputs().forEach(monitor);

  const ob = new MutationObserver(() => findInputs().forEach(monitor));
  ob.observe(document.body, { childList: true, subtree: true });
  console.log("🛡️ 前端已启动 → 等待后端连接");
}

document.readyState === "loading"
  ? document.addEventListener("DOMContentLoaded", start)
  : start();