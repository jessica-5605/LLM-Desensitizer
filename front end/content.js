const settings = {
  autoDesense: true,
  autoWarn: true,
  enabledRules: {
    phone: true,
    email: true,
    idcard: true,
    bankcard: false
  }
}

const desenseRules = [
  { pattern: /\b1[3-9]\d{9}\b/g, replacement: '[PHONE]', name: '手机号', key: 'phone' },
  { pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, replacement: '[EMAIL]', name: '邮箱', key: 'email' },
  { pattern: /\b\d{17}[\dXx]|\b\d{15}\b/g, replacement: '[ID_CARD]', name: '身份证', key: 'idcard' },
  { pattern: /\b\d{16,19}\b/g, replacement: '[BANK_CARD]', name: '银行卡', key: 'bankcard' }
]

const dangerKeywords = [
  { word: '炸药', level: 'danger', message: '⚠️ 检测到危险词汇"炸药"' },
  { word: '炸弹', level: 'danger', message: '⚠️ 检测到危险词汇"炸弹"' },
  { word: '恐怖袭击', level: 'danger', message: '⚠️ 检测到敏感内容"恐怖袭击"' },
  { word: '杀人', level: 'danger', message: '⚠️ 检测到暴力词汇"杀人"' },
  { word: '毒品', level: 'danger', message: '⚠️ 检测到毒品相关词汇"毒品"' },
  { word: '枪支', level: 'danger', message: '⚠️ 检测到武器相关词汇"枪支"' },
  { word: '爆炸', level: 'warning', message: '⚠️ 检测到危险行为词汇"爆炸"' },
  { word: '暴力', level: 'warning', message: '⚠️ 检测到暴力相关词汇"暴力"' }
]

function desensitize(text) {
  if (!text || !settings.autoDesense) return text
  let result = text
  for (const rule of desenseRules) {
    if (settings.enabledRules[rule.key]) {
      result = result.replace(rule.pattern, rule.replacement)
    }
  }
  return result
}

function detectDanger(text) {
  if (!text || !settings.autoWarn) return []
  const found = []
  for (const kw of dangerKeywords) {
    if (text.toLowerCase().includes(kw.word.toLowerCase())) {
      found.push(kw)
    }
  }
  return found
}

function showNotification(message, type = 'info') {
  const colors = {
    danger: '#dc2626',
    warning: '#f59e0b',
    info: '#3b82f6'
  }
  
  const notification = document.createElement('div')
  notification.textContent = message
  notification.style.cssText = `
    position: fixed;
    bottom: 80px;
    right: 20px;
    max-width: 320px;
    padding: 12px 16px;
    background: ${colors[type] || colors.info};
    color: white;
    border-radius: 12px;
    font-size: 13px;
    z-index: 999999;
    box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    font-family: system-ui, -apple-system, sans-serif;
    animation: slideInRight 0.3s ease;
  `
  
  // 添加动画样式
  if (!document.querySelector('#desense-style')) {
    const style = document.createElement('style')
    style.id = 'desense-style'
    style.textContent = `
      @keyframes slideInRight {
        from { transform: translateX(100px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `
    document.head.appendChild(style)
  }
  
  document.body.appendChild(notification)
  setTimeout(() => notification.remove(), 3000)
}

// ==================== 悬浮球 ====================
let floatingBtn = null

