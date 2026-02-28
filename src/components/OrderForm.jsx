import { useState } from "react";
import { db } from "../services/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { WILAYAS, BALADIYAT } from "../utils/data";
import ColorSelector from "./ColorSelector";
import SizeSelector from "./SizeSelector";

const PRICE = 6400;

// WIN DELIVERY – Tarifs de Livraison (from the official price sheet)
// home = à domicile, office = stop desk, retour = return fee
// null = not available / not listed
const DELIVERY_PRICES = {
  "أدرار":           { home: 1300, office: 950,  retour: 300 },
  "الشلف":           { home: 850,  office: 500,  retour: 200 },
  "الأغواط":         { home: 950,  office: 600,  retour: 200 },
  "أم البواقي":      { home: 850,  office: 500,  retour: 200 },
  "باتنة":           { home: 900,  office: 500,  retour: 200 },
  "بجاية":           { home: 800,  office: 500,  retour: 200 },
  "بسكرة":           { home: 950,  office: 600,  retour: 250 },
  "بشار":            { home: 1000, office: 700,  retour: 250 },
  "البليدة":         { home: 700,  office: 450,  retour: 200 },
  "البويرة":         { home: 800,  office: 500,  retour: 200 },
  "تمنراست":         { home: 1500, office: 1100, retour: 300 },
  "تبسة":            { home: 900,  office: 500,  retour: 200 },
  "تلمسان":          { home: 900,  office: 550,  retour: 200 },
  "تيارت":           { home: 900,  office: 500,  retour: 200 },
  "تيزي وزو":        { home: 800,  office: 500,  retour: 200 },
  "الجزائر":         { home: 500,  office: 250,  retour: 0   }, // retour GRATUIT
  "الجلفة":          { home: 950,  office: 550,  retour: 200 },
  "جيجل":            { home: 900,  office: 500,  retour: 200 },
  "سطيف":            { home: 800,  office: 500,  retour: 200 },
  "سعيدة":           { home: 900,  office: 500,  retour: 200 },
  "سكيكدة":          { home: 900,  office: 500,  retour: 200 },
  "سيدي بلعباس":     { home: 900,  office: 500,  retour: 200 },
  "عنابة":           { home: 850,  office: 500,  retour: 200 },
  "قالمة":           { home: 900,  office: 500,  retour: 200 },
  "قسنطينة":         { home: 800,  office: 500,  retour: 200 },
  "المدية":          { home: 800,  office: 500,  retour: 200 },
  "مستغانم":         { home: 900,  office: 500,  retour: 200 },
  "المسيلة":         { home: 850,  office: 550,  retour: 200 },
  "معسكر":           { home: 900,  office: 500,  retour: 200 },
  "ورقلة":           { home: 950,  office: 650,  retour: 250 },
  "وهران":           { home: 800,  office: 500,  retour: 200 },
  "البيض":           { home: 1000, office: 650,  retour: 200 },
  "إليزي":           { home: null, office: null, retour: null },
  "برج بوعريريج":    { home: 800,  office: 500,  retour: 200 },
  "بومرداس":         { home: 700,  office: 450,  retour: 200 },
  "الطارف":          { home: 850,  office: 500,  retour: 200 },
  "تندوف":           { home: null, office: null, retour: null },
  "تيسمسيلت":        { home: 900,  office: null, retour: 200 },
  "الوادي":          { home: 950,  office: 650,  retour: 250 },
  "خنشلة":           { home: 900,  office: null, retour: 200 },
  "سوق أهراس":       { home: 900,  office: 500,  retour: 200 },
  "تيبازة":          { home: 700,  office: 450,  retour: 200 },
  "ميلة":            { home: 900,  office: 500,  retour: 200 },
  "عين الدفلى":      { home: 800,  office: 500,  retour: 200 },
  "النعامة":         { home: 1000, office: 650,  retour: 250 },
  "عين تموشنت":      { home: 900,  office: 500,  retour: 200 },
  "غرداية":          { home: 950,  office: 600,  retour: 250 },
  "غليزان":          { home: 900,  office: 500,  retour: 200 },
  // New wilayas from second image
  "تيميمون":         { home: 1300, office: null, retour: 250 },
  "برج باجي مختار":  { home: null, office: null, retour: null },
  "أولاد جلال":      { home: 950,  office: 500,  retour: 250 },
  "بني عباس":        { home: 1000, office: null, retour: 250 },
  "إن صالح":         { home: 1500, office: null, retour: 300 },
  "إن قزام":         { home: 1500, office: null, retour: 300 },
  "توقرت":           { home: 950,  office: 650,  retour: 300 },
  "جانت":            { home: null, office: null, retour: null },
  "المغير":          { home: 950,  office: null, retour: 300 },
  "المنيعة":         { home: 1000, office: null, retour: 300 },
};

