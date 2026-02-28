import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../services/firebase";
import ProductGallery from "../components/ProductGallery";
import OrderForm from "../components/OrderForm";
import abaya1 from "../assets/abay1.jpg";
import abaya2 from "../assets/abaya2.jpg";
import abaya3 from "../assets/abaya3.jpg";
import abaya4 from "../assets/abaya4.jpg";
import abaya5 from "../assets/abaya5.jpg";
import abaya6 from "../assets/abaya6.jpg";
import abaya7 from "../assets/abaya7.jpg";
import abaya8 from "../assets/abaya8.jpg";
import abaya9 from "../assets/abaya9.jpg";
import abaya10 from "../assets/abaya10.jpg";
import abaya11 from "../assets/abaya11.jpg";
import abaya12 from "../assets/abaya12.jpg";
import abaya13 from "../assets/abaya13.jpg";


export default function ProductPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const q = query(collection(db, "products"), where("slug", "==", slug || "abaya"), where("active", "==", true));
        const snap = await getDocs(q);
        if (!snap.empty) {
          setProduct({ id: snap.docs[0].id, ...snap.docs[0].data() });
        }
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    fetchProduct();
  }, [slug]);

  const p = product || {
    name: "✨قميص مغربي فاخرة – أناقة رمضان والمناسبات بسعر خاص اليوم",
    
    description: "مصنوعة من أجود أنواع الأقمشة الأصلية",
    price: 6500,
    images: [abaya1, abaya2, abaya3, abaya4, abaya5, abaya6, abaya7, abaya8, abaya9, abaya10, abaya12, abaya13],
  };

  return (
    <div style={{minHeight:"100vh",background:"var(--cream)"}}>
      {/* Header */}
      <header style={{background:"var(--dark)",position:"sticky",top:0,zIndex:100,boxShadow:"0 2px 16px rgba(0,0,0,0.4)"}}>
        <div style={{maxWidth:1100,margin:"0 auto",padding:"14px 24px",display:"flex",alignItems:"center",justifyContent:"center"}}>
          <span style={{color:"var(--gold)",fontFamily:"Amiri,serif",fontSize:"1.4rem",letterSpacing:1}}>✦ MODE OF VIP ✦</span>
        </div>
      </header>
      {/* Hero Banner */}
      <div style={{
        background:"linear-gradient(135deg,var(--dark) 0%,var(--dark3) 60%,#3A2810 100%)",
        color:"white",textAlign:"center",padding:"50px 24px 40px",position:"relative",overflow:"hidden"
      }}>
        <div style={{position:"absolute",inset:0,backgroundImage:"radial-gradient(circle at 20% 50%, rgba(201,168,76,0.08) 0%, transparent 50%)",pointerEvents:"none"}} />
        <div style={{display:"inline-block",background:"var(--gold)",color:"var(--dark)",fontSize:"0.8rem",fontWeight:700,padding:"4px 16px",borderRadius:50,marginBottom:14}}>✨ عرض خاص</div>
        <h1 style={{fontFamily:"Amiri,serif",fontSize:"clamp(1.5rem,4vw,2.2rem)",color:"white",marginBottom:10,textShadow:"0 2px 8px rgba(0,0,0,0.3)"}}>{p.name}</h1>
        <p style={{color:"var(--gold-light)",marginBottom:20,fontSize:"1rem"}}>{p.description}</p>
        <div style={{display:"inline-block",fontSize:"1.8rem",fontWeight:900,color:"var(--gold)",background:"rgba(201,168,76,0.15)",border:"2px solid var(--gold)",padding:"8px 32px",borderRadius:50}}>
          {(p.price||6500).toLocaleString()} دج
        </div>
      </div>

      {/* Main Content */}
      <main style={{maxWidth:1100,margin:"0 auto",padding:"32px 16px 60px"}}>
        {loading ? <div className="spinner" /> : (
          <div style={{display:"grid",gridTemplateColumns:"minmax(0,1fr) minmax(0,1.3fr)",gap:28,alignItems:"start"}}>
            {/* Gallery */}
            <div style={{position:"sticky",top:80}}>
              <ProductGallery images={p.images || []} />
              {/* Product features */}
              <div className="card" style={{marginTop:16}}>
                <h4 style={{fontWeight:700,marginBottom:12,color:"var(--dark)"}}>✦ مميزات المنتج</h4>
                <ul style={{listStyle:"none",display:"flex",flexDirection:"column",gap:8}}>
                  {["تصميم أنيق يناسب جميع المناسبات","ألوان عصرية تتلاءم مع كل الأذواق","متوفرة في المقاسات من 52 إلى 62","شحن سريع لجميع الولايات"].map(f=>(
                    <li key={f} style={{display:"flex",alignItems:"flex-start",gap:8,color:"var(--text-muted)",fontSize:"0.9rem"}}>
                      <span style={{color:"var(--gold)",marginTop:2}}>✦</span>{f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {/* Order Form */}
            <div>
              <OrderForm product={p} />
            </div>
          </div>
        )}
      </main>

      <footer style={{background:"var(--dark)",color:"var(--text-muted)",textAlign:"center",padding:16,fontSize:"0.82rem"}}>
        <p>© {new Date().getFullYear()} MODE OF VIP — جميع الحقوق محفوظة</p>
      </footer>
    </div>
  );
}
