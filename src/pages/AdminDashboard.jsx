import { useState, useEffect } from "react";
import { auth, db } from "../services/firebase";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import AdminTable from "../components/AdminTable";
import { ORDER_STATUSES } from "../utils/data";

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => { setUser(u); setAuthLoading(false); });
    return unsub;
  }, []);

  useEffect(() => {
    if (user) fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (e) { console.error(e); }
    setOrdersLoading(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setLoginError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
    }
    setLoginLoading(false);
  };

  const handleLogout = () => signOut(auth);

  const filtered = statusFilter === "all" ? orders : orders.filter(o => o.status === statusFilter);

  const stats = {
    total: orders.length,
    new: orders.filter(o => o.status === "new").length,
    revenue: orders.filter(o => o.status !== "cancelled").reduce((s, o) => s + (o.productTotal || 0), 0),
  };

  if (authLoading) return <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center"}}><div className="spinner" /></div>;

  if (!user) return (
    <div style={{minHeight:"100vh",background:"var(--dark)",display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
      <div style={{background:"white",borderRadius:20,padding:"48px 40px",maxWidth:400,width:"100%",boxShadow:"0 24px 80px rgba(0,0,0,0.4)"}}>
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{fontFamily:"Amiri,serif",fontSize:"1.6rem",color:"var(--dark)",marginBottom:4}}>✦ MODE OF VIP</div>
          <p style={{color:"var(--text-muted)",fontSize:"0.9rem"}}>لوحة تحكم المسؤول</p>
        </div>
        <form onSubmit={handleLogin}>
          <div className="input-group" style={{marginBottom:14}}>
            <label>البريد الإلكتروني</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@example.com" required dir="ltr" />
          </div>
          <div className="input-group" style={{marginBottom:20}}>
            <label>كلمة المرور</label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" required dir="ltr" />
          </div>
          {loginError && <div style={{color:"var(--error)",fontSize:"0.88rem",marginBottom:14,background:"#FEE",padding:"8px 12px",borderRadius:8}}>⚠ {loginError}</div>}
          <button type="submit" className="btn-order" disabled={loginLoading}>{loginLoading?"جاري الدخول...":"دخول"}</button>
        </form>
      </div>
    </div>
  );

  return (
    <div style={{minHeight:"100vh",background:"var(--cream)"}}>
      {/* Admin Header */}
      <header style={{background:"var(--dark)",padding:"14px 24px",display:"flex",alignItems:"center",justifyContent:"space-between",boxShadow:"0 2px 16px rgba(0,0,0,0.4)"}}>
        <span style={{color:"var(--gold)",fontFamily:"Amiri,serif",fontSize:"1.2rem"}}>✦ MODE OF VIP — لوحة التحكم</span>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <span style={{color:"var(--text-muted)",fontSize:"0.82rem"}}>{user.email}</span>
          <button onClick={handleLogout} style={{padding:"6px 16px",border:"1px solid var(--text-muted)",borderRadius:8,background:"transparent",color:"var(--text-muted)",fontSize:"0.82rem",cursor:"pointer"}}>خروج</button>
        </div>
      </header>

      <main style={{maxWidth:1300,margin:"0 auto",padding:"28px 16px"}}>
        {/* Stats */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:28}}>
          {[
            {label:"إجمالي الطلبات",value:stats.total,icon:"📋"},
            {label:"طلبات جديدة",value:stats.new,icon:"🆕",highlight:true},
            {label:"إجمالي المبيعات",value:`${stats.revenue.toLocaleString()} دج`,icon:"💰"},
          ].map(({label,value,icon,highlight})=>(
            <div key={label} className="card" style={{textAlign:"center",border:highlight&&stats.new>0?"2px solid var(--gold)":"1px solid var(--border)"}}>
              <div style={{fontSize:"2rem",marginBottom:6}}>{icon}</div>
              <div style={{fontSize:"1.6rem",fontWeight:900,color:highlight?"var(--gold)":"var(--dark)"}}>{value}</div>
              <div style={{fontSize:"0.82rem",color:"var(--text-muted)"}}>{label}</div>
            </div>
          ))}
        </div>

        {/* Filters + Refresh */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16,flexWrap:"wrap",gap:10}}>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            <button onClick={()=>setStatusFilter("all")} style={filterBtn(statusFilter==="all")}>الكل ({orders.length})</button>
            {ORDER_STATUSES.map(s=>(
              <button key={s.value} onClick={()=>setStatusFilter(s.value)} style={{...filterBtn(statusFilter===s.value),borderColor:s.color,color:statusFilter===s.value?"white":s.color,background:statusFilter===s.value?s.color:"transparent"}}>
                {s.label} ({orders.filter(o=>o.status===s.value).length})
              </button>
            ))}
          </div>
          <button onClick={fetchOrders} style={{padding:"8px 20px",border:"1px solid var(--border)",borderRadius:8,background:"white",color:"var(--text)",fontSize:"0.88rem",cursor:"pointer"}}>
            🔄 تحديث
          </button>
        </div>

        {/* Orders Table */}
        <div className="card" style={{padding:0,overflow:"hidden"}}>
          {ordersLoading ? <div className="spinner" /> : <AdminTable orders={filtered} onRefresh={fetchOrders} />}
        </div>
      </main>
    </div>
  );
}

const filterBtn = (active) => ({
  padding:"6px 14px",borderRadius:20,border:"1px solid var(--border)",
  background:active?"var(--dark)":"transparent",color:active?"var(--gold)":"var(--text-muted)",
  fontSize:"0.82rem",cursor:"pointer",transition:"all 0.2s",fontFamily:"Cairo,sans-serif"
});
