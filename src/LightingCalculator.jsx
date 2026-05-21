import { useState, useEffect, useRef, useCallback, useMemo } from "react";

/* ── Responsive hook ───────────────────────────────────────────── */
function useLayout() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 900);
  useEffect(() => {
    const h = () => setW(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return { mobile: w < 640, tablet: w >= 640 && w < 1024, w };
}

/* ── Design Tokens ─────────────────────────────────────────────── */
const C = {
  paper: "#EDEAE3", ink: "#141210", inkL: "#3A3630", inkF: "#7A756C",
  red: "#BF1C1C", gold: "#A8820A", goldL: "#C9A84C",
  grid: "rgba(100,90,75,0.12)", cardBg: "rgba(255,255,255,0.55)", cardB: "#C8C2B8",
};

/* ── Data Tables ───────────────────────────────────────────────── */
const SKY = [
  { id: "clear", label: "Trời nắng", sub: "Clear Sky", Ecs: 80000 },
  { id: "partly", label: "Nhiều mây", sub: "Partly Cloudy", Ecs: 40000 },
  { id: "overcast", label: "Âm u", sub: "Overcast", Ecs: 15000 },
];
const GLASS = [
  { id: "sc", label: "Kính đơn trong / Single Clear", value: 0.9 },
  { id: "sf", label: "Kính đơn mờ / Single Frosted", value: 0.75 },
  { id: "dc", label: "Kính đôi trong / Double Clear", value: 0.82 },
  { id: "df", label: "Kính đôi mờ / Double Frosted", value: 0.68 },
  { id: "ti", label: "Kính màu / Tinted", value: 0.55 },
  { id: "le", label: "Kính tiết kiệm / Low-E", value: 0.6 },
];
const FRAME = [
  { id: "ws", label: "Khung gỗ nhỏ / Wood narrow", value: 0.85 },
  { id: "wl", label: "Khung gỗ lớn / Wood wide", value: 0.75 },
  { id: "ms", label: "Khung kim loại nhỏ / Metal narrow", value: 0.9 },
  { id: "ml", label: "Khung kim loại lớn / Metal wide", value: 0.8 },
  { id: "cc", label: "Khung bê tông / Concrete", value: 0.7 },
];
const MAINT = [
  { id: "cl", label: "Sạch / Clean", value: 0.95 },
  { id: "no", label: "Bình thường / Normal", value: 0.85 },
  { id: "du", label: "Bụi bẩn / Dusty", value: 0.7 },
  { id: "in", label: "Công nghiệp / Industrial", value: 0.6 },
];
const SPACES = [
  { id: "living", label: "Phòng khách", sub: "Living Room", Eyc: 200 },
  { id: "bedroom", label: "Phòng ngủ", sub: "Bedroom", Eyc: 150 },
  { id: "kitchen", label: "Bếp & Ăn", sub: "Kitchen/Dining", Eyc: 300 },
  { id: "office", label: "Làm việc", sub: "Home Office", Eyc: 500 },
  { id: "corridor", label: "Hành lang", sub: "Corridor", Eyc: 100 },
  { id: "bathroom", label: "Phòng tắm", sub: "Bathroom", Eyc: 200 },
  { id: "custom", label: "Tùy chỉnh", sub: "Custom", Eyc: null },
];
const PROFILES = [
  { id: "direct", label: "Chiếu thẳng / Direct Downlight", snhOpt: 1.2 },
  { id: "semidirect", label: "Nửa chiếu thẳng / Semi-Direct", snhOpt: 1.5 },
  { id: "diffuse", label: "Khuếch tán / Diffuse", snhOpt: 1.8 },
  { id: "indirect", label: "Gián tiếp / Indirect", snhOpt: 2.5 },
];
const TABS = [
  { id: "upload", num: "00", label: "Bản vẽ", sub: "Floor Plan", icon: "\u229E" },
  { id: "p1", num: "01", label: "Tự nhiên", sub: "Natural", icon: "\u2600" },
  { id: "p2", num: "02", label: "Mục tiêu", sub: "Target", icon: "\u25CE" },
  { id: "p3", num: "03", label: "Nhân tạo", sub: "Artificial", icon: "\u2726" },
  { id: "ai", num: "04", label: "AI", sub: "Advisor", icon: "\u2605" },
];

/* ── Responsive Grid helper ────────────────────────────────────── */
function RGrid({ cols = 3, gap = 12, mobile, children }) {
  const mc = cols >= 4 ? 2 : cols >= 3 ? (mobile ? 1 : 2) : 1;
  const actual = mobile ? mc : cols;
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(" + actual + ",1fr)",
      gap: gap + "px",
    }}>
      {children}
    </div>
  );
}

/* ── Tiny UI Atoms ─────────────────────────────────────────────── */
function TL({ children, color = C.inkF, size }) {
  return (
    <span style={{
      fontFamily: "'Space Mono',monospace", fontSize: size || "10px",
      letterSpacing: "0.1em", textTransform: "uppercase", color, lineHeight: 1.2,
      wordBreak: "break-word",
    }}>{children}</span>
  );
}

function SecH({ n, title, mobile }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: mobile ? "8px" : "10px", marginBottom: mobile ? "14px" : "18px", flexWrap: "wrap" }}>
      <TL color={C.red} size={mobile ? "9px" : "10px"}>{String(n).padStart(2, "0")} /</TL>
      <h2 style={{
        fontFamily: "'Playfair Display',serif", fontSize: mobile ? "18px" : "22px",
        fontWeight: 700, color: C.ink, margin: 0, lineHeight: 1,
      }}>{title}</h2>
      <div style={{ flex: 1, minWidth: "20px", height: "1px", background: C.ink, marginBottom: "3px" }} />
    </div>
  );
}

function FL({ children }) {
  return (
    <div style={{
      fontFamily: "'Space Mono',monospace", fontSize: "9px", letterSpacing: "0.08em",
      textTransform: "uppercase", color: C.inkF, marginBottom: "5px", lineHeight: 1.4,
    }}>{children}</div>
  );
}

function Inp({ value, onChange, type = "number", min, max, step = "0.1", placeholder, disabled }) {
  return (
    <input
      type={type} value={value} min={min} max={max} step={step}
      placeholder={placeholder} disabled={disabled}
      onChange={(e) => onChange(type === "number" ? (e.target.value === "" ? 0 : parseFloat(e.target.value) || 0) : e.target.value)}
      style={{
        width: "100%", boxSizing: "border-box",
        background: disabled ? "#F0EDE6" : "rgba(255,255,255,0.7)",
        border: "1px solid " + (disabled ? C.cardB : C.inkL),
        borderRadius: "0", padding: "9px 10px",
        fontFamily: "'Space Mono',monospace", fontSize: "13px", color: C.ink, outline: "none",
      }}
    />
  );
}

function Sel({ value, onChange, options }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}
      style={{
        width: "100%", boxSizing: "border-box",
        background: "rgba(255,255,255,0.7)", border: "1px solid " + C.inkL,
        borderRadius: "0", padding: "9px 10px",
        fontFamily: "'Space Mono',monospace", fontSize: "11px", color: C.ink,
        outline: "none", cursor: "pointer",
      }}>
      {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
    </select>
  );
}

