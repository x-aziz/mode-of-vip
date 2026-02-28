  const SIZES = [52,54,56,58,60,62];
  export default function SizeSelector({ value, onChange }) {
    return (
      <div>
        <h3 className="section-title">اختر المقاس <span style={{color:"var(--error)"}}>*</span></h3>
        <div style={{display:"flex",gap:"10px",flexWrap:"wrap"}}>
          {SIZES.map(s=>(
            <button key={s} onClick={()=>onChange(s)} style={{
              width:"52px",height:"52px",border: value===s ? "2px solid var(--gold)" : "2px solid var(--border)",
              borderRadius:"10px",background: value===s ? "var(--dark)" : "white",
              color: value===s ? "white" : "var(--text)",fontSize:"1rem",fontWeight:700,
              cursor:"pointer",transition:"all 0.2s",fontFamily:"Cairo, sans-serif"
            }}>{s}</button>
          ))}
        </div>
      </div>
    );
  }
