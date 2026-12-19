import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Coffee, Search, ShoppingBag, Plus, Minus, X, ArrowLeft, Clock3, MapPin, CheckCircle2 } from "lucide-react";
import "./style.css";

const products = [
  {id:1,name:"Iced Latte",kh:"ឡាតេទឹកកក",category:"កាហ្វេ",price:2.50,desc:"Espresso ជាមួយទឹកដោះគោស្រស់",tag:"ពេញនិយម",emoji:"🧋"},
  {id:2,name:"Iced Americano",kh:"អាមេរិកាណូទឹកកក",category:"កាហ្វេ",price:2.00,desc:"Espresso រសជាតិដិត ស្រស់ស្រាយ",tag:"",emoji:"🧊"},
  {id:3,name:"Cappuccino",kh:"កាពូឈីណូ",category:"កាហ្វេ",price:2.75,desc:"កាហ្វេជាមួយពពុះទឹកដោះគោ",tag:"",emoji:"☕"},
  {id:4,name:"Caramel Macchiato",kh:"ការ៉ាមែលម៉ាក់ឃីអាតូ",category:"កាហ្វេ",price:3.00,desc:"ក្លិនការ៉ាមែលផ្អែមឈ្ងុយ",tag:"ថ្មី",emoji:"🥤"},
  {id:5,name:"Matcha Latte",kh:"ម៉ាឆាឡាតេ",category:"តែ និង Matcha",price:3.00,desc:"Matcha ជប៉ុន ជាមួយទឹកដោះគោ",tag:"",emoji:"🍵"},
  {id:6,name:"Peach Tea",kh:"តែផ្លែប៉េស",category:"តែ និង Matcha",price:2.25,desc:"តែផ្លែឈើក្លិនក្រអូប",tag:"",emoji:"🍑"},
  {id:7,name:"Chocolate",kh:"សូកូឡា",category:"ភេសជ្ជៈផ្សេងៗ",price:2.50,desc:"សូកូឡាឈ្ងុយឆ្ងាញ់",tag:"",emoji:"🍫"},
  {id:8,name:"Fresh Orange",kh:"ទឹកក្រូចស្រស់",category:"ភេសជ្ជៈផ្សេងៗ",price:2.50,desc:"ទឹកក្រូចស្រស់ មិនបន្ថែមពណ៌",tag:"",emoji:"🍊"}
];
const money = n => "$" + n.toFixed(2);