function Sli({ value, onChange, min = 0, max = 1, step = 0.01 }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ flex: 1, accentColor: C.red, cursor: "pointer" }} />
      <span style={{
        fontFamily: "'Space Mono',monospace", fontSize: "12px", color: C.ink,
        minWidth: "38px", textAlign: "right", fontWeight: 700,
      }}>{value.toFixed(2)}</span>
    </div>
  );
}

function DC({ label, value, unit, highlight }) {
  return (
    <div style={{
      background: highlight ? "rgba(191,28,28,0.06)" : C.cardBg,
      border: "1px solid " + (highlight ? C.red : C.cardB),
      padding: "10px 12px", minWidth: 0,
    }}>
      <TL color={highlight ? C.red : C.inkF} size="9px">{label}</TL>
      <div style={{
        fontFamily: "'Space Mono',monospace", fontSize: "17px", fontWeight: 700,
        color: highlight ? C.red : C.ink, marginTop: "5px", lineHeight: 1,
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
      }}>
        {value != null ? value : "\u2014"}
        {unit && <span style={{ fontSize: "10px", color: C.inkF, fontWeight: 400, marginLeft: "3px" }}>{unit}</span>}
      </div>
    </div>
  );
}

function Tag({ children, color = C.ink }) {
  const bg = color === C.red ? C.red : color === C.gold ? C.gold : C.ink;
  return (
    <span style={{
      display: "inline-block", background: bg, color: "#FFF", padding: "2px 6px",
      fontFamily: "'Space Mono',monospace", fontSize: "9px", letterSpacing: "0.06em",
      textTransform: "uppercase", flexShrink: 0,
    }}>{children}</span>
  );
}

function Alrt({ type = "warn", children }) {
  const m = {
    warn: { bg: "rgba(168,130,10,0.08)", b: C.gold, i: "\u26A0", c: C.gold },
    info: { bg: "rgba(26,100,200,0.07)", b: "#3060C0", i: "\u2139", c: "#3060C0" },
    error: { bg: "rgba(191,28,28,0.07)", b: C.red, i: "\u2715", c: C.red },
    ok: { bg: "rgba(26,122,58,0.07)", b: "#1A7A3A", i: "\u2713", c: "#1A7A3A" },
  }[type] || { bg: "rgba(168,130,10,0.08)", b: C.gold, i: "\u26A0", c: C.gold };
  return (
    <div style={{ background: m.bg, border: "1px solid " + m.b, padding: "10px 12px", display: "flex", gap: "8px", alignItems: "flex-start" }}>
      <span style={{ color: m.c, fontFamily: "'Space Mono',monospace", fontSize: "13px", flexShrink: 0 }}>{m.i}</span>
      <span style={{ fontFamily: "'Space Mono',monospace", fontSize: "10px", color: m.c, lineHeight: 1.7, wordBreak: "break-word" }}>{children}</span>
    </div>
  );
}

function Div() {
  return <div style={{ height: "1px", background: "linear-gradient(90deg,transparent," + C.cardB + ",transparent)", margin: "20px 0" }} />;
}

function Corner({ pos }) {
  return (
    <div style={{
      position: "absolute", width: "12px", height: "12px",
      [pos.includes("t") ? "top" : "bottom"]: "-1px",
      [pos.includes("l") ? "left" : "right"]: "-1px",
      borderTop: pos.includes("t") ? "2px solid " + C.red : "none",
      borderBottom: pos.includes("b") ? "2px solid " + C.red : "none",
      borderLeft: pos.includes("l") ? "2px solid " + C.red : "none",
      borderRight: pos.includes("r") ? "2px solid " + C.red : "none",
    }} />
  );
}

