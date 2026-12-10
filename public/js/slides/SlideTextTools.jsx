    // The studio's text tools for the selected slide: the fonts of the title
    // and of the rest, the size of each kind of text, the alignment, and
    // moving the whole text block. In the teacher's words, no pixel numbers.
    // style: the slide's text style; onChange(next); onApplyAll(style).
    function SlideTextTools({ style, onChange, onApplyAll, totalSlides }) {
      const [appliedMsg, setAppliedMsg] = useState(false);
      const s = normalizeTextStyle(style);
      const set = (patch) => onChange(normalizeTextStyle(Object.assign({}, s, patch)));
      const pill = (active) => 'px-2.5 py-1 rounded-xl text-sm font-bold border transition ' +
        (active ? 'bg-emerald-900 text-gold-200 border-emerald-900' : 'bg-white text-emerald-950 border-emerald-900/20 hover:border-gold-500');
      const step = (n) => Math.round((n - 1) / SLIDE_TEXT_SIZE_STEP);
      const sizeWord = (n) => {
        const k = step(n);
        if (!k) return 'عادي';
        return (k > 0 ? 'أكبر' : 'أصغر') + ' ' + Math.abs(k).toLocaleString('ar-EG');
      };
      const nudge = (dx, dy) => set({ dx: s.dx + dx * SLIDE_TEXT_NUDGE_STEP, dy: s.dy + dy * SLIDE_TEXT_NUDGE_STEP });
      const fontRow = (key, title) => (
        <div>
          <p className="text-sm font-bold text-slate-600 mb-1">{title}</p>
          <div className="flex flex-wrap gap-1">
            {SLIDE_FONTS.map((f) => (
              <button key={f.id || 'auto'} type="button" className={pill(s[key] === f.id)} onClick={() => set({ [key]: f.id })}
                style={f.css ? { fontFamily: f.css } : null}>{f.label}</button>
            ))}
          </div>
        </div>
      );

      return (
        <section className="space-y-3">
          <h4 className="font-black text-emerald-950">✍️ الخط والنص</h4>
          {fontRow('titleFont', 'خط العنوان')}
          {fontRow('bodyFont', 'خط النص والنقاط')}
          <p className="text-xs text-slate-500">الآيات تبقى دائماً بالرسم العثماني.</p>

          <div className="space-y-1.5">
            <p className="text-sm font-bold text-slate-600">حجم كل جزء</p>
            {SLIDE_TEXT_PARTS.map((part) => (
              <div key={part.id} className="flex items-center gap-2">
                <span className="flex-1 text-sm text-emerald-950">{part.label}</span>
                <button type="button" className={pill(false)} disabled={s[part.id] <= 0.6} onClick={() => set({ [part.id]: s[part.id] - SLIDE_TEXT_SIZE_STEP })} title="أصغر">−</button>
                <span className="w-16 text-center text-sm font-bold">{sizeWord(s[part.id])}</span>
                <button type="button" className={pill(false)} disabled={s[part.id] >= 1.6} onClick={() => set({ [part.id]: s[part.id] + SLIDE_TEXT_SIZE_STEP })} title="أكبر">+</button>
              </div>
            ))}
          </div>

          <div>
            <p className="text-sm font-bold text-slate-600 mb-1">محاذاة النص</p>
            <div className="flex flex-wrap gap-1">
              {SLIDE_TEXT_ALIGNS.map((a) => (
                <button key={a.id} type="button" className={pill(s.align === a.id)} onClick={() => set({ align: a.id })}>{a.label}</button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-bold text-slate-600 mb-1">تحريك النص داخل الشريحة</p>
            <div className="grid grid-cols-3 gap-1 w-40">
              <span />
              <button type="button" className={pill(false)} onClick={() => nudge(0, -1)} title="لأعلى">▲</button>
              <span />
              <button type="button" className={pill(false)} onClick={() => nudge(1, 0)} title="لليمين">▶</button>
              <button type="button" className={pill(!s.dx && !s.dy)} onClick={() => set({ dx: 0, dy: 0 })} title="في الوسط">●</button>
              <button type="button" className={pill(false)} onClick={() => nudge(-1, 0)} title="لليسار">◀</button>
              <span />
              <button type="button" className={pill(false)} onClick={() => nudge(0, 1)} title="لأسفل">▼</button>
              <span />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            <button type="button"
              className="flex-1 px-3 py-2 rounded-xl text-sm font-black border-2 bg-emerald-900 text-gold-200 border-emerald-900 hover:bg-emerald-800 transition"
              onClick={() => {
                onApplyAll(s);
                setAppliedMsg(true);
                setTimeout(() => setAppliedMsg(false), 3500);
              }}>
              ✓ تطبيق على كل الشرائح
            </button>
            <button type="button" className={pill(false)} onClick={() => onChange(normalizeTextStyle({}))}>رجوع للأصل</button>
          </div>
          {appliedMsg && (
            <p className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1.5">
              ✓ تم تطبيق الخط والحجم والمحاذاة واللون{totalSlides ? ' على كل الشرائح (' + totalSlides + ' شريحة)' : ' على كل الشرائح'}.
            </p>
          )}
        </section>
      );
    }
