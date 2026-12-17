// Built-in XMind 2026 themes and layout structures

export function generateUUID() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const LAYOUTS = {
  clockwise: {
    id: 'clockwise',
    label: '思维导图 (放射)',
    labelEn: 'Mind Map (Radial)',
    structureClass: 'org.xmind.ui.map.clockwise',
  },
  right: {
    id: 'right',
    label: '逻辑图 (向右)',
    labelEn: 'Logic Chart (Right)',
    structureClass: 'org.xmind.ui.logic.right',
  },
  org: {
    id: 'org',
    label: '组织结构图 (向下)',
    labelEn: 'Org Chart (Down)',
    structureClass: 'org.xmind.ui.org-chart.down',
  },
};

export const THEMES = {
  dawn: {
    id: 'dawn',
    label: '晨曦多彩 (Dawn)',
    labelEn: 'Dawn Multi-Color',
    canvasBg: '#ffffff',
    equationColor: '#1A1A1A',
    branchColors: ['#FF6B6B', '#FF9F69', '#97D3B6', '#88E2D7', '#6FD0F9', '#E18BEE'],
    centralFill: '#ffffff',
    centralBorder: '#3B82F6',
    centralText: '#111827',
    colorThemeId: 'Dawn-#ffffff-MULTI_LINE_COLORS',
  },
  ocean: {
    id: 'ocean',
    label: '深海学术 (Ocean)',
    labelEn: 'Academic Ocean',
    canvasBg: '#F8FAFC',
    equationColor: '#0F172A',
    branchColors: ['#2563EB', '#0284C7', '#0D9488', '#4F46E5', '#7C3AED', '#0891B2'],
    centralFill: '#1E3A8A',
    centralBorder: '#1E3A8A',
    centralText: '#FFFFFF',
    colorThemeId: 'Ocean-#F8FAFC-MULTI_LINE_COLORS',
  },
  minimal: {
    id: 'minimal',
    label: '极简论文 (Minimal)',
    labelEn: 'Paper Minimal',
    canvasBg: '#FFFFFF',
    equationColor: '#111111',
    branchColors: ['#334155', '#475569', '#64748B', '#334155', '#475569', '#64748B'],
    centralFill: '#0F172A',
    centralBorder: '#0F172A',
    centralText: '#FFFFFF',
    colorThemeId: 'Minimal-#FFFFFF-MONO',
  },
  midnight: {
    id: 'midnight',
    label: '暗夜极客 (Midnight)',
    labelEn: 'Midnight Dark',
    canvasBg: '#0F172A',
    equationColor: '#F1F5F9',
    branchColors: ['#38BDF8', '#818CF8', '#34D399', '#FB923C', '#F472B6', '#A78BFA'],
    centralFill: '#1E293B',
    centralBorder: '#38BDF8',
    centralText: '#F8FAFC',
    colorThemeId: 'Midnight-#0F172A-DARK',
  },
};

export function buildXmindThemeObject(themeKey = 'dawn') {
  const cfg = THEMES[themeKey] || THEMES.dawn;
  const colorStr = cfg.branchColors.join(' ');
  const isDark = themeKey === 'midnight';

  return {
    map: {
      id: generateUUID(),
      properties: {
        'svg:fill': cfg.canvasBg,
        'multi-line-colors': colorStr,
        'color-list': colorStr,
        'line-tapered': 'none',
      },
    },
    centralTopic: {
      id: generateUUID(),
      properties: {
        'fo:font-family': 'NeverMind',
        'fo:font-size': '28pt',
        'fo:font-weight': '800',
        'fo:font-style': 'normal',
        'fo:color': isDark ? '#F8FAFC' : 'inherited',
        'fo:text-transform': 'manual',
        'fo:text-decoration': 'none',
        'fo:text-align': 'center',
        'svg:fill': isDark ? '#1E293B' : '#000000',
        'fill-pattern': isDark ? 'solid' : 'none',
        'line-width': '2pt',
        'line-color': isDark ? '#475569' : '#ADADAD',
        'line-pattern': 'solid',
        'border-line-color': isDark ? '#38BDF8' : '#000000',
        'border-line-width': isDark ? '2pt' : '0pt',
        'border-line-pattern': 'inherited',
        'shape-class': 'org.xmind.topicShape.roundedRect',
        'line-class': 'org.xmind.branchConnection.curve',
        'arrow-end-class': 'org.xmind.arrowShape.none',
        'alignment-by-level': 'inherited',
      },
    },
    mainTopic: {
      id: generateUUID(),
      properties: {
        'fo:font-family': 'NeverMind',
        'fo:font-size': '18pt',
        'fo:font-weight': '500',
        'fo:font-style': 'normal',
        'fo:color': isDark ? '#0F172A' : 'inherited',
        'fo:text-transform': 'manual',
        'fo:text-decoration': 'none',
        'fo:text-align': 'left',
        'svg:fill': 'inherited',
        'fill-pattern': 'solid',
        'line-width': '2pt',
        'line-color': 'inherited',
        'line-pattern': 'inherited',
        'border-line-color': 'inherited',
        'border-line-width': '0pt',
        'border-line-pattern': 'inherited',
        'shape-class': 'org.xmind.topicShape.roundedRect',
        'line-class': 'org.xmind.branchConnection.roundedElbow',
        'arrow-end-class': 'inherited',
        'alignment-by-level': 'inherited',
      },
    },
    subTopic: {
      id: generateUUID(),
      properties: {
        'fo:font-family': 'NeverMind',
        'fo:font-size': '14pt',
        'fo:font-weight': '400',
        'fo:font-style': 'normal',
        'fo:color': isDark ? '#E2E8F0' : 'inherited',
        'fo:text-transform': 'manual',
        'fo:text-decoration': 'none',
        'fo:text-align': 'left',
        'svg:fill': 'inherited',
        'fill-pattern': 'none',
        'line-width': '2pt',
        'line-color': 'inherited',
        'line-pattern': 'inherited',
        'border-line-color': 'inherited',
        'border-line-width': '0pt',
        'border-line-pattern': 'inherited',
        'shape-class': 'org.xmind.topicShape.roundedRect',
        'line-class': 'org.xmind.branchConnection.roundedElbow',
        'arrow-end-class': 'inherited',
        'alignment-by-level': 'inherited',
      },
    },
    level3: {
      id: generateUUID(),
      properties: {
        'fo:font-family': 'NeverMind',
        'fo:font-size': '14pt',
        'fo:font-weight': '400',
        'fo:font-style': 'normal',
        'fo:color': isDark ? '#E2E8F0' : 'inherited',
        'fo:text-transform': 'manual',
        'fo:text-decoration': 'none',
        'fo:text-align': 'left',
        'fill-pattern': isDark ? 'none' : 'solid',
        'line-width': '2pt',
        'line-pattern': 'inherited',
        'border-line-width': '0pt',
        'border-line-pattern': 'inherited',
        'shape-class': 'org.xmind.topicShape.roundedRect',
        'line-class': 'org.xmind.branchConnection.roundedElbow',
        'arrow-end-class': 'inherited',
        'alignment-by-level': 'inherited',
      },
    },
    skeletonThemeId: '8f137afe-a0f3-4f25-b56a-cfd05993ef4b',
    colorThemeId: cfg.colorThemeId,
  };
}