/* ── Dropzone ──────────────────────────────────────────────────── */
function Dropzone({ onExtracted, mobile }) {
  const [drag, setDrag] = useState(false);
  const [file, setFile] = useState(null);
  const [prev, setPrev] = useState(null);
  const [loading, setLoading] = useState(false);
  const [log, setLog] = useState([]);
  const [ext, setExt] = useState(null);
  const ref = useRef();
  const addLog = (m) => setLog((p) => [...p, m]);

  const process = useCallback(async (f) => {
    setFile(f); setLog([]); setExt(null);
    const isImg = f.type.startsWith("image/");
    setPrev(isImg ? URL.createObjectURL(f) : null);
    if (!isImg && f.type !== "application/pdf") { setLog(["X Unsupported. Use JPG, PNG or PDF."]); return; }
    setLoading(true); addLog("Reading file...");
    try {
      const b64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result.split(",")[1]); r.onerror = rej; r.readAsDataURL(f); });
      addLog("Sending to AI...");
      const ct = isImg ? f.type : "application/pdf";
      const dt = isImg ? "image" : "document";
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 800,
          messages: [{ role: "user", content: [
            { type: dt, source: { type: "base64", media_type: ct, data: b64 } },
            { type: "text", text: 'Analyze this floor plan. Respond ONLY with JSON (no markdown):\n{"totalFloorArea":<m2>,"totalGlassArea":<m2>,"roomLength":<m>,"roomWidth":<m>,"ceilingHeight":<m or null>,"windowCount":<int>,"roomType":"living"|"bedroom"|"kitchen"|"office"|"corridor"|"bathroom"|"unknown","confidence":"high"|"medium"|"low","notes":"<Vietnamese note>"}' },
          ] }],
        }),
      });
      const data = await resp.json();
      const raw = (data.content || []).map((i) => i.text || "").join("");
      addLog("Parsing response...");
      let parsed = null;
      try { parsed = JSON.parse(raw.replace(/```json|```/g, "").trim()); } catch (_) { const mt = raw.match(/\{[\s\S]+\}/); if (mt) parsed = JSON.parse(mt[0]); }
      if (parsed) {
        setExt(parsed);
        addLog("OK Done (" + (parsed.confidence || "med") + ")");
        addLog("  Floor: " + (parsed.totalFloorArea || "?") + " m2");
        addLog("  Glass: " + (parsed.totalGlassArea || "?") + " m2");
        if (parsed.notes) addLog("  " + parsed.notes);
      } else { addLog("X Parse failed. Enter manually."); }
    } catch (e) { addLog("X " + e.message); }
    setLoading(false);
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div
        onClick={() => ref.current && ref.current.click()}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files[0]) process(e.dataTransfer.files[0]); }}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        style={{
          border: "2px dashed " + (drag ? C.red : C.cardB),
          background: drag ? "rgba(191,28,28,0.04)" : "rgba(255,255,255,0.4)",
          padding: mobile ? "20px 14px" : "28px 20px", textAlign: "center", cursor: "pointer", position: "relative",
        }}>
        <Corner pos="tl" /><Corner pos="tr" /><Corner pos="bl" /><Corner pos="br" />
        <input ref={ref} type="file" accept=".jpg,.jpeg,.png,.pdf,.webp" style={{ display: "none" }}
          onChange={(e) => { if (e.target.files[0]) process(e.target.files[0]); }} />
        {prev ? (
          <img src={prev} alt="preview" style={{ maxHeight: mobile ? "120px" : "160px", maxWidth: "100%", objectFit: "contain", opacity: 0.85 }} />
        ) : (
          <div>
            <div style={{ fontSize: "24px", marginBottom: "8px", opacity: 0.4 }}>+</div>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: mobile ? "13px" : "15px", color: C.ink, marginBottom: "6px" }}>
              {mobile ? "Nhấp để chọn bản vẽ" : "Kéo thả bản vẽ mặt bằng vào đây"}
            </div>
            <TL size="9px">JPG / PNG / PDF / WEBP</TL>
          </div>
        )}
        {file && <div style={{ marginTop: "8px" }}><Tag>{file.name.length > 25 ? file.name.slice(0, 25) + "..." : file.name}</Tag></div>}
        {loading && <div style={{ marginTop: "8px" }}><TL color={C.red} size="9px">ANALYZING...</TL></div>}
      </div>

      {log.length > 0 && (
        <div style={{ background: "rgba(20,18,16,0.04)", border: "1px solid " + C.cardB, padding: "8px 12px" }}>
          <TL size="9px">Process Log</TL>
          <div style={{ marginTop: "4px", display: "flex", flexDirection: "column", gap: "2px" }}>
            {log.map((l, i) => (
              <div key={i} style={{ fontFamily: "'Space Mono',monospace", fontSize: "9px", color: l.startsWith("X") ? C.red : l.startsWith("OK") ? "#1A7A3A" : C.inkL, wordBreak: "break-word" }}>{l}</div>
            ))}
          </div>
        </div>
      )}

      {ext && (
        <div style={{ background: "rgba(26,122,58,0.05)", border: "1px solid #1A7A3A", padding: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "6px" }}>
            <TL color="#1A7A3A" size="9px">Extracted Data</TL>
            <Tag color="#1A7A3A">AI {ext.confidence || "med"}</Tag>
          </div>
          <RGrid cols={3} gap={6} mobile={mobile}>
            {[
              { l: "Floor area", v: ext.totalFloorArea, u: "m\u00B2" },
              { l: "Glass area", v: ext.totalGlassArea, u: "m\u00B2" },
              { l: "Length", v: ext.roomLength, u: "m" },
              { l: "Width", v: ext.roomWidth, u: "m" },
              { l: "Ceiling", v: ext.ceilingHeight, u: "m" },
              { l: "Windows", v: ext.windowCount, u: "" },
            ].map((it) => (
              <div key={it.l} style={{ background: "rgba(255,255,255,0.6)", border: "1px solid " + C.cardB, padding: "6px 8px" }}>
                <TL size="8px">{it.l}</TL>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "13px", color: C.ink, fontWeight: 700, marginTop: "3px" }}>
                  {it.v != null ? it.v : "\u2014"}{it.v != null && it.u && <span style={{ fontSize: "9px", color: C.inkF, marginLeft: "2px" }}>{it.u}</span>}
                </div>
              </div>
            ))}
          </RGrid>
          <button onClick={() => onExtracted(ext)} style={{
            width: "100%", padding: "10px", marginTop: "10px",
            border: "2px solid " + C.ink, background: C.ink, color: C.paper, cursor: "pointer",
            fontFamily: "'Space Mono',monospace", fontSize: "10px", letterSpacing: "0.1em", textTransform: "uppercase",
          }}>Apply to Calculations</button>
        </div>
      )}
    </div>
  );
}

/* ── Phase 1 ───────────────────────────────────────────────────── */
function Phase1({ state, set, mobile }) {
  const { Ss, Scs, eta, glassId, frameId, maintId, method, selectedSky } = state;
  const G = (GLASS.find((g) => g.id === glassId) || GLASS[0]).value;
  const B = (FRAME.find((f) => f.id === frameId) || FRAME[0]).value;
  const M = (MAINT.find((m) => m.id === maintId) || MAINT[0]).value;
  const results = SKY.map((sky) => {
    let Etb = Ss > 0 ? (method === "fruhling" ? (sky.Ecs * eta * Scs) / Ss : (sky.Ecs * Scs * M * G * B) / Ss) : 0;
    return { ...sky, Etb: isFinite(Etb) ? Math.round(Etb) : 0 };
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <SecH n={1} title="Chiếu sáng tự nhiên" mobile={mobile} />
      <RGrid cols={2} gap={12} mobile={mobile}>
        <div><FL>Diện tích sàn (S_s) m2</FL><Inp value={Ss} onChange={(v) => set((s) => ({ ...s, Ss: v }))} min="1" /></div>
        <div><FL>Diện tích kính (S_cs) m2</FL><Inp value={Scs} onChange={(v) => set((s) => ({ ...s, Scs: v }))} min="0" /></div>
      </RGrid>

      <div>
        <FL>Phương pháp tính</FL>
        <RGrid cols={2} gap={8} mobile={false}>
          {[{ id: "fruhling", label: "H.S. Fruhling", sub: "Kính đơn trong" }, { id: "flux", label: "Tổng quang thông", sub: "Total Flux" }].map((mt) => (
            <button key={mt.id} onClick={() => set((s) => ({ ...s, method: mt.id }))}
              style={{
                padding: "10px 12px", border: "2px solid " + (method === mt.id ? C.red : C.cardB),
                background: method === mt.id ? "rgba(191,28,28,0.06)" : "rgba(255,255,255,0.5)",
                cursor: "pointer", textAlign: "left",
              }}>
              <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "10px", fontWeight: 700, color: method === mt.id ? C.red : C.ink }}>{mt.label}</div>
              <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "9px", color: C.inkF, marginTop: "3px" }}>{mt.sub}</div>
            </button>
          ))}
        </RGrid>
      </div>

      {method === "fruhling" ? (
        <div><FL>Hệ số cửa sổ (eta) 0.10-0.50</FL><Sli value={eta} onChange={(v) => set((s) => ({ ...s, eta: v }))} min={0} max={0.8} /></div>
      ) : (
        <RGrid cols={3} gap={10} mobile={mobile}>
          {[{ l: "Loại kính (G)", o: GLASS, k: "glassId", v: G }, { l: "Khung cửa (B)", o: FRAME, k: "frameId", v: B }, { l: "Bảo trì (M)", o: MAINT, k: "maintId", v: M }].map((it) => (
            <div key={it.k}>
              <FL>{it.l}</FL>
              <Sel value={state[it.k]} onChange={(v) => set((s) => ({ ...s, [it.k]: v }))} options={it.o} />
              <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "10px", color: C.red, marginTop: "4px", textAlign: "right" }}>= {it.v.toFixed(2)}</div>
            </div>
          ))}
        </RGrid>
      )}

      <Div />
      <div>
        <FL>Kết quả — nhấp để chọn</FL>
        <RGrid cols={3} gap={10} mobile={mobile}>
          {results.map((r) => {
            const on = selectedSky === r.id;
            return (
              <div key={r.id} onClick={() => set((s) => ({ ...s, selectedSky: r.id, Etb_natural: r.Etb }))}
                style={{
                  border: "2px solid " + (on ? C.red : C.cardB),
                  background: on ? "rgba(191,28,28,0.06)" : C.cardBg,
                  padding: mobile ? "10px" : "14px", cursor: "pointer",
                }}>
                <TL color={on ? C.red : C.inkF} size="9px">{r.sub}</TL>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: mobile ? "12px" : "14px", color: C.ink, fontWeight: 700, margin: "3px 0" }}>{r.label}</div>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "9px", color: C.inkF, marginBottom: "6px" }}>E_cs = {r.Ecs.toLocaleString()} lx</div>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: mobile ? "18px" : "22px", fontWeight: 700, color: on ? C.red : C.ink }}>
                  {r.Etb.toLocaleString()}<span style={{ fontSize: "10px", color: C.inkF, fontWeight: 400, marginLeft: "3px" }}>lx</span>
                </div>
              </div>
            );
          })}
        </RGrid>
      </div>

      <div style={{ background: "rgba(255,255,255,0.5)", border: "1px solid " + C.cardB, padding: "10px 12px" }}>
        <TL size="9px">Formula</TL>
        <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "9px", color: C.inkL, marginTop: "5px", wordBreak: "break-all", lineHeight: 1.6 }}>
          {method === "fruhling"
            ? "E_tb = (E_cs x " + eta.toFixed(2) + " x " + Scs + ") / " + Ss
            : "E_tb = (E_cs x " + Scs + " x " + M.toFixed(2) + " x " + G.toFixed(2) + " x " + B.toFixed(2) + ") / " + Ss}
        </div>
      </div>
    </div>
  );
}

