const COLORS = [
  { id:"marron",      label:"بني / marron",           hex:"#7B4B2A" },
  { id:"bordeau",     label:"العناي / bordeau",        hex:"#7B1C36" },
  { id:"vert",        label:"أخضر مزرق / bleu vert",  hex:"#3A7D6B" },
  { id:"beige",       label:"بيج / beige",             hex:"#D4B896" },
  { id:"bleu_gris",   label:"رمادي مزرق / bleu gris", hex:"#7B9BAA" },
  { id:"bleu_roi",    label:"أزرق ملكي / bleu roi",   hex:"#2244AA" },
  { id:"azraq_fateh", label:"أزرق فاتح بطرز غامق",   hex:"#A8CCE0" },
  { id:"akhdhar",     label:"أخضر بطرز ذهبي",         hex:"#5A7A3A" },
  { id:"bleu_nuit",   label:"Bleu nuit",               hex:"#1A1F3A" },
  { id: "noir",       label: "أسود / noir",            hex: "#000000" },
  { id: "blanc",      label: "أبيض / blanc",           hex: "#FFFFFF" },
];

export default function ColorSelector({ value, onChange }) {
  return (
    <div>
      <h3 className="section-title">اختر اللون <span style={{color:"var(--error)"}}>*</span></h3>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))",gap:"8px"}}>
        {COLORS.map(c=>(
          <button key={c.id} onClick={()=>onChange(c.id)}
            style={{
              display:"flex",alignItems:"center",gap:"8px",padding:"8px 10px",
              border: value===c.id ? "2px solid var(--gold)" : "2px solid var(--border)",
              borderRadius:"8px",background: value===c.id ? "var(--cream2)" : "white",
              cursor:"pointer",transition:"all 0.2s",textAlign:"right",
              boxShadow: value===c.id ? "0 0 0 3px rgba(201,168,76,0.2)" : "none",
            }}>
            <span style={{width:"20px",height:"20px",borderRadius:"50%",background:c.hex,border:"1px solid rgba(0,0,0,0.15)",flexShrink:0}} />
            <span style={{fontSize:"0.75rem",lineHeight:"1.3",color:"var(--text)"}}>{c.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
