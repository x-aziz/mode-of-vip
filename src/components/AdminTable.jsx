import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import { ORDER_STATUSES } from "../utils/data";

const td = { padding: "10px 10px", verticalAlign: "middle" };

export default function AdminTable({ orders, onRefresh }) {
  const updateStatus = async (id, status) => {
    await updateDoc(doc(db, "orders", id), { status });
    onRefresh();
  };
  const deleteOrder = async (id) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا الطلب؟")) return;
    await deleteDoc(doc(db, "orders", id));
    onRefresh();
  };
  const statusColor = (s) => ORDER_STATUSES.find(x=>x.value===s)?.color || "#999";
  const statusLabel = (s) => ORDER_STATUSES.find(x=>x.value===s)?.label || s;
  const fmt = (ts) => {
    if (!ts) return "—";
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString("ar-DZ",{day:"2-digit",month:"2-digit",year:"2-digit",hour:"2-digit",minute:"2-digit"});
  };

  if (!orders.length) return (
    <div style={{textAlign:"center",padding:"60px 24px",color:"var(--text-muted)"}}>
      <div style={{fontSize:"3rem",marginBottom:16}}>📋</div>
      <p>لا توجد طلبات حتى الآن</p>
    </div>
  );

  return (
    <div style={{overflowX:"auto"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:"0.88rem"}}>
        <thead>
          <tr style={{background:"var(--dark)",color:"var(--gold)"}}>
            {["#","التاريخ","الاسم","الهاتف","الولاية","اللون","المقاس","الكمية","المجموع","الحالة","إجراءات"].map(h=>(
              <th key={h} style={{padding:"12px 10px",textAlign:"right",fontWeight:600,whiteSpace:"nowrap"}}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((o,i)=>(
            <tr key={o.id} style={{background:i%2===0?"white":"var(--cream2)",borderBottom:"1px solid var(--border)"}}>
              <td style={td}>{i+1}</td>
              <td style={{...td,fontSize:"0.78rem",color:"var(--text-muted)",whiteSpace:"nowrap"}}>{fmt(o.createdAt)}</td>
              <td style={{...td,fontWeight:600}}>{o.name}</td>
              <td style={{...td,direction:"ltr",textAlign:"left"}}>{o.phone}</td>
              <td style={td}>{o.wilaya}</td>
              <td style={td}>{o.color}</td>
              <td style={{...td,textAlign:"center"}}>{o.size}</td>
              <td style={{...td,textAlign:"center"}}>{o.qty}</td>
              <td style={{...td,fontWeight:700,color:"var(--gold)",whiteSpace:"nowrap"}}>{o.productTotal?.toLocaleString()} دج</td>
              <td style={td}>
                <select value={o.status} onChange={e=>updateStatus(o.id,e.target.value)} style={{
                  padding:"4px 8px",borderRadius:6,border:`2px solid ${statusColor(o.status)}`,
                  color:statusColor(o.status),fontWeight:700,background:"white",
                  fontSize:"0.82rem",cursor:"pointer",fontFamily:"Cairo,sans-serif"
                }}>
                  {ORDER_STATUSES.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </td>
              <td style={td}>
                <button onClick={()=>deleteOrder(o.id)} style={{
                  padding:"4px 10px",borderRadius:6,border:"1px solid var(--error)",
                  color:"var(--error)",background:"transparent",fontSize:"0.82rem",
                  cursor:"pointer",fontFamily:"Cairo,sans-serif"
                }}>حذف</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