/* ── Phase 2 ───────────────────────────────────────────────────── */
function Phase2({ p1, state, set, mobile }) {
  const { combinedMode, zones, singleSpaceId, customEyc } = state;
  const { Etb_natural, selectedSky, Ss } = p1;
  const addZone = () => set((s) => ({ ...s, zones: [...s.zones, { id: Date.now(), spaceId: "living", area: 20, customEyc: 200 }] }));
  const rmZone = (id) => set((s) => ({ ...s, zones: s.zones.filter((z) => z.id !== id) }));
  const upZone = (id, k, v) => set((s) => ({ ...s, zones: s.zones.map((z) => (z.id === id ? { ...z, [k]: v } : z)) }));

  const calc = useMemo(() => {
    let Et = 0, St = 0;
    if (combinedMode) {
      St = zones.reduce((a, z) => a + (parseFloat(z.area) || 0), 0);
      const ws = zones.reduce((a, z) => { const sp = SPACES.find((s) => s.id === z.spaceId); return a + ((z.spaceId === "custom" ? parseFloat(z.customEyc) || 0 : sp ? sp.Eyc : 0) * (parseFloat(z.area) || 0)); }, 0);
      Et = St > 0 ? ws / St : 0;
    } else {
      const sp = SPACES.find((s) => s.id === singleSpaceId);
      Et = singleSpaceId === "custom" ? parseFloat(customEyc) || 0 : sp ? sp.Eyc : 0;
      St = parseFloat(Ss) || 0;
    }
    return { Etarget: Et, Stotal: St, deltaE: Math.max(0, Et - (Etb_natural || 0)) };
  }, [combinedMode, zones, singleSpaceId, customEyc, Etb_natural, Ss]);

  const prevRef = useRef({});
  useEffect(() => {
    const p = prevRef.current;
    if (p.Etarget !== calc.Etarget || p.Stotal !== calc.Stotal || p.deltaE !== calc.deltaE) {
      prevRef.current = calc;
      set((s) => ({ ...s, ...calc }));
    }
  }, [calc, set]);

  const { Etarget, Stotal, deltaE } = calc;
  const st = Etb_natural && Etarget ? (Etb_natural / Etarget >= 1.5 ? "warn" : Etb_natural / Etarget >= 0.8 ? "ok" : "error") : null;
  const stL = st === "ok" ? "Sufficient" : st === "warn" ? "Glare risk" : st === "error" ? "Deficient" : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <SecH n={2} title="Mục tiêu & Phân tích" mobile={mobile} />
      <div>
        <FL>Chế độ không gian</FL>
        <RGrid cols={2} gap={8} mobile={false}>
          {[false, true].map((mode) => (
            <button key={String(mode)} onClick={() => set((s) => ({ ...s, combinedMode: mode }))}
              style={{ padding: "10px 12px", border: "2px solid " + (combinedMode === mode ? C.red : C.cardB), background: combinedMode === mode ? "rgba(191,28,28,0.06)" : "rgba(255,255,255,0.5)", cursor: "pointer", textAlign: "left" }}>
              <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "10px", fontWeight: 700, color: combinedMode === mode ? C.red : C.ink }}>{mode ? "Liên hoàn" : "Phòng đơn"}</div>
              <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "9px", color: C.inkF, marginTop: "2px" }}>{mode ? "Combined" : "Single"}</div>
            </button>
          ))}
        </RGrid>
      </div>

      {!combinedMode ? (
        <div>
          <FL>Loại phòng — TCVN 7114</FL>
          <div style={{ display: "grid", gridTemplateColumns: mobile ? "repeat(2,1fr)" : "repeat(4,1fr)", gap: "6px", marginTop: "6px" }}>
            {SPACES.map((sp) => (
              <button key={sp.id} onClick={() => set((s) => ({ ...s, singleSpaceId: sp.id }))}
                style={{ padding: "8px 6px", border: "2px solid " + (singleSpaceId === sp.id ? C.red : C.cardB), background: singleSpaceId === sp.id ? "rgba(191,28,28,0.06)" : C.cardBg, cursor: "pointer", textAlign: "center" }}>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "9px", fontWeight: 700, color: singleSpaceId === sp.id ? C.red : C.ink }}>{sp.label}</div>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "8px", color: C.inkF }}>{sp.Eyc ? sp.Eyc + " lx" : "custom"}</div>
              </button>
            ))}
          </div>
          {singleSpaceId === "custom" && <div style={{ marginTop: "10px" }}><FL>E_yc lx</FL><Inp value={customEyc} onChange={(v) => set((s) => ({ ...s, customEyc: v }))} min="0" step="10" /></div>}
        </div>
      ) : (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "6px" }}>
            <FL>Zones</FL>
            <button onClick={addZone} style={{ padding: "5px 10px", border: "1px solid " + C.red, background: "transparent", color: C.red, cursor: "pointer", fontFamily: "'Space Mono',monospace", fontSize: "9px" }}>+ Add</button>
          </div>
          {zones.map((z, i) => {
            const sp = SPACES.find((s) => s.id === z.spaceId);
            return (
              <div key={z.id} style={{ display: "flex", gap: "6px", alignItems: mobile ? "stretch" : "flex-end", flexDirection: mobile ? "column" : "row", background: "rgba(255,255,255,0.5)", border: "1px solid " + C.cardB, padding: "10px", marginBottom: "8px" }}>
                {!mobile && <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "16px", color: C.red, minWidth: "18px", fontWeight: 700 }}>{i + 1}</div>}
                <div style={{ flex: 2 }}><FL>{mobile ? "Zone " + (i + 1) + " Type" : "Type"}</FL><Sel value={z.spaceId} onChange={(v) => upZone(z.id, "spaceId", v)} options={SPACES} /></div>
                <div style={{ flex: 1 }}><FL>Area m2</FL><Inp value={z.area} onChange={(v) => upZone(z.id, "area", v)} min="1" /></div>
                {z.spaceId === "custom" && <div style={{ flex: 1 }}><FL>E_yc lx</FL><Inp value={z.customEyc} onChange={(v) => upZone(z.id, "customEyc", v)} min="0" /></div>}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                  <div><TL size="8px">E_yc</TL><div style={{ fontFamily: "'Space Mono',monospace", fontSize: "13px", color: C.red, fontWeight: 700 }}>{z.spaceId === "custom" ? z.customEyc || "\u2014" : sp ? sp.Eyc : "\u2014"} lx</div></div>
                  {zones.length > 1 && <button onClick={() => rmZone(z.id)} style={{ background: "rgba(191,28,28,0.08)", border: "1px solid " + C.red, color: C.red, padding: "6px 8px", cursor: "pointer", fontFamily: "monospace", fontSize: "12px" }}>X</button>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Div />
      <RGrid cols={3} gap={10} mobile={mobile}>
        <DC label="E_target" value={Math.round(Etarget)} unit="lx" highlight />
        <DC label="S_total" value={Stotal.toFixed(1)} unit="m2" />
        <DC label="E_tb natural" value={Etb_natural || "\u2014"} unit="lx" />
      </RGrid>
      {stL && <Alrt type={st}>{stL} ({(SKY.find((s) => s.id === selectedSky) || SKY[0]).sub})</Alrt>}
      <RGrid cols={2} gap={10} mobile={mobile}>
        <div style={{ background: deltaE > 0 ? "rgba(191,28,28,0.05)" : "rgba(26,122,58,0.05)", border: "2px solid " + (deltaE > 0 ? C.red : "#1A7A3A"), padding: "12px" }}>
          <TL color={deltaE > 0 ? C.red : "#1A7A3A"} size="9px">Deficit (dE)</TL>
          <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "22px", fontWeight: 700, color: deltaE > 0 ? C.red : "#1A7A3A", marginTop: "5px" }}>{deltaE > 0 ? "+" + Math.round(deltaE) : "0"}<span style={{ fontSize: "10px", color: C.inkF, fontWeight: 400, marginLeft: "3px" }}>lx</span></div>
          <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "9px", color: C.inkF, marginTop: "3px" }}>{deltaE > 0 ? "Need artificial" : "OK daytime"}</div>
        </div>
        <div style={{ background: C.cardBg, border: "1px solid " + C.cardB, padding: "12px" }}>
          <TL size="9px">Night requirement</TL>
          <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "22px", fontWeight: 700, color: C.gold, marginTop: "5px" }}>{Math.round(Etarget)}<span style={{ fontSize: "10px", color: C.inkF, fontWeight: 400, marginLeft: "3px" }}>lx</span></div>
          <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "9px", color: C.inkF, marginTop: "3px" }}>Full artificial</div>
        </div>
      </RGrid>
    </div>
  );
}

