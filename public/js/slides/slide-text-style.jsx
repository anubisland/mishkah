    // How the text of one slide is set: the font of the title and of the rest,
    // the size of each kind of text, its alignment, and a small nudge of the
    // whole block. Drawn through CSS variables on the slide (css/slides.css),
    // so the studio, the student screen and the exports look the same.
    // Verses always keep the Uthmani font (project covenant): .mk-quran and
    // .mk-quran-run never read these variables.
    const SLIDE_FONTS = [
      { id: '', label: 'تلقائي', css: '' },
      { id: 'ruqaa', label: 'رقعة', css: "'Aref Ruqaa', 'Amiri', serif" },
      { id: 'amiri', label: 'أميري', css: "'Amiri', serif" },
      { id: 'naskh', label: 'نسخ', css: "'Noto Naskh Arabic', 'Amiri', serif" },
      { id: 'cairo', label: 'القاهرة', css: "'Cairo', sans-serif" },
      { id: 'tajawal', label: 'تجوال', css: "'Tajawal', sans-serif" },
      { id: 'almarai', label: 'المراعي', css: "'Almarai', sans-serif" }
    ];
    const SLIDE_TEXT_ALIGNS = [
      { id: 'center', label: 'في الوسط', textAlign: 'center', items: 'center' },
      { id: 'right', label: 'إلى اليمين', textAlign: 'right', items: 'flex-start' },
      { id: 'left', label: 'إلى اليسار', textAlign: 'left', items: 'flex-end' },
      { id: 'justify', label: 'ضبط الطرفين', textAlign: 'justify', items: 'stretch' }
    ];
    // The text kinds whose size can be changed, in the teacher's words.
    const SLIDE_TEXT_PARTS = [
      { id: 'eyebrowSize', label: 'السطر العلوي الصغير' },
      { id: 'titleSize', label: 'العنوان' },
      { id: 'bodySize', label: 'النص والنقاط' },
      { id: 'quoteSize', label: 'الآية أو الحديث' }
    ];
    const SLIDE_TEXT_SIZE_STEP = 0.1;
    const SLIDE_TEXT_NUDGE_STEP = 20; // canvas units (the slide is 1600 wide)

    const clampNumber = (v, min, max, fallback) => {
      const n = typeof v === 'number' ? v : parseFloat(v);
      return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n * 100) / 100)) : fallback;
    };

    function normalizeTextStyle(raw) {
      const t = raw && typeof raw === 'object' ? raw : {};
      const font = (v) => (SLIDE_FONTS.some((f) => f.id === v) ? v : '');
      const size = (v) => clampNumber(v, 0.6, 1.6, 1);
      return {
        titleFont: font(t.titleFont),
        bodyFont: font(t.bodyFont),
        eyebrowSize: size(t.eyebrowSize),
        titleSize: size(t.titleSize),
        bodySize: size(t.bodySize),
        quoteSize: size(t.quoteSize),
        align: SLIDE_TEXT_ALIGNS.some((a) => a.id === t.align) ? t.align : 'center',
        dx: clampNumber(t.dx, -300, 300, 0),
        dy: clampNumber(t.dy, -200, 200, 0)
      };
    }

    // CSS variables for one slide's text (only the ones set away from the default).
    function textStyleVars(style) {
      const s = normalizeTextStyle(style);
      const align = SLIDE_TEXT_ALIGNS.find((a) => a.id === s.align);
      const vars = {
        '--mk-eyebrow-k': s.eyebrowSize, '--mk-title-k': s.titleSize,
        '--mk-body-k': s.bodySize, '--mk-quote-k': s.quoteSize,
        '--mk-align': align.textAlign, '--mk-items': align.items,
        '--mk-dx': s.dx + 'px', '--mk-dy': s.dy + 'px'
      };
      const title = SLIDE_FONTS.find((f) => f.id === s.titleFont);
      const body = SLIDE_FONTS.find((f) => f.id === s.bodyFont);
      if (title && title.css) vars['--mk-title-font'] = title.css;
      if (body && body.css) vars['--mk-body-font'] = body.css;
      return vars;
    }