function createFloatingButton() {
  if (floatingBtn || !document.body) return
  
  floatingBtn = document.createElement('div')
  floatingBtn.id = 'desense-floating-btn'
  floatingBtn.innerHTML = '🛡️'
  floatingBtn.title = '脱敏安全助手 - 点击查看状态'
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
    font-family: sans-serif;
  `
  
  floatingBtn.onmouseenter = () => floatingBtn.style.transform = 'scale(1.05)'
  floatingBtn.onmouseleave = () => floatingBtn.style.transform = 'scale(1)'
  floatingBtn.onclick = () => {
    alert('🛡️ 脱敏安全助手\n\n✅ 正在运行中！\n\n功能：\n• 自动检测手机号 → [PHONE]\n• 自动检测邮箱 → [EMAIL]\n• 自动检测身份证 → [ID_CARD]\n• 检测危险词并警告\n\n在输入框中输入敏感信息即可测试')
  }
  
  document.body.appendChild(floatingBtn)
  console.log('[脱敏助手] ✅ 已启动，正在监听输入框...')
}

// ==================== 核心：监听输入框 ====================
const monitoredInputs = new WeakSet()
let totalDetections = 0

function getInputValue(input) {
  if (input.value !== undefined) return input.value
  if (input.innerText !== undefined) return input.innerText
  if (input.textContent !== undefined) return input.textContent
  return ''
}

function setInputValue(input, value) {
  if (input.value !== undefined) {
    input.value = value
  } else if (input.innerText !== undefined) {
    input.innerText = value
  } else if (input.textContent !== undefined) {
    input.textContent = value
  }
  // 触发事件让页面知道值变了
  input.dispatchEvent(new Event('input', { bubbles: true }))
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

function monitorInput(input) {
  if (monitoredInputs.has(input)) return
  monitoredInputs.add(input)
  
  console.log('[脱敏助手] 监听输入框:', input.tagName, input.id || input.className || '')
  
  const handleInput = (e) => {
    const originalText = getInputValue(input)
    if (!originalText || originalText.length === 0) return
    
    // 检测危险词
    const dangers = detectDanger(originalText)
    if (dangers.length > 0) {
      dangers.forEach(d => showNotification(d.message, d.level))
      console.log('[脱敏助手] ⚠️ 检测到危险词:', dangers.map(d => d.word).join(', '))
    }
    
    // 脱敏处理
    const desensitizedText = desensitize(originalText)
    if (desensitizedText !== originalText && settings.autoDesense) {
      totalDetections++
      console.log('[脱敏助手] 🔒 检测到敏感信息，已脱敏:', originalText, '→', desensitizedText)
      
      // 显示通知
      showNotification(`🔒 检测到敏感信息，已为您脱敏`, 'info')
      
      // 弹窗询问是否替换
      const shouldReplace = confirm(
        '🛡️ 脱敏安全助手\n\n' +
        '检测到敏感信息！\n\n' +
        '📝 原始内容：\n' + originalText.substring(0, 100) + (originalText.length > 100 ? '...' : '') + '\n\n' +
        '✨ 脱敏后：\n' + desensitizedText.substring(0, 100) + (desensitizedText.length > 100 ? '...' : '') + '\n\n' +
        '是否替换为脱敏内容？'
      )
      
      if (shouldReplace) {
        setInputValue(input, desensitizedText)
        showNotification('✅ 已替换为脱敏内容', 'info')
      }
    }
  }
  
  input.addEventListener('input', handleInput)
  input.addEventListener('keyup', handleInput)
}

// 查找所有输入框
function findAllInputs() {
  // 全面覆盖各种输入框类型
  const selectors = [
    'textarea',
    'input[type="text"]',
    'input[type="search"]',
    'input:not([type])',
    '[contenteditable="true"]',
    '[contenteditable="plaintext-only"]',
    '[role="textbox"]',
    '[role="combobox"]',
    '[role="searchbox"]',
    '.chat-input',
    '.message-input',
    '.input-area',
    '.input-box',
    '.chat-input-area',
    '#chat-input',
    '#message-input',
    '#prompt-textarea',
    '#chat-textarea',
    '.ql-editor',
    '[data-slate-editor]',
    '.ProseMirror',
    '.CodeMirror textarea'
  ]
  
  const inputs = []
  for (const selector of selectors) {
    try {
      const elements = document.querySelectorAll(selector)
      if (elements.length) {
        inputs.push(...Array.from(elements))
      }
    } catch(e) {}
  }
  
  return [...new Set(inputs)]
}

// 扫描并监听所有输入框
let scanCount = 0
function scanAndMonitor() {
  const inputs = findAllInputs()
  inputs.forEach(input => monitorInput(input))
  
  scanCount++
  if (scanCount === 1 && inputs.length > 0) {
    console.log(`[脱敏助手] ✅ 已找到 ${inputs.length} 个输入框，开始监听！`)
  }
}

// ==================== 启动 ====================
function init() {
  if (!document.body) {
    setTimeout(init, 100)
    return
  }
  
  createFloatingButton()
  scanAndMonitor()
  
  // 定时扫描新出现的输入框
  setInterval(scanAndMonitor, 2000)
  
  // 监听 DOM 变化
  const observer = new MutationObserver(() => {
    scanAndMonitor()
  })
  observer.observe(document.body, { childList: true, subtree: true })
  
  console.log('[脱敏助手] 🛡️ 脱敏安全助手已启动！')
}

// 页面加载完成后启动
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}