/* ── Phase 3 ───────────────────────────────────────────────────── */
function Phase3({ p2, state, set, mobile }) {
  const Et = p2.Etarget || 0, St = p2.Stotal || 0;
  const { H, hwp, hprime, phi1, W, mu, k, profileId, roomA, roomB } = state;
  const h = H - hprime - hwp;
  const J = hprime + h > 0 ? hprime / (hprime + h) : 0;
  const Jw = J > 1 / 3;
  const Nmin = Et > 0 && St > 0 && phi1 > 0 && mu > 0 && k > 0 ? Math.ceil((Et * St) / (phi1 * mu * k)) : 0;
  const pd = St > 0 ? ((Nmin * W) / St).toFixed(2) : "0";
  const prof = PROFILES.find((p) => p.id === profileId) || PROFILES[0];
  const a = parseFloat(roomA) || (St > 0 ? Math.sqrt(St * 1.5) : 5);
  const b = parseFloat(roomB) || (a > 0 ? St / a : 4);
  const ar = b > 0 ? a / b : 1;
  const Nc = Math.max(1, Math.round(Math.sqrt(Nmin * ar)));
  const Nr = Math.max(1, Math.ceil(Nmin / Nc));
  const Nt = Nc * Nr;
  const n = Nc > 0 ? a / Nc : a;
  const m = Nr > 0 ? b / Nr : b;
  const q = 0.5 * n, pw = 0.5 * m;
  const snhA = h > 0 ? n / h : 0;
  const spW = snhA > prof.snhOpt;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <SecH n={3} title="Chiếu sáng nhân tạo" mobile={mobile} />
      <RGrid cols={3} gap={12} mobile={mobile}>
        <div><FL>Cao sàn-trần (H) m</FL><Inp value={H} onChange={(v) => set((s) => ({ ...s, H: v }))} min="2" max="20" /></div>
        <div><FL>Cao mặt bằng (h_wp) m</FL><Inp value={hwp} onChange={(v) => set((s) => ({ ...s, hwp: v }))} min="0" max="2" /></div>
        <div><FL>Độ thả đèn (h') m</FL><Inp value={hprime} onChange={(v) => set((s) => ({ ...s, hprime: v }))} min="0" /></div>
      </RGrid>
      <RGrid cols={3} gap={10} mobile={mobile}>
        <DC label="Effective h" value={h.toFixed(2)} unit="m" highlight />
        <DC label="Ratio J" value={J.toFixed(3)} unit="" />
        <div style={{ background: Jw ? "rgba(168,130,10,0.08)" : "rgba(26,122,58,0.06)", border: "2px solid " + (Jw ? C.gold : "#1A7A3A"), padding: "10px 12px" }}>
          <TL color={Jw ? C.gold : "#1A7A3A"} size="9px">Check</TL>
          <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "12px", color: Jw ? C.gold : "#1A7A3A", fontWeight: 700, marginTop: "5px" }}>{Jw ? "Warn J>1/3" : "OK J<=1/3"}</div>
        </div>
      </RGrid>
      {Jw && <Alrt type="warn">h' too large. Ensure h &gt;= 2h' (J &lt;= 0.33). Current J={J.toFixed(3)}.</Alrt>}
      <Div />

      <SecH n={3.1} title="Thông số đèn" mobile={mobile} />
      <RGrid cols={2} gap={12} mobile={mobile}>
        <div><FL>Quang thông (phi) Lm</FL><Inp value={phi1} onChange={(v) => set((s) => ({ ...s, phi1: v }))} min="1" step="1" /></div>
        <div><FL>Công suất (W) Watts</FL><Inp value={W} onChange={(v) => set((s) => ({ ...s, W: v }))} min="1" step="1" /></div>
      </RGrid>
      <div><FL>Utilization mu: {mu.toFixed(2)}</FL><Sli value={mu} onChange={(v) => set((s) => ({ ...s, mu: v }))} min={0.1} max={1} /></div>
      <div><FL>Maintenance k: {k.toFixed(2)}</FL><Sli value={k} onChange={(v) => set((s) => ({ ...s, k: v }))} min={0.1} max={1} /></div>
      <div><FL>Profile</FL><Sel value={profileId} onChange={(v) => set((s) => ({ ...s, profileId: v }))} options={PROFILES} /></div>
      <RGrid cols={2} gap={12} mobile={mobile}>
        <div><FL>Dài (a) m</FL><Inp value={roomA} onChange={(v) => set((s) => ({ ...s, roomA: v }))} min="1" placeholder={"~" + a.toFixed(1)} /></div>
        <div><FL>Rộng (b) m</FL><Inp value={roomB} onChange={(v) => set((s) => ({ ...s, roomB: v }))} min="1" placeholder={"~" + b.toFixed(1)} /></div>
      </RGrid>
      <Div />

      <RGrid cols={mobile ? 2 : 4} gap={10} mobile={false}>
        <DC label="N_min" value={Nmin} unit="den" highlight />
        <DC label={"Grid " + Nc + "x" + Nr} value={Nt} unit="total" />
        <DC label="W/m2" value={pd} unit="" />
        <DC label="Total W" value={Nmin * W} unit="W" />
      </RGrid>
      <RGrid cols={mobile ? 2 : 4} gap={10} mobile={false}>
        <DC label="n (col)" value={n.toFixed(2)} unit="m" />
        <DC label="m (row)" value={m.toFixed(2)} unit="m" />
        <DC label="q (wall)" value={q.toFixed(2)} unit="m" />
        <DC label="p (wall)" value={pw.toFixed(2)} unit="m" />
      </RGrid>
      {spW && <Alrt type="info">Spacing wide: n/h={snhA.toFixed(2)} &gt; {prof.snhOpt}. Consider wider beam or more fixtures.</Alrt>}
      <Div />

      <SecH n={3.2} title="Ceiling Plan" mobile={mobile} />
      <LayoutSVG a={a} b={b} Nc={Nc} Nr={Nr} n={n} m={m} q={q} p={pw} mobile={mobile} />
    </div>
  );
}

