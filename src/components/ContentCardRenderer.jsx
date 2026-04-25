const ContentCardRenderer = ({ content, side = 'front' }) => {
  const type = content.type || 'vocab';
  const data = content.content_data || {};

  const safeString = (value, fallback = 'Chưa có dữ liệu') => {
    if (value === undefined || value === null) return fallback;
    return String(value);
  };

  const strokes = Array.isArray(data.strokes) ? data.strokes : [];
  const radicals = Array.isArray(data.radicals)
    ? data.radicals
    : data.radical
    ? [data.radical]
    : [];
  const audioUrl = safeString(data.audio_url || data.audioUrl || '');
  const grammarPoint = safeString(data.grammar_point || data.grammarPoint || 'Chưa có giải thích ngữ pháp.');
  const translation = safeString(data.translation || data.meaning || content.meaning || 'Chưa có dịch.');
  const example = safeString(content.example || data.example || 'Chưa có ví dụ.');

  const renderHanzi = () => {
    if (side === 'front') {
      return (
        <>
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Hán Tự</p>
          <h3 className="mt-4 text-4xl font-black text-white">{safeString(content.term, 'Hán tự')}</h3>
          <p className="mt-4 text-slate-300">Bộ thủ: {radicals.join(', ') || 'Không rõ'}</p>
          <div className="mt-6 rounded-3xl bg-slate-900/90 p-4 text-slate-300">
            <p className="text-sm uppercase text-slate-500">Nét bút</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {strokes.length
                ? strokes.map((stroke, index) => (
                    <span key={index} className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
                      {stroke}
                    </span>
                  ))
                : 'Không có dữ liệu nét bút.'}
            </div>
          </div>
        </>
      );
    }

    return (
      <>
        <p className="text-sm uppercase tracking-[0.35em] text-amber-300">Ý nghĩa & ví dụ</p>
        <p className="mt-4 text-xl font-semibold text-white">{translation}</p>
        <p className="mt-4 text-slate-300">{example}</p>
      </>
    );
  };

  const renderVocab = () => {
    if (side === 'front') {
      return (
        <>
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Từ vựng</p>
          <h3 className="mt-4 text-3xl font-bold text-white">{safeString(content.term, 'Từ mới')}</h3>
          <p className="mt-3 text-slate-300">Phiên âm: {safeString(content.pinyin, '...')}</p>
          <p className="mt-4 text-slate-300">{translation}</p>
        </>
      );
    }

    return (
      <>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm uppercase tracking-[0.35em] text-amber-300">Ghi chú</p>
          <button
            type="button"
            className="rounded-2xl bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300 hover:bg-emerald-500/20"
            onClick={() => audioUrl && new Audio(audioUrl).play()}
            disabled={!audioUrl}
          >
            {audioUrl ? 'Nghe phát âm' : 'Không có audio'}
          </button>
        </div>
        <p className="mt-4 text-slate-300">{safeString(data.notes, 'Không có ghi chú.')}</p>
      </>
    );
  };

  const renderSentence = () => {
    if (side === 'front') {
      return (
        <>
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Câu</p>
          <h3 className="mt-4 text-2xl font-bold text-white">{safeString(content.sentence || content.term, 'Câu mẫu')}</h3>
          <p className="mt-4 text-slate-300">Dịch: {translation}</p>
        </>
      );
    }

    return (
      <>
        <p className="text-sm uppercase tracking-[0.35em] text-amber-300">Phân tích ngữ pháp</p>
        <p className="mt-4 text-slate-300">{grammarPoint}</p>
        <p className="mt-4 text-slate-300">{safeString(data.usage, 'Chưa có phân tích chi tiết.')}</p>
      </>
    );
  };

  const renderDefault = () => {
    if (side === 'front') {
      return (
        <>
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Nội dung học</p>
          <h3 className="mt-4 text-3xl font-bold text-white">{safeString(content.title, 'Nội dung')}</h3>
          <p className="mt-4 text-slate-300">{translation}</p>
        </>
      );
    }

    return (
      <>
        <p className="text-sm uppercase tracking-[0.35em] text-amber-300">Chi tiết</p>
        <p className="mt-4 text-slate-300">{example}</p>
      </>
    );
  };

  return (
    <div className="absolute inset-0 rounded-3xl p-6 text-left" style={{ backfaceVisibility: 'hidden' }}>
      {type === 'hanzi' ? renderHanzi() : type === 'sentence' ? renderSentence() : renderVocab()}
    </div>
  );
};
