// utils/ResponsiveManager.js - ПОЛНОСТЬЮ ПЕРЕРАБОТАННАЯ ВЕРСИЯ
window.ResponsiveManager = class ResponsiveManager {
  static instance = null;
  
  constructor() {
    if (ResponsiveManager.instance) {
      return ResponsiveManager.instance;
    }
    
    // ✅ Эти значения будут переданы из main.js
    this.deviceClass = null;
    this.cachedDPR = null;
    
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.isMobile = this.detectMobile();
    this.isTablet = this.detectTablet();
    this.orientation = this.getOrientation();
    this.safeArea = this.getSafeArea();
    
    ResponsiveManager.instance = this;
    return this;
  }
  
  detectMobile() {
    const ua = navigator.userAgent;
    const width = window.innerWidth;
    return /Mobile|Android|iPhone/i.test(ua) || width < 768;
  }
  
  detectTablet() {
    const width = window.innerWidth;
    return width >= 768 && width < 1024;
  }
  
  getOrientation() {
    return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
  }
  
  getSafeArea() {
    const styles = getComputedStyle(document.documentElement);
    return {
      top: parseInt(styles.getPropertyValue('--sat')) || 0,
      bottom: parseInt(styles.getPropertyValue('--sab')) || 0,
      left: parseInt(styles.getPropertyValue('--sal')) || 0,
      right: parseInt(styles.getPropertyValue('--sar')) || 0
    };
  }
  
  getOptimalGameConfig() {
    // ✅ FIX #1: Используем переданные параметры
    const deviceClass = this.deviceClass || { isLowEnd: false, isHighEnd: false };
    const DPR = this.cachedDPR || window._cachedDPR || this.dpr;
    
    console.log('🎮 ResponsiveManager config:', {
      isMobile: this.isMobile,
      isLowEnd: deviceClass.isLowEnd,
      DPR: DPR,
      orientation: this.orientation
    });
    
    return {
      type: Phaser.AUTO,
      parent: 'game',
      backgroundColor: '#1d2330',
      scale: {
        // ✅ FIX #3: FIT для мобильных (стабильный canvas)
mode: Phaser.Scale.RESIZE, // ✅ Единый режим для всех устройств
autoCenter: Phaser.Scale.NO_CENTER,
width: window.innerWidth,   // ✅ Всегда реальный viewport
height: window.innerHeight  // ✅ Всегда реальный viewport
      },
      // ✅ FIX #1: Используем оптимальный DPR из main.js
      resolution: window._DPR,
      render: {
        // ✅ FIX #2: Всегда включаем antialias для гладкой графики
        antialias: true,
        pixelArt: false,
        // Allow subpixel movement during scaling and transitions.
        roundPixels: false,
        preserveDrawingBuffer: false,
        // ✅ FIX #4: Отключаем premultipliedAlpha для стабильности
        premultipliedAlpha: false,
        powerPreference: deviceClass.isLowEnd ? 'low-power' : 'high-performance',
        // ✅ FIX #3: Адаптивный batchSize
        batchSize: deviceClass.isLowEnd ? 1024 : (this.isMobile ? 2048 : 4096),
        maxTextures: this.isMobile ? 8 : 16
      },
      fps: {
        target: deviceClass.isLowEnd ? 30 : 60,
        forceSetTimeOut: false
      }
    };
  }
  
  getAdaptiveFontSize(baseSize, minSize, maxSize) {
    if (!this.isMobile) return baseSize;
    
    // Фиксированные размеры для читаемости
    const mobileSizes = {
      small: 14,
      medium: 18,
      large: 24,
      xlarge: 32
    };
    
    // Выбираем размер по baseSize
    if (baseSize <= 16) return mobileSizes.small;
    if (baseSize <= 20) return mobileSizes.medium;
    if (baseSize <= 28) return mobileSizes.large;
    return mobileSizes.xlarge;
  }
  
  getCardDimensions(level, containerWidth, containerHeight) {
    const padding = this.isMobile ? 0.01 : 0.04;
    const gap = (() => {
      if (!this.isMobile) return 8;
      const totalCards = level.cols * level.rows;
      if (totalCards <= 12) return 6;
      if (totalCards <= 20) return 4;
      return 3;
    })();
    
    const safeAreaOffset = this.isMobile 
      ? (this.safeArea.top + this.safeArea.bottom) 
      : 0;
    
    const availableW = containerWidth * (1 - padding * 2);
    const availableH = containerHeight * (1 - padding * 2) - safeAreaOffset;
    
    const cardW = (availableW - gap * (level.cols - 1)) / level.cols;
    const cardH = (availableH - gap * (level.rows - 1)) / level.rows;
    
const CARD_ASPECT_RATIO = window.CARD_ASPECT_RATIO || 2 / 3;

    let finalW, finalH;
    
if (cardW / cardH > CARD_ASPECT_RATIO) {
  finalH = cardH;
  finalW = finalH * CARD_ASPECT_RATIO;
} else {
  finalW = cardW;
  finalH = finalW / CARD_ASPECT_RATIO;
}

    const maxCardW = this.isMobile ? 220 : 250;
    const maxCardH = this.isMobile ? 300 : 320;
    
    const fit = Math.min(1, maxCardW / finalW, maxCardH / finalH);
    finalW *= fit;
    finalH *= fit;
    
    return {
      width: Math.floor(finalW),
      height: Math.floor(finalH),
      gap: gap,
      offsetX: (containerWidth - (level.cols * Math.floor(finalW) + gap * (level.cols - 1))) / 2,
      offsetY: (containerHeight - (level.rows * Math.floor(finalH) + gap * (level.rows - 1))) / 2
    };
  }
};