function App(){
  const [category,setCategory] = useState("ទាំងអស់");
  const [search,setSearch] = useState("");
  const [cart,setCart] = useState([]);
  const [selected,setSelected] = useState(null);
  const [size,setSize] = useState("M");
  const [sugar,setSugar] = useState("ធម្មតា");
  const [ice,setIce] = useState("ធម្មតា");
  const [qty,setQty] = useState(1);
  const [checkout,setCheckout] = useState(false);
  const [customer,setCustomer] = useState({name:"",phone:"",type:"មកយកនៅហាង",note:""});
  const [sent,setSent] = useState(false);
  const [sending,setSending] = useState(false);
  const [submitError,setSubmitError] = useState("");
  const [tab,setTab] = useState("menu");
  const cats = ["ទាំងអស់","កាហ្វេ","តែ និង Matcha","ភេសជ្ជៈផ្សេងៗ"];
  const total = cart.reduce((s,x)=>s+x.price*x.qty,0);
  const count = cart.reduce((s,x)=>s+x.qty,0);
  const filtered = useMemo(()=>products.filter(p=>(category==="ទាំងអស់"||p.category===category) && (p.name.toLowerCase().includes(search.toLowerCase())||p.kh.includes(search))),[category,search]);

  useEffect(()=>{
    const tg = window.Telegram?.WebApp;
    if(tg){ tg.ready(); tg.expand(); tg.setHeaderColor?.("#f4eadb"); tg.setBackgroundColor?.("#f8f3eb"); }
  },[]);

  const openProduct = p => {setSelected(p);setSize("M");setSugar("ធម្មតា");setIce("ធម្មតា");setQty(1);};
  const addItem = () => {
    const extra = size==="L" ? 0.50 : size==="S" ? -0.25 : 0;
    const item = {...selected,size,sugar,ice,qty,price:Math.max(0,selected.price+extra),key:`${selected.id}-${size}-${sugar}-${ice}`};
    setCart(prev=>{const found=prev.find(x=>x.key===item.key);return found?prev.map(x=>x.key===item.key?{...x,qty:x.qty+qty}:x):[...prev,item]});
    setSelected(null);
  };
  const changeQty = (key,delta)=>setCart(prev=>prev.map(x=>x.key===key?{...x,qty:x.qty+delta}:x).filter(x=>x.qty>0));
  const submitOrder = async () => {
    if (sending || !cart.length) return;
    setSending(true);
    setSubmitError("");
    const tg = window.Telegram?.WebApp;
    try {
      if (!tg?.initData) {
        throw new Error("សូមបើកកម្មវិធីតាម Telegram Bot ដើម្បីបញ្ជាទិញ។");
      }
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initData: tg.initData,
          customer,
          items: cart.map(({id,size,sugar,ice,qty}) => ({id,size,sugar,ice,qty}))
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "មិនអាចផ្ញើការកម្ម៉ង់បានទេ។ សូមព្យាយាមម្ដងទៀត។");
      }
      setSent(true);
    } catch (error) {
      setSubmitError(error.message || "មានបញ្ហាក្នុងការផ្ញើ Order។");
    } finally {
      setSending(false);
    }
  };

  return <div className="app">
    <header className="top">
      <div className="brandmark"><Coffee size={23}/></div>
      <div className="brand"><b>KALITA COFFEE</b><span>YOUR DAILY COFFEE EXPERIENCE</span></div>
      <button className="cart-icon" onClick={()=>setTab("cart")} aria-label="Cart"><ShoppingBag size={21}/>{count>0&&<i>{count}</i>}</button>
    </header>
    <main>
      {sent ? <section className="success"><div className="success-icon"><CheckCircle2 size={42}/></div><h2>បានទទួលការកម្ម៉ង់!</h2><p>សូមអរគុណដែលបានជ្រើសរើស KALITA COFFEE។</p><button className="primary" onClick={()=>{setCart([]);setSent(false);setCheckout(false);setTab("menu");}}>ត្រឡប់ទៅមីនុយ</button></section>
      : checkout ? <section className="page">
        <button className="back" onClick={()=>setCheckout(false)}><ArrowLeft size={17}/> ត្រឡប់ក្រោយ</button>
        <h2>បញ្ជាក់ការកម្ម៉ង់</h2><p className="muted">សូមបំពេញព័ត៌មានសម្រាប់ការកម្ម៉ង់របស់អ្នក</p>
        <label>ឈ្មោះអតិថិជន<input value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})} placeholder="បញ្ចូលឈ្មោះ"/></label>
        <label>លេខទូរស័ព្ទ<input value={customer.phone} onChange={e=>setCustomer({...customer,phone:e.target.value})} placeholder="0XX XXX XXX" inputMode="tel"/></label>
        <label>របៀបទទួលភេសជ្ជៈ<select value={customer.type} onChange={e=>setCustomer({...customer,type:e.target.value})}><option>មកយកនៅហាង</option><option>ដឹកជញ្ជូន</option></select></label>
        <label>កំណត់សម្គាល់<textarea value={customer.note} onChange={e=>setCustomer({...customer,note:e.target.value})} placeholder="ឧ. មិនដាក់ស្ករ..." rows="3"/></label>
        <div className="total-line"><span>សរុប</span><b>{money(total)}</b></div>
        <button className="primary full" disabled={!customer.name.trim()||!customer.phone.trim()||!cart.length||sending} onClick={submitOrder}>{sending?"កំពុងផ្ញើ...":"បញ្ជាក់ការកម្ម៉ង់"}</button>
        {submitError&&<p className="tiny" role="alert" style={{color:"#b42318"}}>{submitError}</p>}
        <p className="tiny">* Order នឹងត្រូវផ្ញើទៅ Telegram ម្ចាស់ហាងតាមប្រព័ន្ធ Backend។</p>
      </section>
      : tab==="cart" ? <section className="page">
        <button className="back" onClick={()=>setTab("menu")}><ArrowLeft size={17}/> បន្តជ្រើសរើស</button><h2>កន្ត្រកកម្ម៉ង់</h2>
        {!cart.length?<div className="empty">🛍️<p>មិនទាន់មានមុខម្ហូបក្នុងកន្ត្រកទេ</p><button className="primary" onClick={()=>setTab("menu")}>មើលមីនុយ</button></div>:<>
          {cart.map(x=><div className="cart-row" key={x.key}><div className="drink-emoji small">{x.emoji}</div><div className="cart-info"><b>{x.name}</b><small>{x.size} · ស្ករ{x.sugar} · ទឹកកក{x.ice}</small><strong>{money(x.price*x.qty)}</strong></div><div className="stepper"><button onClick={()=>changeQty(x.key,-1)}><Minus size={14}/></button><b>{x.qty}</b><button onClick={()=>changeQty(x.key,1)}><Plus size={14}/></button></div></div>)}
          <div className="total-line"><span>សរុបរង</span><b>{money(total)}</b></div><button className="primary full" onClick={()=>setCheckout(true)}>បន្តទៅការបញ្ជាក់</button>
        </>}
      </section>
      : <>
        <section className="hero"><div><span className="eyebrow">FRESHLY BREWED · MADE WITH LOVE</span><h1>កាហ្វេល្អ<br/>ចាប់ផ្តើមថ្ងៃល្អ ☕</h1><p>ស្វែងរករសជាតិដែលអ្នកចូលចិត្តនៅ KALITA COFFEE</p></div><div className="hero-cup">☕</div></section>
        <div className="search"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ស្វែងរកភេសជ្ជៈ..."/></div>
        <div className="categories">{cats.map(c=><button key={c} className={category===c?"active":""} onClick={()=>setCategory(c)}>{c}</button>)}</div>
        <div className="section-heading"><div><h2>មីនុយរបស់យើង</h2><p>ជ្រើសរើសភេសជ្ជៈដែលអ្នកចូលចិត្ត</p></div><span>{filtered.length} មុខ</span></div>
        <div className="products">{filtered.map(p=><article className="product" key={p.id}><button className="product-photo" onClick={()=>openProduct(p)}><span>{p.emoji}</span>{p.tag&&<i>{p.tag}</i>}</button><div className="product-details"><b>{p.name}</b><span>{p.kh}</span><small>{p.desc}</small><div className="product-bottom"><strong>{money(p.price)}</strong><button onClick={()=>openProduct(p)}><Plus size={17}/></button></div></div></article>)}</div>
        <div className="info-strip"><Clock3 size={17}/><span>បើករាល់ថ្ងៃ · សូមរង់ចាំការបញ្ជាក់ពីហាង</span></div>
      </>}
    </main>
    {selected&&<div className="overlay" onClick={()=>setSelected(null)}><div className="sheet" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}><X/></button><div className="sheet-emoji">{selected.emoji}</div><h2>{selected.name}</h2><p className="muted">{selected.kh} · {selected.desc}</p>
      <label>ទំហំ</label><div className="options">{["S","M","L"].map(s=><button className={size===s?"chosen":""} onClick={()=>setSize(s)} key={s}>{s}{s==="L"?" (+$0.50)":s==="S"?" (-$0.25)":""}</button>)}</div>
      <label>កម្រិតស្ករ</label><div className="options">{["0%","25%","50%","ធម្មតា"].map(s=><button className={sugar===s?"chosen":""} onClick={()=>setSugar(s)} key={s}>{s}</button>)}</div>
      <label>កម្រិតទឹកកក</label><div className="options">{["អត់ទឹកកក","តិច","ធម្មតា"].map(s=><button className={ice===s?"chosen":""} onClick={()=>setIce(s)} key={s}>{s}</button>)}</div>
      <div className="sheet-bottom"><div className="stepper"><button onClick={()=>setQty(Math.max(1,qty-1))}><Minus size={15}/></button><b>{qty}</b><button onClick={()=>setQty(qty+1)}><Plus size={15}/></button></div><button className="primary" onClick={addItem}>បន្ថែម · {money((selected.price+(size==="L"?.5:size==="S"?-.25:0))*qty)}</button></div>
    </div></div>}
    {!checkout&&!sent&&<nav className="bottom-nav"><button className={tab==="menu"?"selected":""} onClick={()=>setTab("menu")}><Coffee size={19}/>មីនុយ</button><button className={tab==="cart"?"selected":""} onClick={()=>setTab("cart")}><ShoppingBag size={19}/>កន្ត្រក {count>0&&<em>{count}</em>}</button></nav>}
  </div>
}
createRoot(document.getElementById("root")).render(<App/>);