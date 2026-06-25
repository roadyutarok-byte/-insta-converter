import { useRef, useState, useEffect } from "react";

const SIZES = [
  { label: "1080 × 1350（縦長・推奨）", w: 1080, h: 1350 },
  { label: "1080 × 1080（正方形）", w: 1080, h: 1080 },
  { label: "1200 × 1200（正方形・大）", w: 1200, h: 1200 },
  { label: "800 × 800（正方形・小）", w: 800, h: 800 },
];

export default function App() {
  const [image, setImage] = useState(null);
  const [sizeIdx, setSizeIdx] = useState(0);
  const [padding, setPadding] = useState(0.08);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [dragging, setDragging] = useState(false);
  const dstRef = useRef(null);
  const srcRef = useRef(null);

  const processFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => setImage(img);
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (!image || !srcRef.current || !dstRef.current) return;
    const { w, h } = SIZES[sizeIdx];
    const sc = srcRef.current;
    const maxP = 200;
    sc.width = maxP;
    sc.height = Math.round(maxP * (image.height / image.width));
    sc.getContext("2d").drawImage(image, 0, 0, sc.width, sc.height);
    const dc = dstRef.current;
    dc.width = w; dc.height = h;
    const ctx = dc.getContext("2d");
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);
    const padX = Math.round(w * padding), padY = Math.round(h * padding);
    const availW = w - padX * 2, availH = h - padY * 2;
    const ir = image.width / image.height, br = availW / availH;
    let dw, dh;
    if (ir > br) { dw = availW; dh = Math.round(availW / ir); }
    else { dh = availH; dw = Math.round(availH * ir); }
    ctx.drawImage(image, Math.round((w - dw) / 2), Math.round((h - dh) / 2), dw, dh);
  }, [image, sizeIdx, padding, bgColor]);

  const download = () => {
    const { w, h } = SIZES[sizeIdx];
    const a = document.createElement("a");
    a.download = `insta_${w}x${h}.png`;
    a.href = dstRef.current.toDataURL("image/png");
    a.click();
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "2rem 1rem", fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: 20, fontWeight: 500, marginBottom: "1.5rem" }}>インスタ用チラシ変換</h1>
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); processFile(e.dataTransfer.files[0]); }}
        onClick={() => document.getElementById("fi").click()}
        style={{
          border: `1.5px dashed ${dragging ? "#378ADD" : "#aaa"}`,
          borderRadius: 12, padding: "2.5rem", textAlign: "center",
          cursor: "pointer", background: dragging ? "#E6F1FB" : "#f7f7f7"
        }}
      >
        <p style={{ margin: 0, fontSize: 16 }}>チラシ画像をドロップ、またはクリックして選択</p>
        <p style={{ margin: "6px 0 0", fontSize: 13, color: "#888" }}>JPG / PNG / WebP 対応</p>
        <input id="fi" type="file" accept="image/*" style={{ display: "none" }}
          onChange={e => processFile(e.target.files[0])} />
      </div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: "1rem", alignItems: "center" }}>
        <select value={sizeIdx} onChange={e => setSizeIdx(Number(e.target.value))}
          style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #ccc", fontSize: 14 }}>
          {SIZES.map((s, i) => <option key={i} value={i}>{s.label}</option>)}
        </select>
        <select value={padding} onChange={e => setPadding(Number(e.target.value))}
          style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #ccc", fontSize: 14 }}>
          <option value={0.05}>余白 小（5%）</option>
          <option value={0.08}>余白 中（8%）</option>
          <option value={0.12}>余白 大（12%）</option>
        </select>
        <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)}
          style={{ width: 36, height: 32, border: "1px solid #ccc", borderRadius: 4, cursor: "pointer" }} />
      </div>
      {image && (
        <div style={{ display: "flex", gap: "2rem", marginTop: "1.5rem", flexWrap: "wrap" }}>
          <div>
            <p style={{ fontSize: 13, color: "#888", marginBottom: 8 }}>元画像</p>
            <canvas ref={srcRef} style={{ borderRadius: 8, border: "1px solid #eee", maxWidth: "100%" }} />
          </div>
          <div>
            <p style={{ fontSize: 13, color: "#888", marginBottom: 8 }}>インスタ用プレビュー</p>
            <canvas ref={dstRef} style={{ borderRadius: 8, border: "1px solid #eee", maxWidth: 200, maxHeight: 280, width: "auto", height: "auto" }} />
          </div>
        </div>
      )}
      {image && (
        <button onClick={download}
          style={{ marginTop: "1.5rem", padding: "10px 24px", fontSize: 15, borderRadius: 8, border: "1px solid #ccc", background: "#fff", cursor: "pointer" }}>
          ⬇ PNGでダウンロード
        </button>
      )}
    </div>
  );
}
