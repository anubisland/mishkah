    // A class plan: the teacher says what a class covers and the program
    // prepares it. mode 'save' plans a scheduled class ahead of time
    // (onSave); mode 'start' plans and starts a class now (onStart).
    // initialPlan fills the form when an existing plan is edited.
    // startSection: the page the teacher is on ('hifz' | 'tajweed' |
    // 'islamic'); a new class starts with that part chosen.
    function ClassPlanner({ mode, title, initialPlan, onStart, onSave, onClose, startSection, onOpenStudio, studioOpen }) {
      const lastPlan = useMemo(() => (mode === 'start' && !initialPlan ? loadClassPlan() : null), []);
      const initial = (type) => (initialPlan && initialPlan.items.find((it) => it.type === type)) || null;
      const initHifzParts = initialPlan ? initialPlan.items.filter((it) => it.type === 'hifz') : [];
      const initTajweed = initial('tajweed');
      const initLecture = initial('lecture');
      const surahs = typeof MUSHAF_SURAHS_PAGE_MAP !== 'undefined' ? MUSHAF_SURAHS_PAGE_MAP : [];
      const [deckVersion, setDeckVersion] = useState(0);
      const prevStudioOpen = useRef(!!studioOpen);
      useEffect(() => {
        if (prevStudioOpen.current && !studioOpen) setDeckVersion((v) => v + 1);
        prevStudioOpen.current = !!studioOpen;
      }, [studioOpen]);
      // If editing a plan that points to a specific library lecture, load it.
      useEffect(() => {
        if (initLecture && initLecture.deckId && initLecture.deckId !== currentLibraryId()) {
          const exists = loadDeckLibrary().some((e) => e.id === initLecture.deckId);
          if (exists) {
            openDeckFromLibrary(initLecture.deckId);
            setDeckVersion((v) => v + 1);
          }
        }
      }, []);
      const deck = useMemo(() => readSavedDeck(), [deckVersion]);
      const library = useMemo(() => loadDeckLibrary(), [deckVersion]);
      const openDeckId = useMemo(() => currentLibraryId(), [deckVersion]);
      const deckReady = !!(deck && deck.slides.length);

      const pickLibraryLecture = (id) => {
        if (!id || id === openDeckId) return;
        const err = openDeckFromLibrary(id);
        if (err) setError(err);
        else { setError(null); setDeckVersion((v) => v + 1); }
      };
      const startNewLecture = () => {
        const err = openDeckFromLibrary(null);
        if (err) { setError(err); return; }
        setError(null);
        setDeckVersion((v) => v + 1);
        if (onOpenStudio) onOpenStudio();
      };
      const editCurrentLecture = () => {
        setError(null);
        if (onOpenStudio) onOpenStudio();
      };
      const deleteCurrentLecture = () => {
        const label = (deck && deck.title) || 'هذا العرض';
        if (!window.confirm('حذف محاضرة «' + label + '» نهائياً؟ لا يمكن التراجع عن ذلك.')) return;
        let err = null;
        if (openDeckId) {
          err = deleteFromDeckLibrary(openDeckId);
        } else {
          err = setCurrentLibraryId('') || saveDeck(normalizeDeck({ slides: [] }));
        }
        if (err) setError(err);
        else { setError(null); setDeckVersion((v) => v + 1); }
      };

      // The language the class is taught in: the student screen and the
      // teacher's notes follow it, whatever the program's own language.
      const [language, setLanguage] = useState(((initialPlan || lastPlan || {}).language) || 'ar');
      const fresh = !initialPlan;
      const [useHifz, setUseHifz] = useState(fresh ? startSection !== 'tajweed' && startSection !== 'islamic' : initHifzParts.length > 0);
      // Recitation of earlier pages usually opens the class.
      const [hifzParts, setHifzParts] = useState(initHifzParts.length
        ? initHifzParts.map(hifzItemToPart)
        : [newHifzPart('tasmee')]);
      const [useTajweed, setUseTajweed] = useState(fresh ? startSection === 'tajweed' : !!initTajweed);
      const [tajweedBookId, setTajweedBookId] = useState((initTajweed && initTajweed.bookId) || 'suwayd');
      const [tajweedChapterPage, setTajweedChapterPage] = useState((initTajweed && initTajweed.chapterPage) ? String(initTajweed.chapterPage) : '');
      const [useLecture, setUseLecture] = useState(fresh ? startSection === 'islamic' : !!initial('lecture'));
      const [phase, setPhase] = useState('edit'); // edit | preparing | ready
      const [progress, setProgress] = useState({ done: 0, total: 0 });
      const [error, setError] = useState(null);
      const [plan, setPlan] = useState(null);
      const [failedCount, setFailedCount] = useState(0);

      const prepare = async (chosen) => {
        setError(null);
        setPhase('preparing');
        try {
          const items = chosen || [];
          if (!chosen) {
            if (useHifz) {
              for (const part of hifzParts) items.push(await hifzPartToItem(part, surahs));
            }
            if (useTajweed) {
              const bInfo = typeof tajweedBookInfo === 'function' ? tajweedBookInfo(tajweedBookId) : null;
              const pageNum = parseInt(tajweedChapterPage, 10) || null;
              const chap = bInfo && pageNum ? bInfo.chapters.find((c) => c.page === pageNum) : null;
              items.push({ type: 'tajweed', bookId: tajweedBookId, chapterPage: pageNum, chapterTitle: chap ? chap.title : null, lessonIds: [] });
            }
            if (useLecture) {
              if (!deckReady) throw new Error('لا يوجد عرض جاهز للمحاضرة. يمكن إنشاء محاضرة جديدة من ملف أو اختيار محاضرة من المكتبة.');
              const kept = saveOpenDeckToLibrary();
              if (kept.error) throw new Error(kept.error);
              items.push({ type: 'lecture', deckId: currentLibraryId() || null, deckTitle: deck.title });
            }
          } else {
            const lec = items.find((it) => it.type === 'lecture' && it.deckId);
            if (lec && lec.deckId !== currentLibraryId() && loadDeckLibrary().some((e) => e.id === lec.deckId)) {
              openDeckFromLibrary(lec.deckId);
              setDeckVersion((v) => v + 1);
            }
          }
          if (!items.length) throw new Error('لم يُحدَّد بعدُ ما سيُشرح في هذه الحصة.');
          const next = { createdAt: Date.now(), items, language };
          const result = await prepareClassPlan(next, (done, total) => setProgress({ done, total }));
          setFailedCount(result.failed.length);
          setPlan(next);
          setPhase('ready');
        } catch (e) {
          console.warn('Mishkah: class preparation failed', e);
          setError(e && e.message && /[؀-ۿ]/.test(e.message) ? e.message : 'تعذّر تجهيز الحصة. يلزم الاتصال بالإنترنت، ثم المحاولة مرة أخرى.');
          setPhase('edit');
        }
      };

      const card = (on) => 'rounded-2xl p-4 border-2 space-y-2 ' + (on ? 'border-gold-400 bg-gold-50/40' : 'border-slate-200 bg-white');

      return (
        <div className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-3" dir="rtl">
          <div className="bg-[#f8f6ef] rounded-3xl shadow-2xl w-full max-w-2xl max-h-[94vh] overflow-y-auto p-5 space-y-4 border-2 border-gold-400">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-emerald-950">📋 {title ? 'خطة حصة: ' + title : 'خطة حصة اليوم'}</h3>
              <button type="button" onClick={onClose} className="px-3 py-1 rounded-xl border border-slate-300 font-bold">✕</button>
            </div>

            {phase === 'edit' && (
              <>
                {lastPlan && (
                  <button type="button" onClick={() => prepare(lastPlan.items)}
                    className="w-full text-right rounded-2xl p-3 border-2 border-emerald-800 bg-emerald-50 hover:bg-emerald-100">
                    <span className="block font-black text-emerald-950">↻ متابعة خطة آخر حصة</span>
                    <span className="block text-sm text-slate-700">{lastPlan.items.map(classPlanItemLabel).join(' • ')}</span>
                  </button>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-black text-emerald-950">لغة الحصة:</span>
                  {[['ar', 'عربي'], ['en', 'English']].map(([id, label]) => (
                    <button key={id} type="button" onClick={() => setLanguage(id)}
                      className={'px-4 py-1.5 rounded-xl font-black border-2 ' + (language === id ? 'bg-emerald-900 text-gold-200 border-emerald-900' : 'bg-white text-emerald-950 border-emerald-900/15')}>{label}</button>
                  ))}
                  {language === 'en' && <span className="text-xs text-slate-600">شاشة الطالب بالإنجليزية، مع ترجمة معاني الآيات.</span>}
                </div>
                <p className="text-sm text-slate-600">ماذا سيُشرح في هذه الحصة؟ يجهّز البرنامج المختار فقط.</p>

                <div className={card(useHifz)}>
                  <label className="flex items-center gap-2 font-black text-emerald-950">
                    <input type="checkbox" checked={useHifz} onChange={(e) => setUseHifz(e.target.checked)} /> التحفيظ والتسميع
                  </label>
                  {useHifz && <HifzPlanParts parts={hifzParts} setParts={setHifzParts} surahs={surahs} />}
                </div>

                <div className={card(useTajweed)}>
                  <label className="flex items-center gap-2 font-black text-emerald-950">
                    <input type="checkbox" checked={useTajweed} onChange={(e) => setUseTajweed(e.target.checked)} /> التجويد
                  </label>
                  {useTajweed && (() => {
                    const bInfo = typeof tajweedBookInfo === 'function' ? tajweedBookInfo(tajweedBookId) : null;
                    return (
                      <div className="space-y-2 pt-1">
                        {typeof TAJWEED_BOOKS !== 'undefined' && (
                          <div className="flex flex-wrap gap-2">
                            {TAJWEED_BOOKS.map((b) => (
                              <button key={b.id} type="button"
                                onClick={() => { setTajweedBookId(b.id); setTajweedChapterPage(''); }}
                                className={'px-3 py-1.5 rounded-xl text-sm font-bold border-2 ' + (tajweedBookId === b.id ? 'bg-emerald-900 text-gold-200 border-emerald-900' : 'bg-white text-emerald-950 border-emerald-900/15')}>
                                {b.label}
                              </button>
                            ))}
                          </div>
                        )}
                        {bInfo && bInfo.chapters && bInfo.chapters.length > 0 ? (
                          <select value={tajweedChapterPage} onChange={(e) => setTajweedChapterPage(e.target.value)}
                            className="w-full border-2 border-emerald-900/20 rounded-xl px-3 py-2 font-bold text-sm bg-white text-emerald-950">
                            <option value="">متابعة من الصفحة الحالية في الكتاب</option>
                            {bInfo.chapters.map((c, idx) => (
                              <option key={c.page} value={String(c.page)}>{(idx + 1) + '. ' + c.title + ' (ص ' + c.page + ')'}</option>
                            ))}
                          </select>
                        ) : (
                          <p className="text-sm text-slate-700">يفتح من الصفحة الحالية في «{bInfo ? bInfo.title : 'التجويد المصور'}»، ويمكن التنقل لأي صفحة داخل الحصة.</p>
                        )}
                      </div>
                    );
                  })()}
                </div>

                <div className={card(useLecture)}>
                  <label className="flex items-center gap-2 font-black text-emerald-950">
                    <input type="checkbox" checked={useLecture} onChange={(e) => setUseLecture(e.target.checked)} /> المحاضرة
                  </label>
                  {useLecture && (
                    <div className="space-y-2.5 pt-1">
                      {library.length > 0 && (
                        <div className="space-y-1">
                          <label className="block text-xs font-bold text-slate-600">اختيار محاضرة من المكتبة:</label>
                          <select value={openDeckId && library.some((e) => e.id === openDeckId) ? openDeckId : ''}
                            onChange={(e) => pickLibraryLecture(e.target.value)}
                            className="w-full border-2 border-emerald-900/20 rounded-xl px-3 py-2 font-bold text-sm bg-white text-emerald-950">
                            {(!openDeckId || !library.some((e) => e.id === openDeckId)) && (
                              <option value="">{deckReady ? (deck.title || 'العرض المفتوح حالياً') + ' (غير محفوظ في المكتبة بعد)' : '— اختيار محاضرة محفوظة —'}</option>
                            )}
                            {library.map((e) => (
                              <option key={e.id} value={e.id}>{e.title} ({e.slideCount} شريحة)</option>
                            ))}
                          </select>
                        </div>
                      )}
                      {deckReady ? (
                        <p className="text-sm text-emerald-950">العرض المختار لهذه الحصة: <b>{deck.title || 'بلا عنوان'}</b> ({deck.slides.length} شريحة)</p>
                      ) : (
                        <p className="text-sm text-amber-900 font-bold">لا توجد محاضرة مختارة بعد. بالضغط على «محاضرة جديدة من ملف» يمكن إعدادها الآن.</p>
                      )}
                      {onOpenStudio && (
                        <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={startNewLecture}
                            className="px-3 py-1.5 rounded-xl bg-emerald-900 text-gold-200 font-black text-sm border-2 border-emerald-900">
                            ➕ محاضرة جديدة من ملف
                          </button>
                          {deckReady && (
                            <button type="button" onClick={editCurrentLecture}
                              className="px-3 py-1.5 rounded-xl bg-gold-400 text-emerald-950 font-black text-sm border-2 border-gold-400">
                              ✏️ عرض وتعديل الشرائح
                            </button>
                          )}
                          {deckReady && (
                            <button type="button" onClick={deleteCurrentLecture}
                              className="px-3 py-1.5 rounded-xl bg-white text-rose-700 font-bold text-sm border-2 border-rose-200">
                              🗑 حذف هذا العرض
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {error && <p className="text-rose-700 font-bold bg-rose-50 border border-rose-200 rounded-xl p-3">{error}</p>}
                <button type="button" onClick={() => prepare(null)}
                  disabled={!useHifz && !useTajweed && !(useLecture && deckReady)}
                  className="w-full py-3 rounded-2xl bg-emerald-900 text-gold-200 font-black text-lg disabled:opacity-40">تجهيز الحصة</button>
              </>
            )}

            {phase === 'preparing' && (
              <div className="py-8 text-center space-y-3">
                <p className="font-black text-emerald-950 text-lg">⏳ جارٍ تجهيز الحصة…</p>
                {progress.total > 0 && <p className="text-slate-600">تحميل صفحات المصحف وآياتها: {progress.done} من {progress.total}</p>}
              </div>
            )}

            {phase === 'ready' && plan && (
              <div className="space-y-3">
                <p className="font-black text-emerald-800 text-lg">✓ الحصة جاهزة</p>
                <ol className="list-decimal pr-6 space-y-1 font-bold text-emerald-950">
                  {plan.items.map((it, i) => <li key={i}>{classPlanItemLabel(it)}</li>)}
                </ol>
                {failedCount > 0 && (
                  <p className="text-amber-900 bg-amber-50 border border-amber-300 rounded-xl p-2 text-sm">
                    تعذّر حفظ {failedCount} من ملفات المصحف على الجهاز، فستُحمَّل أثناء الحصة إن كان الإنترنت متاحاً.
                  </p>
                )}
                {mode === 'save' ? (
                  <button type="button" onClick={() => onSave(plan)} className="w-full py-3 rounded-2xl bg-emerald-900 text-gold-200 font-black text-lg">✓ حفظ الخطة</button>
                ) : (
                  <button type="button" onClick={() => onStart(plan)} className="w-full py-3 rounded-2xl bg-gold-400 text-emerald-950 font-black text-lg">▶ بدء الحصة الآن</button>
                )}
                <button type="button" onClick={() => setPhase('edit')} className="w-full py-2 rounded-xl border-2 border-slate-300 font-bold">تعديل الخطة</button>
              </div>
            )}
          </div>
        </div>
      );
    }
