import { parseMarkdownToTree, getTreeStats, buildXmindBytes } from '@core/index.js';
import { renderLatexToPngBrowser } from './math-renderer.js';
import { renderMindMapPreview } from './preview.js';
import { PRESETS, AI_PROMPTS } from './presets.js';

const mdInput = document.getElementById('mdInput');
const presetSelect = document.getElementById('presetSelect');
const themeSelect = document.getElementById('themeSelect');
const layoutSelect = document.getElementById('layoutSelect');
const modeSelect = document.getElementById('modeSelect');
const unicodeToggle = document.getElementById('unicodeToggle');
const exportBtn = document.getElementById('exportBtn');
const exportLabel = document.getElementById('exportLabel');
const importBtn = document.getElementById('importBtn');
const fileInput = document.getElementById('fileInput');
const clearBtn = document.getElementById('clearBtn');
const statsPill = document.getElementById('statsPill');
const previewViewport = document.getElementById('previewViewport');
const previewStage = document.getElementById('previewStage');
const zoomInBtn = document.getElementById('zoomInBtn');
const zoomOutBtn = document.getElementById('zoomOutBtn');
const zoomResetBtn = document.getElementById('zoomResetBtn');
const zoomLabel = document.getElementById('zoomLabel');
const editorPane = document.getElementById('editorPane');
const dropOverlay = document.getElementById('dropOverlay');
const paneDivider = document.getElementById('paneDivider');
const toastEl = document.getElementById('toast');
const promptBtn = document.getElementById('promptBtn');
const promptModal = document.getElementById('promptModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelPromptBtn = document.getElementById('cancelPromptBtn');
const copyPromptBtn = document.getElementById('copyPromptBtn');
const promptTextarea = document.getElementById('promptTextarea');
const promptDesc = document.getElementById('promptDesc');
const promptTabs = document.querySelectorAll('.prompt-tab');

let currentTree = null;
let currentFilename = PRESETS.complex.filename;
let zoom = 0.88;
let panX = 0;
let panY = 0;
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

function applyTransform() {
  previewStage.style.transform = `translate(calc(-50% + ${panX}px), calc(-50% + ${panY}px)) scale(${zoom})`;
  zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
}

let renderTimer = null;
function schedulePreviewRender() {
  clearTimeout(renderTimer);
  renderTimer = setTimeout(updatePreview, 120);
}

function updatePreview() {
  const md = mdInput.value;
  currentTree = parseMarkdownToTree(md, {
    defaultTitle: currentFilename.replace(/\.xmind$/i, ''),
    inlineUnicode: unicodeToggle.checked,
  });

  const stats = getTreeStats(currentTree);
  const noteSuffix = stats.notes > 0 ? ` · ${stats.notes} 备注` : '';
  statsPill.textContent = `${stats.topics} 节点 · ${stats.equations} 公式${noteSuffix}`;

  renderMindMapPreview(previewStage, currentTree, {
    theme: themeSelect.value,
    layout: layoutSelect.value,
  });
}

function loadPreset(key) {
  const preset = PRESETS[key];
  if (!preset) return;
  mdInput.value = preset.content;
  currentFilename = preset.filename;
  panX = 0;
  panY = 0;
  zoom = 0.85;
  applyTransform();
  updatePreview();
}

async function handleExport() {
  if (!currentTree) updatePreview();
  exportBtn.disabled = true;
  exportLabel.textContent = '渲染公式中...';

  try {
    const { bytes, stats } = await buildXmindBytes(currentTree, {
      renderLatex: renderLatexToPngBrowser,
      equationMode: modeSelect.value,
      theme: themeSelect.value,
      layout: layoutSelect.value,
      exSize: 7.8,
      dpr: 3,
      onProgress: (done, total) => {
        if (total > 0) {
          exportLabel.textContent = `渲染公式 ${done}/${total}...`;
        }
      },
    });

    const blob = new Blob([bytes], { type: 'application/vnd.xmind.workbook' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeTitle = (currentTree.title || 'mindmap').replace(/[\\/:*?"<>|]/g, '_').slice(0, 60);
    a.href = url;
    a.download = `${safeTitle}.xmind`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast(`导出成功！共 ${stats.topics} 节点、${stats.equations} 个公式`);
  } catch (err) {
    console.error(err);
    showToast(`导出失败：${err.message}`);
  } finally {
    exportBtn.disabled = false;
    exportLabel.textContent = '导出 .xmind';
  }
}

// Event bindings
mdInput.addEventListener('input', schedulePreviewRender);
presetSelect.addEventListener('change', (e) => loadPreset(e.target.value));
themeSelect.addEventListener('change', updatePreview);
layoutSelect.addEventListener('change', updatePreview);
unicodeToggle.addEventListener('change', updatePreview);
exportBtn.addEventListener('click', handleExport);

importBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  mdInput.value = await file.text();
  currentFilename = file.name.replace(/\.(md|markdown|txt)$/i, '.xmind');
  updatePreview();
  showToast(`已导入 ${file.name}`);
  fileInput.value = '';
});

clearBtn.addEventListener('click', () => {
  mdInput.value = '# 新建思维导图\n\n## 分支 1\n- 示例公式：$E = mc^2$\n';
  currentFilename = '新建思维导图.xmind';
  updatePreview();
  mdInput.focus();
});

// Drag & Drop .md file into editor pane
let dragCounter = 0;
editorPane.addEventListener('dragenter', (e) => {
  e.preventDefault();
  dragCounter++;
  dropOverlay.classList.add('visible');
});
editorPane.addEventListener('dragover', (e) => e.preventDefault());
editorPane.addEventListener('dragleave', () => {
  dragCounter--;
  if (dragCounter <= 0) {
    dragCounter = 0;
    dropOverlay.classList.remove('visible');
  }
});
editorPane.addEventListener('drop', async (e) => {
  e.preventDefault();
  dragCounter = 0;
  dropOverlay.classList.remove('visible');
  const file = e.dataTransfer?.files?.[0];
  if (!file) return;
  mdInput.value = await file.text();
  currentFilename = file.name.replace(/\.(md|markdown|txt)$/i, '.xmind');
  updatePreview();
  showToast(`已导入 ${file.name}`);
});

// Pan & Zoom on preview viewport
let isPanning = false;
let panStartX = 0;
let panStartY = 0;

previewViewport.addEventListener('mousedown', (e) => {
  if (e.target.closest('a')) return;
  isPanning = true;
  panStartX = e.clientX - panX;
  panStartY = e.clientY - panY;
  previewViewport.classList.add('panning');
});

window.addEventListener('mousemove', (e) => {
  if (!isPanning) return;
  panX = e.clientX - panStartX;
  panY = e.clientY - panStartY;
  applyTransform();
});

window.addEventListener('mouseup', () => {
  if (!isPanning) return;
  isPanning = false;
  previewViewport.classList.remove('panning');
});

previewViewport.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.08 : 0.08;
    zoom = Math.min(2.2, Math.max(0.3, zoom + delta));
    applyTransform();
  },
  { passive: false },
);

zoomInBtn.addEventListener('click', () => {
  zoom = Math.min(2.2, zoom + 0.12);
  applyTransform();
});
zoomOutBtn.addEventListener('click', () => {
  zoom = Math.max(0.3, zoom - 0.12);
  applyTransform();
});
zoomResetBtn.addEventListener('click', () => {
  zoom = 0.88;
  panX = 0;
  panY = 0;
  applyTransform();
});

// Resizable split divider
let isResizing = false;
paneDivider.addEventListener('mousedown', () => {
  isResizing = true;
  paneDivider.classList.add('dragging');
});
window.addEventListener('mousemove', (e) => {
  if (!isResizing) return;
  const pct = (e.clientX / window.innerWidth) * 100;
  const clamped = Math.min(70, Math.max(22, pct));
  editorPane.style.width = `${clamped}%`;
});
window.addEventListener('mouseup', () => {
  if (!isResizing) return;
  isResizing = false;
  paneDivider.classList.remove('dragging');
});

// AI Prompt Modal
function selectPromptTab(key) {
  const item = AI_PROMPTS[key] || AI_PROMPTS.course;
  promptTabs.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.prompt === key);
  });
  promptDesc.textContent = item.desc;
  promptTextarea.value = item.template;
}

promptBtn.addEventListener('click', () => {
  selectPromptTab('course');
  promptModal.hidden = false;
});

promptTabs.forEach((btn) => {
  btn.addEventListener('click', () => selectPromptTab(btn.dataset.prompt));
});

function closePromptModal() {
  promptModal.hidden = true;
}

closeModalBtn.addEventListener('click', closePromptModal);
cancelPromptBtn.addEventListener('click', closePromptModal);
promptModal.addEventListener('click', (e) => {
  if (e.target === promptModal) closePromptModal();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !promptModal.hidden) closePromptModal();
});

copyPromptBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(promptTextarea.value);
    showToast('已复制 AI 提示词！发给 DeepSeek / ChatGPT 即可生成标准导图');
    closePromptModal();
  } catch {
    promptTextarea.select();
    document.execCommand('copy');
    showToast('已复制 AI 提示词！');
    closePromptModal();
  }
});

// Init default preset
loadPreset('complex');