/* ── SVG Layout ────────────────────────────────────────────────── */
function LayoutSVG({ a, b, Nc, Nr, n, m, q, p, mobile }) {
  const VW = 600, PAD = 60;
  const sc = Math.min((VW - PAD * 2) / a, (VW * 0.65 - PAD * 2) / b);
  const sw = a * sc + PAD * 2, sh = b * sc + PAD * 2;
  const pts = [];
  for (let r = 0; r < Nr; r++) for (let c = 0; c < Nc; c++) pts.push({ x: PAD + q * sc + c * n * sc, y: PAD + p * sc + r * m * sc });

  return (
    <div style={{ background: "rgba(255,255,255,0.5)", border: "1px solid " + C.cardB, padding: mobile ? "8px" : "16px", overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
      <svg viewBox={"0 0 " + sw + " " + sh} width="100%" style={{ display: "block", maxWidth: sw + "px", margin: "0 auto" }}>
        <defs>
          <pattern id="lg" width={sc * 0.25} height={sc * 0.25} patternUnits="userSpaceOnUse">
            <path d={"M " + sc * 0.25 + " 0 L 0 0 0 " + sc * 0.25} fill="none" stroke="rgba(100,90,75,0.1)" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect x={PAD} y={PAD} width={a * sc} height={b * sc} fill={C.paper} />
        <rect x={PAD} y={PAD} width={a * sc} height={b * sc} fill="url(#lg)" />
        <rect x={PAD} y={PAD} width={a * sc} height={b * sc} fill="none" stroke={C.ink} strokeWidth="2" />
        {[[PAD, PAD, -1, -1], [PAD + a * sc, PAD, 1, -1], [PAD, PAD + b * sc, -1, 1], [PAD + a * sc, PAD + b * sc, 1, 1]].map(([cx, cy, dx, dy], i) => (
          <g key={i}>
            <line x1={cx - dx * 8} y1={cy} x2={cx + dx * 4} y2={cy} stroke={C.red} strokeWidth="1.5" />
            <line x1={cx} y1={cy - dy * 8} x2={cx} y2={cy + dy * 4} stroke={C.red} strokeWidth="1.5" />
          </g>
        ))}
        <line x1={PAD} y1={PAD - 22} x2={PAD + a * sc} y2={PAD - 22} stroke="#3A6CBF" strokeWidth="1" />
        <text x={PAD + a * sc / 2} y={PAD - 10} textAnchor="middle" fill="#3A6CBF" fontSize="10" fontFamily="monospace">a={a.toFixed(1)}m</text>
        <line x1={PAD - 22} y1={PAD} x2={PAD - 22} y2={PAD + b * sc} stroke="#3A6CBF" strokeWidth="1" />
        <text x={PAD - 10} y={PAD + b * sc / 2} textAnchor="middle" fill="#3A6CBF" fontSize="10" fontFamily="monospace" transform={"rotate(-90," + (PAD - 10) + "," + (PAD + b * sc / 2) + ")"}>b={b.toFixed(1)}m</text>
        {Nc > 1 && pts.length >= 2 && <g>
          <line x1={pts[0].x} y1={PAD + b * sc + 16} x2={pts[1].x} y2={PAD + b * sc + 16} stroke="#1A7A3A" strokeWidth="1" strokeDasharray="3,2" />
          <text x={(pts[0].x + pts[1].x) / 2} y={PAD + b * sc + 28} textAnchor="middle" fill="#1A7A3A" fontSize="9" fontFamily="monospace">n={n.toFixed(1)}</text>
        </g>}
        {Nr > 1 && pts.length > Nc && <g>
          <line x1={PAD + a * sc + 16} y1={pts[0].y} x2={PAD + a * sc + 16} y2={pts[Nc].y} stroke="#1A7A3A" strokeWidth="1" strokeDasharray="3,2" />
          <text x={PAD + a * sc + 26} y={(pts[0].y + pts[Nc].y) / 2} textAnchor="middle" fill="#1A7A3A" fontSize="9" fontFamily="monospace" transform={"rotate(-90," + (PAD + a * sc + 26) + "," + ((pts[0].y + pts[Nc].y) / 2) + ")"}>m={m.toFixed(1)}</text>
        </g>}
        {pts.length > 0 && <g>
          <line x1={PAD} y1={pts[0].y} x2={pts[0].x} y2={pts[0].y} stroke={C.gold} strokeWidth="1" strokeDasharray="3,2" />
          <text x={(PAD + pts[0].x) / 2} y={pts[0].y - 5} textAnchor="middle" fill={C.gold} fontSize="9" fontFamily="monospace">q={q.toFixed(1)}</text>
          <line x1={pts[0].x} y1={PAD} x2={pts[0].x} y2={pts[0].y} stroke={C.gold} strokeWidth="1" strokeDasharray="3,2" />
          <text x={pts[0].x + 4} y={(PAD + pts[0].y) / 2} fill={C.gold} fontSize="9" fontFamily="monospace">p={p.toFixed(1)}</text>
        </g>}
        {pts.map((f, i) => <g key={i}>
          <circle cx={f.x} cy={f.y} r={9} fill="rgba(168,130,10,0.12)" stroke={C.gold} strokeWidth="1.5" />
          <circle cx={f.x} cy={f.y} r={3} fill={C.gold} />
          <line x1={f.x - 9} y1={f.y} x2={f.x + 9} y2={f.y} stroke={C.gold} strokeWidth="0.6" opacity="0.5" />
          <line x1={f.x} y1={f.y - 9} x2={f.x} y2={f.y + 9} stroke={C.gold} strokeWidth="0.6" opacity="0.5" />
        </g>)}
        <text x={PAD + a * sc - 4} y={PAD + b * sc - 6} textAnchor="end" fill={C.inkF} fontSize="8" fontFamily="monospace">CEILING PLAN</text>
      </svg>
      <div style={{ display: "flex", gap: mobile ? "8px" : "14px", justifyContent: "center", marginTop: "8px", flexWrap: "wrap" }}>
        {[{ c: C.gold, l: "Luminaire" }, { c: "#3A6CBF", l: "Dim" }, { c: "#1A7A3A", l: "Spacing" }, { c: C.gold, l: "Wall offset" }].map((it) => (
          <div key={it.l} style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: it.c }} />
            <TL size="8px">{it.l}</TL>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── AI Tab ─────────────────────────────────────────────────────── */
function AITab({ p1, p2, p3, mobile }) {
  const [loading, setLoading] = useState(false);
  const [resp, setResp] = useState("");
  const [err, setErr] = useState("");
  const run = async () => {
    setLoading(true); setErr(""); setResp("");
    const prompt = "Expert architectural lighting engineer. Analyze and recommend in Vietnamese.\n\nFloor: " + p1.Ss + "m2, Glass: " + p1.Scs + "m2\nE_tb: " + (p1.Etb_natural || "?") + "lx (" + (SKY.find((s) => s.id === p1.selectedSky) || SKY[0]).sub + ")\nTarget: " + Math.round(p2.Etarget || 0) + "lx, S: " + (p2.Stotal || 0).toFixed(1) + "m2, dE: " + Math.round(p2.deltaE || 0) + "lx\nN_min: " + (p3.Nmin || "?") + ", Lamp: " + p3.phi1 + "lm/" + p3.W + "W\nW/m2: " + (p2.Stotal > 0 ? ((p3.Nmin * p3.W) / p2.Stotal).toFixed(2) : "?") + "\n\n1.Overall 2.Fixture types 3.Energy 4.Natural improvements 5.Comfort 6.TCVN 7114/CIE";
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 900, messages: [{ role: "user", content: prompt }] }) });
      const data = await res.json(); setResp((data.content || []).map((i) => i.text || "").join("\n"));
    } catch (e) { setErr("Error: " + e.message); }
    setLoading(false);
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <SecH n={4} title="Tư vấn AI" mobile={mobile} />
      <RGrid cols={3} gap={10} mobile={mobile}>
        <DC label="E_tb" value={p1.Etb_natural || "\u2014"} unit="lx" />
        <DC label="E_target" value={Math.round(p2.Etarget || 0)} unit="lx" highlight />
        <DC label="N_min" value={p3.Nmin || "\u2014"} unit="" />
      </RGrid>
      <button onClick={run} disabled={loading} style={{
        width: "100%", padding: mobile ? "12px" : "14px", border: "2px solid " + (loading ? C.cardB : C.ink),
        background: loading ? "transparent" : C.ink, color: loading ? C.inkF : C.paper, cursor: loading ? "wait" : "pointer",
        fontFamily: "'Space Mono',monospace", fontSize: "11px", letterSpacing: "0.1em", textTransform: "uppercase",
      }}>{loading ? "ANALYZING..." : "ANALYZE & RECOMMEND"}</button>
      {err && <Alrt type="error">{err}</Alrt>}
      {resp && (
        <div style={{ background: "rgba(255,255,255,0.6)", border: "1px solid " + C.cardB, padding: mobile ? "14px" : "20px" }}>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "12px", paddingBottom: "8px", borderBottom: "1px solid " + C.cardB, flexWrap: "wrap" }}>
            <Tag>AI Claude</Tag><TL size="9px">Analysis</TL>
          </div>
          <div style={{ fontFamily: "'Space Mono',monospace", fontSize: mobile ? "10px" : "11px", color: C.inkL, lineHeight: 1.85, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            {resp.split("**").map((part, i) => i % 2 === 1 ? <strong key={i} style={{ color: C.red }}>{part}</strong> : part)}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Main App ──────────────────────────────────────────────────── */
export default function App() {
  const { mobile } = useLayout();
  const [tab, setTab] = useState("upload");
  const [p1, setP1] = useState({ Ss: 30, Scs: 6, eta: 0.25, glassId: "sc", frameId: "ms", maintId: "no", method: "flux", selectedSky: "partly", Etb_natural: 0 });
  const [p2, setP2] = useState({ combinedMode: false, singleSpaceId: "living", customEyc: 200, zones: [{ id: 1, spaceId: "living", area: 20, customEyc: 200 }], Etarget: 200, Stotal: 30, deltaE: 0 });
  const [p3, setP3] = useState({ H: 3.0, hwp: 0.85, hprime: 0, phi1: 1200, W: 12, mu: 0.6, k: 0.8, profileId: "direct", roomA: "", roomB: "", Nmin: 0, Ntotal: 0, Ncols: 0, Nrows: 0 });

  const handleExt = (data) => {
    if (data.totalFloorArea) setP1((s) => ({ ...s, Ss: data.totalFloorArea }));
    if (data.totalGlassArea) setP1((s) => ({ ...s, Scs: data.totalGlassArea }));
    if (data.ceilingHeight) setP3((s) => ({ ...s, H: data.ceilingHeight }));
    if (data.roomLength) setP3((s) => ({ ...s, roomA: String(data.roomLength) }));
    if (data.roomWidth) setP3((s) => ({ ...s, roomB: String(data.roomWidth) }));
    if (data.roomType && data.roomType !== "unknown") setP2((s) => ({ ...s, singleSpaceId: data.roomType }));
    setTab("p1");
  };

  const sn = TABS.findIndex((t) => t.id === tab) + 1;
  const pad = mobile ? "14px 12px" : "24px 24px 28px";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Space+Mono:wght@400;700&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html{-webkit-text-size-adjust:100%;font-size:16px}
        body{background:#D6D2C8;overflow-x:hidden}
        select option{background:#FFF}
        input:focus,select:focus{border-color:#BF1C1C !important}
        input[type=number]{-moz-appearance:textfield}
        input::-webkit-outer-spin-button,input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
      `}</style>

      <div style={{
        minHeight: "100vh", backgroundColor: C.paper,
        backgroundImage: "linear-gradient(" + C.grid + " 1px, transparent 1px),linear-gradient(90deg," + C.grid + " 1px, transparent 1px)",
        backgroundSize: "24px 24px",
        display: "flex", flexDirection: "column", alignItems: "center",
        padding: mobile ? "8px 4px 30px" : "20px 12px 40px",
      }}>
        <div style={{
          width: "100%", maxWidth: "820px", border: "3px solid " + C.ink, position: "relative", background: C.paper,
          backgroundImage: "linear-gradient(" + C.grid + " 1px, transparent 1px),linear-gradient(90deg," + C.grid + " 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}>
          {/* Red corners */}
          {["tl", "tr", "bl", "br"].map((p) => (
            <div key={p} style={{
              position: "absolute", width: "14px", height: "14px", zIndex: 10,
              [p.includes("t") ? "top" : "bottom"]: "-3px", [p.includes("l") ? "left" : "right"]: "-3px",
              borderTop: p.includes("t") ? "3px solid " + C.red : "none", borderBottom: p.includes("b") ? "3px solid " + C.red : "none",
              borderLeft: p.includes("l") ? "3px solid " + C.red : "none", borderRight: p.includes("r") ? "3px solid " + C.red : "none",
            }} />
          ))}

          {/* Header */}
          <div style={{ background: C.ink, color: C.paper, padding: mobile ? "6px 10px" : "7px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "4px" }}>
            <TL color="#C9A84C" size={mobile ? "8px" : "10px"}>LUXCALC PRO — REV.2026</TL>
            {!mobile && <TL color="rgba(255,255,255,0.5)">ARCHITECTURAL LIGHTING — TCVN</TL>}
          </div>

          {/* Sub-header */}
          <div style={{ borderBottom: "1px solid " + C.cardB, padding: mobile ? "3px 10px" : "4px 16px", display: "flex", justifyContent: "flex-end", gap: "16px" }}>
            {!mobile && <TL size="9px">SCALE 1:1</TL>}
            <TL size="9px">SHEET {String(sn).padStart(2, "0")}/{String(TABS.length).padStart(2, "0")}</TL>
          </div>

          {/* Title */}
          <div style={{ padding: mobile ? "12px 12px 10px" : "18px 20px 12px", borderBottom: "1px solid " + C.cardB }}>
            <TL color={C.red} size={mobile ? "8px" : "9px"}>— CALCULATOR / MAKER</TL>
            <div style={{ display: "flex", alignItems: "baseline", marginTop: "4px" }}>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: mobile ? "26px" : "36px", fontWeight: 900, color: C.ink, lineHeight: 1 }}>LuxCalc </h1>
              <span style={{ fontFamily: "'Playfair Display',serif", fontSize: mobile ? "26px" : "36px", fontWeight: 700, fontStyle: "italic", color: C.red, lineHeight: 1 }}>Pro</span>
            </div>
            {!mobile && <p style={{ fontFamily: "'Space Mono',monospace", fontSize: "9px", color: C.inkF, marginTop: "5px", letterSpacing: "0.03em", maxWidth: "520px", lineHeight: 1.7 }}>
              Tính toán chiếu sáng tự nhiên & nhân tạo — TCVN 7114:2008, CIE S 008/E:2001
            </p>}
          </div>

          {/* Tabs — responsive */}
          <div style={{
            display: "flex", borderBottom: "1px solid " + C.ink, background: "rgba(255,255,255,0.3)",
            overflowX: mobile ? "auto" : "visible", WebkitOverflowScrolling: "touch",
          }}>
            {TABS.map((t, i) => (
              <button key={t.id} onClick={() => setTab(t.id)}
                style={{
                  flex: mobile ? "0 0 auto" : 1,
                  minWidth: mobile ? "64px" : "auto",
                  padding: mobile ? "8px 10px" : "10px 6px", border: "none",
                  borderRight: i < TABS.length - 1 ? "1px solid " + C.cardB : "none",
                  background: tab === t.id ? C.ink : "transparent",
                  cursor: "pointer", textAlign: "center", position: "relative",
                  whiteSpace: "nowrap",
                }}>
                {mobile ? (
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "10px", fontWeight: 700, color: tab === t.id ? C.paper : C.ink }}>{t.icon} {t.label}</div>
                ) : (<>
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "8px", letterSpacing: "0.1em", color: tab === t.id ? "rgba(255,255,255,0.5)" : C.inkF, marginBottom: "3px" }}>{t.num}</div>
                  <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "12px", fontWeight: 700, color: tab === t.id ? C.paper : C.ink, lineHeight: 1 }}>{t.label}</div>
                  <div style={{ fontFamily: "'Space Mono',monospace", fontSize: "8px", color: tab === t.id ? "rgba(255,255,255,0.4)" : C.inkF, marginTop: "2px" }}>{t.sub}</div>
                </>)}
                {tab === t.id && <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "2px", background: C.red }} />}
              </button>
            ))}
          </div>

          {/* Content */}
          <div style={{ padding: pad, minHeight: "300px" }}>
            {tab === "upload" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                <SecH n="00" title="Tải bản vẽ" mobile={mobile} />
                <div style={{ background: "rgba(255,255,255,0.4)", border: "1px solid " + C.cardB, padding: "12px" }}>
                  <div style={{ display: "flex", gap: "6px", alignItems: "flex-start", flexWrap: "wrap" }}>
                    <Tag>AI Vision</Tag>
                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: "9px", color: C.inkL, lineHeight: 1.7, flex: 1, minWidth: "150px" }}>
                      Upload floor plan. AI extracts area, glass, dimensions. Verify before calculating.
                    </span>
                  </div>
                </div>
                <Dropzone onExtracted={handleExt} mobile={mobile} />
                <Alrt type="info">Skip: enter data manually in tab 01. AI data auto-fills on Apply.</Alrt>
              </div>
            )}
            {tab === "p1" && <Phase1 state={p1} set={setP1} mobile={mobile} />}
            {tab === "p2" && <Phase2 p1={p1} state={p2} set={setP2} mobile={mobile} />}
            {tab === "p3" && <Phase3 p2={p2} state={p3} set={setP3} mobile={mobile} />}
            {tab === "ai" && <AITab p1={p1} p2={p2} p3={p3} mobile={mobile} />}
          </div>

          {/* Footer */}
          <div style={{ background: C.ink, padding: mobile ? "4px 10px" : "5px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <TL color="rgba(255,255,255,0.4)" size={mobile ? "8px" : "10px"}>Architecture & Interior 2026</TL>
            <TL color="rgba(255,255,255,0.4)" size={mobile ? "8px" : "10px"}>HTD LUXCALC REV.01</TL>
          </div>
        </div>
      </div>
    </>
  );
}
