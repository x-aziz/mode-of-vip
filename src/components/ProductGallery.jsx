import { useState } from "react";

export default function ProductGallery({ images = [] }) {
  const [active, setActive] = useState(0);
  if (!images.length) return (
    <div style={{background:"var(--dark3)",borderRadius:"var(--radius-lg)",aspectRatio:"1",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:"8px",color:"var(--gold)"}}>
      <span style={{fontSize:"3rem"}}>✦</span>
      <p style={{fontSize:"0.9rem",color:"var(--text-muted)"}}>صورة المنتج</p>
    </div>
  );
  return (
    <div className="gallery">
      <div className="gallery-main" style={{position:"relative",borderRadius:"var(--radius-lg)",overflow:"hidden",background:"var(--dark3)"}}>
        <img src={images[active]} alt="عباية" style={{width:"100%",aspectRatio:"3/4",objectFit:"cover",display:"block"}} />
        {images.length > 1 && <>
          <button onClick={()=>setActive(i=>i===0?images.length-1:i-1)} style={arrowStyle("right")}>‹</button>
          <button onClick={()=>setActive(i=>i===images.length-1?0:i+1)} style={arrowStyle("left")}>›</button>
        </>}
      </div>
      {images.length > 1 && (
        <div style={{display:"flex",gap:"8px",marginTop:"10px",overflowX:"auto",paddingBottom:"4px"}}>
          {images.map((url,i)=>(
            <button key={i} onClick={()=>setActive(i)} style={{
              border: i===active ? "2px solid var(--gold)" : "2px solid transparent",
              borderRadius:"8px",overflow:"hidden",flexShrink:0,width:"64px",height:"64px",padding:0,background:"none",cursor:"pointer"
            }}>
              <img src={url} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
const arrowStyle = (side) => ({
  position:"absolute",[side]:"12px",top:"50%",transform:"translateY(-50%)",
  background:"rgba(0,0,0,0.55)",color:"white",border:"none",
  borderRadius:"50%",width:"36px",height:"36px",fontSize:"1.4rem",
  display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",zIndex:2,
  backdropFilter:"blur(4px)"
});