function getDeliveryCost(wilaya, deliveryType) {
  const d = DELIVERY_PRICES[wilaya];
  if (!d) return null;
  return deliveryType === "home" ? d.home : d.office;
}

export default function OrderForm({ product }) {
  const [color, setColor]           = useState(null);
  const [size, setSize]             = useState(null);
  const [qty, setQty]               = useState(1);
  const [deliveryType, setDeliveryType] = useState("home");
  const [wilaya, setWilaya]         = useState("");
  const [baladiya, setBaladiya]     = useState("");
  const [name, setName]             = useState("");
  const [phone, setPhone]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [submitted, setSubmitted]   = useState(false);
  const [error, setError]           = useState("");

  const productTotal     = PRICE * qty;
  const rawDeliveryCost  = wilaya ? getDeliveryCost(wilaya, deliveryType) : null;

  // ── PROMO: buy 2+ pieces → free delivery OR 500 DZD discount ──
  const PROMO_QTY        = 2;           // trigger threshold
  const PROMO_DISCOUNT   = 500;         // fallback discount when delivery already free
  const promoActive      = qty >= PROMO_QTY;

  // If delivery is already 0 (e.g. Alger retour) or unavailable, apply 500 DZD discount instead
  const deliveryIsFree   = rawDeliveryCost === 0 || rawDeliveryCost == null;
  const promoType        = promoActive
    ? (deliveryIsFree ? "discount" : "freeDelivery")
    : null;

  const deliveryCost     = promoActive && promoType === "freeDelivery" ? 0 : rawDeliveryCost;
  const discountAmount   = promoActive && promoType === "discount" ? PROMO_DISCOUNT : 0;
  const grandTotal       = productTotal + (deliveryCost ?? 0) - discountAmount;

  const validate = () => {
    if (!name.trim())  return "يرجى إدخال الاسم واللقب";
    if (!/^0[567]\d{8}$/.test(phone.trim())) return "رقم الهاتف غير صحيح (مثال: 0551234567)";
    if (!wilaya)       return "يرجى اختيار الولاية";
    if (!color)        return "يرجى اختيار اللون";
    if (!size)         return "يرجى اختيار المقاس";
    return null;
  };

  const handleSubmit = async () => {
    setError("");
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    try {
      await addDoc(collection(db, "orders"), {
        productId:    product?.id   || "abaya",
        productName:  product?.name || "قميص مغربي فاخر",
        name: name.trim(),
        phone: phone.trim(),
        wilaya, baladiya, deliveryType,
        color, size, qty,
        productTotal,
        rawDeliveryCost: rawDeliveryCost ?? 0,
        deliveryCost: deliveryCost ?? 0,
        discountAmount,
        promoType: promoType || "none",
        grandTotal: rawDeliveryCost != null ? grandTotal : productTotal - discountAmount,
        status: "new",
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
    } catch (e) {
      console.error(e);
      setError("حدث خطأ أثناء الإرسال. يرجى المحاولة مجدداً.");
    }
    setLoading(false);
  };

  const resetForm = () => {
    setSubmitted(false); setName(""); setPhone("");
    setColor(null); setSize(null); setQty(1);
    setWilaya(""); setBaladiya(""); setError("");
  };

  /* ── SUCCESS SCREEN ── */
  if (submitted) return (
    <div style={{minHeight:"60vh",display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
      <div className="card fade-up" style={{textAlign:"center",maxWidth:440,width:"100%",padding:"48px 32px"}}>
        <div style={{
          width:70,height:70,background:"#2D7A4A",color:"white",
          fontSize:"2rem",borderRadius:"50%",display:"flex",
          alignItems:"center",justifyContent:"center",margin:"0 auto 20px"
        }}>✓</div>
        <h2 style={{fontFamily:"Amiri,serif",fontSize:"1.7rem",marginBottom:8}}>تم تسجيل طلبك بنجاح!</h2>
        <p style={{color:"var(--text-muted)",marginBottom:24}}>سيتصل بك فريق MODE OF VIP قريباً لتأكيد الطلب</p>
        <div style={{background:"var(--cream2)",borderRadius:12,padding:16,marginBottom:24,textAlign:"right"}}>
          {[
            ["الاسم",             name],
            ["اللون",             color],
            ["المقاس",            size],
            ["الكمية",            qty],
            ["سعر المنتجات",      `${productTotal.toLocaleString()} دج`],
            ["التوصيل إلى " + wilaya,
              promoType === "freeDelivery" ? "مجاني 🎁 (عرض خاص)"
              : rawDeliveryCost != null
                ? rawDeliveryCost === 0 ? "مجاني 🎁" : `${rawDeliveryCost.toLocaleString()} دج`
                : "غير محدد"],
            ...(promoType === "discount" ? [["خصم العرض الخاص", `− ${PROMO_DISCOUNT.toLocaleString()} دج`]] : []),
            ["المجموع الكلي",
              rawDeliveryCost != null ? `${grandTotal.toLocaleString()} دج` : `${productTotal.toLocaleString()} دج`],
          ].map(([k, v]) => (
            <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:"1px solid var(--border)"}}>
              <span style={{color:"var(--text-muted)",fontSize:"0.86rem"}}>{k}</span>
              <span style={{fontWeight:700,fontSize:"0.92rem",color: k.includes("خصم") || k.includes("مجموع") ? "var(--gold)" : "inherit"}}>{v}</span>
            </div>
          ))}
        </div>
        <button className="btn-order" onClick={resetForm}>طلب جديد</button>
      </div>
    </div>
  );

  /* ── FORM ── */
  return (
    <div className="fade-up">
      <div className="card" style={{marginBottom:16}}>
        <ColorSelector value={color} onChange={setColor} />
      </div>
      <div className="card" style={{marginBottom:16}}>
        <SizeSelector value={size} onChange={setSize} />
      </div>

      {/* Quantity */}
      <div className="card" style={{marginBottom:16,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <h3 className="section-title" style={{marginBottom:0}}>الكمية</h3>
        <div style={{display:"flex",alignItems:"center",gap:16}}>
          <button onClick={()=>setQty(q=>Math.max(1,q-1))} className="qty-btn">−</button>
          <span style={{fontSize:"1.3rem",fontWeight:700,minWidth:28,textAlign:"center"}}>{qty}</span>
          <button onClick={()=>setQty(q=>Math.min(10,q+1))} className="qty-btn">+</button>
        </div>
      </div>

      {/* ── PROMO BANNER ── */}
      <div style={{
        borderRadius:14,padding:"14px 18px",marginBottom:16,
        background:"linear-gradient(135deg,#7a4a00,#C9A84C,#7a4a00)",
        backgroundSize:"200% 200%",
        border:"2px solid #C9A84C",
        position:"relative",overflow:"hidden",
      }}>
        {/* shimmer line */}
        <div style={{position:"absolute",top:0,left:0,right:0,height:"2px",background:"linear-gradient(90deg,transparent,#fff8,transparent)"}} />
        <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
          <span style={{fontSize:"2rem",flexShrink:0}}>🎁</span>
          <div style={{flex:1}}>
            <div style={{
              color:"#fff",fontWeight:900,fontSize:"1rem",
              textShadow:"0 1px 4px rgba(0,0,0,0.4)",marginBottom:4
            }}>
              عرض خاص — اشتري قطعتين أو أكثر!
            </div>
            <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
              <span style={{
                background:"rgba(0,0,0,0.3)",color:"#FFD700",
                borderRadius:20,padding:"3px 12px",fontSize:"0.82rem",fontWeight:700,
                border:"1px solid rgba(255,215,0,0.4)"
              }}>🚚 توصيل مجاني</span>
              <span style={{color:"rgba(255,255,255,0.7)",fontSize:"0.82rem",alignSelf:"center"}}>أو</span>
              <span style={{
                background:"rgba(0,0,0,0.3)",color:"#FFD700",
                borderRadius:20,padding:"3px 12px",fontSize:"0.82rem",fontWeight:700,
                border:"1px solid rgba(255,215,0,0.4)"
              }}>💰 خصم 500 دج</span>
            </div>
          </div>
          {/* live status pill */}
          <div style={{
            background: promoActive ? "rgba(0,180,80,0.25)" : "rgba(0,0,0,0.25)",
            border: `1px solid ${promoActive ? "#00cc55" : "rgba(255,255,255,0.2)"}`,
            borderRadius:30,padding:"6px 14px",textAlign:"center",flexShrink:0,
          }}>
            {promoActive ? (
              <>
                <div style={{color:"#00ff88",fontWeight:900,fontSize:"1rem",lineHeight:1}}>✓ مفعّل</div>
                <div style={{color:"rgba(255,255,255,0.7)",fontSize:"0.7rem",marginTop:2}}>
                  {promoType === "freeDelivery" ? "توصيل مجاني 🚚" : "خصم 500 دج 💰"}
                </div>
              </>
            ) : (
              <>
                <div style={{color:"rgba(255,255,255,0.5)",fontWeight:700,fontSize:"0.85rem",lineHeight:1}}>
                  {qty === 1 ? "قطعة واحدة" : `${qty} قطع`}
                </div>
                <div style={{color:"rgba(255,255,255,0.4)",fontSize:"0.7rem",marginTop:2}}>
                  أضف قطعة للتفعيل
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 style={{
          fontSize:"1.05rem",fontWeight:700,marginBottom:18,
          paddingBottom:12,borderBottom:"1px solid var(--border)",textAlign:"center"
        }}>🛒 تفاصيل الطلب</h3>

        {/* Name & Phone */}
        <div className="form-row">
          <div className="input-group">
            <label>الاسم واللقب *</label>
            <input type="text" placeholder="أحمد بن علي" value={name} onChange={e=>setName(e.target.value)} />
          </div>
          <div className="input-group">
            <label>رقم الهاتف *</label>
            <input type="tel" placeholder="0551234567" value={phone} onChange={e=>setPhone(e.target.value)} dir="ltr" />
          </div>
        </div>

        {/* Wilaya & Baladiya */}
        <div className="form-row">
          <div className="input-group">
            <label>الولاية *</label>
            <select value={wilaya} onChange={e=>{setWilaya(e.target.value);setBaladiya("");}}>
              <option value="">اختر ولايتك</option>
              {WILAYAS.map(w=><option key={w} value={w}>{w}</option>)}
            </select>
          </div>
          <div className="input-group">
            <label>البلدية</label>
            <select value={baladiya} onChange={e=>setBaladiya(e.target.value)} disabled={!wilaya}>
              <option value="">اختر البلدية</option>
              {(BALADIYAT[wilaya]||[]).map(b=><option key={b} value={b}>{b}</option>)}
              {wilaya&&!BALADIYAT[wilaya]&&<option value={wilaya+" مركز"}>{wilaya} (مركز)</option>}
            </select>
          </div>
        </div>

        {/* Delivery type toggle */}
        <div style={{marginBottom:14}}>
          <label style={{fontSize:"0.85rem",fontWeight:600,color:"var(--text-muted)",display:"block",marginBottom:8}}>
            مكان التوصيل
          </label>
          <div style={{display:"flex",gap:10}}>
            {[
              {v:"home",   l:"🏠 للمنزل"},
              {v:"office", l:"🏢 مكتب التوصيل"},
            ].map(({v,l})=>(
              <label key={v} onClick={()=>setDeliveryType(v)} style={{
                flex:1,display:"flex",alignItems:"center",gap:8,padding:"10px 14px",
                border:`1.5px solid ${deliveryType===v?"var(--gold)":"var(--border)"}`,
                borderRadius:8,cursor:"pointer",fontSize:"0.9rem",
                background:deliveryType===v?"var(--cream2)":"white",
                fontWeight:deliveryType===v?600:400,transition:"all 0.2s"
              }}>
                <input type="radio" value={v} checked={deliveryType===v}
                  onChange={()=>setDeliveryType(v)} style={{accentColor:"var(--gold)"}} />
                {l}
              </label>
            ))}
          </div>
        </div>

        {/* ── DELIVERY COST BANNER (shown after wilaya selected) ── */}
        {wilaya && (
          <div style={{
            borderRadius:12,padding:"14px 18px",marginBottom:14,
            background: deliveryCost != null
              ? "linear-gradient(135deg,#0f2d1f,#1a5c38)"
              : "linear-gradient(135deg,#2d1010,#5c1a1a)",
            border: `1px solid ${deliveryCost != null ? "#2D7A4A" : "#7A2D2D"}`,
            display:"flex",alignItems:"center",justifyContent:"space-between",
            flexWrap:"wrap",gap:10,
          }}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <span style={{fontSize:"1.6rem"}}>🚚</span>
              <div>
                <div style={{color:"rgba(255,255,255,0.7)",fontSize:"0.75rem",marginBottom:2}}>
                  {deliveryType==="home" ? "توصيل للمنزل" : "مكتب التوصيل"} — WIN DELIVERY
                </div>
                <div style={{color:"white",fontWeight:700,fontSize:"0.95rem"}}>
                  التوصيل إلى ولاية {wilaya}
                </div>
              </div>
            </div>
            {deliveryCost != null ? (
              <div style={{
                background:"rgba(255,255,255,0.15)",borderRadius:30,
                padding:"6px 20px",border:"1px solid rgba(255,255,255,0.3)",
                textAlign:"center",
              }}>
                <div style={{color:"#FFD700",fontSize:"1.4rem",fontWeight:900,lineHeight:1}}>
                  {deliveryCost === 0 ? "مجاني 🎁" : `${deliveryCost.toLocaleString()} دج`}
                </div>
                <div style={{color:"rgba(255,255,255,0.6)",fontSize:"0.72rem",marginTop:2}}>
                  رسوم التوصيل
                </div>
              </div>
            ) : (
              <div style={{color:"#FFB3B3",fontSize:"0.88rem",fontStyle:"italic"}}>
                ⚠ غير متاح لهذه الولاية حالياً
              </div>
            )}
          </div>
        )}

        {/* Price breakdown */}
        <div style={{background:"var(--cream2)",borderRadius:10,padding:"14px 16px",marginBottom:14}}>
          {/* Products subtotal */}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 0",borderBottom:"1px solid var(--border)"}}>
            <span style={{color:"var(--text-muted)",fontSize:"0.88rem"}}>
              سعر المنتجات ({qty} × {PRICE.toLocaleString()} دج)
            </span>
            <span style={{fontWeight:600}}>{productTotal.toLocaleString()} دج</span>
          </div>
          {/* Delivery row */}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 0",borderBottom:"1px solid var(--border)"}}>
            <span style={{color:"var(--text-muted)",fontSize:"0.88rem",display:"flex",alignItems:"center",gap:6}}>
              {wilaya ? `التوصيل إلى ${wilaya}` : "التوصيل"}
              {promoActive && promoType==="freeDelivery" && (
                <span style={{background:"#2D7A4A",color:"white",borderRadius:10,padding:"1px 8px",fontSize:"0.7rem",fontWeight:700}}>
                  مجاني 🎁
                </span>
              )}
            </span>
            <span style={{
              fontWeight:700,
              color: (deliveryCost === 0 && wilaya) ? "#2D7A4A"
                   : rawDeliveryCost == null ? "var(--text-muted)"
                   : "var(--text)",
              textDecoration: promoActive && promoType==="freeDelivery" && rawDeliveryCost > 0 ? "line-through" : "none",
              display:"flex",alignItems:"center",gap:6,flexDirection:"column",alignItems:"flex-end"
            }}>
              {wilaya
                ? rawDeliveryCost != null
                  ? rawDeliveryCost === 0
                    ? "مجاني 🎁"
                    : <>
                        {promoActive && promoType==="freeDelivery" && (
                          <span style={{textDecoration:"line-through",color:"var(--text-muted)",fontSize:"0.82rem"}}>
                            {rawDeliveryCost.toLocaleString()} دج
                          </span>
                        )}
                        <span style={{color: promoActive && promoType==="freeDelivery" ? "#2D7A4A" : "inherit"}}>
                          {promoActive && promoType==="freeDelivery" ? "مجاني 🎁" : `${rawDeliveryCost.toLocaleString()} دج`}
                        </span>
                      </>
                  : "غير متاح"
                : "اختر الولاية أولاً"}
            </span>
          </div>
          {/* Discount row — shown when promo gives 500 DZD off */}
          {promoActive && promoType === "discount" && (
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 0",borderBottom:"1px solid var(--border)"}}>
              <span style={{color:"#2D7A4A",fontSize:"0.88rem",fontWeight:600}}>
                🎁 خصم العرض الخاص (قطعتين)
              </span>
              <span style={{fontWeight:700,color:"#2D7A4A"}}>− {PROMO_DISCOUNT.toLocaleString()} دج</span>
            </div>
          )}
          {/* Grand total */}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0 2px"}}>
            <span style={{fontWeight:800,fontSize:"1rem"}}>المجموع الكلي</span>
            <div style={{textAlign:"left"}}>
              {promoActive && (
                <div style={{color:"var(--text-muted)",fontSize:"0.8rem",textDecoration:"line-through",textAlign:"right"}}>
                  {(productTotal + (rawDeliveryCost ?? 0)).toLocaleString()} دج
                </div>
              )}
              <span style={{color:"var(--gold)",fontSize:"1.4rem",fontWeight:900,letterSpacing:"0.5px"}}>
                {rawDeliveryCost != null
                  ? `${grandTotal.toLocaleString()} دج`
                  : wilaya
                    ? "—"
                    : `${productTotal.toLocaleString()} دج`}
              </span>
            </div>
          </div>
        </div>

        {error && (
          <div style={{
            background:"#FEE",border:"1px solid #FCC",color:"#B53030",
            borderRadius:8,padding:"10px 14px",fontSize:"0.88rem",marginBottom:10
          }}>
            ⚠ {error}
          </div>
        )}

        <button className="btn-order" onClick={handleSubmit} disabled={loading}>
          {loading ? "جاري الإرسال..." : "أطلب الآن 🛒"}
        </button>
      </div>
    </div>
  );
}