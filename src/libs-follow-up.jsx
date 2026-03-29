import { useState, useEffect, useCallback } from "react";

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const todayStr = () => new Date().toISOString().split("T")[0];
const fmtDate = d => d ? new Date(d+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}) : "";

async function loadS(k){try{const r=await window.storage.get(k);return r?JSON.parse(r.value):null}catch{return null}}
async function saveS(k,v){try{await window.storage.set(k,JSON.stringify(v))}catch(e){console.error(e)}}

const OFFICES=["WI","ST","BM"];
const SITES=["ZP","Lenox","CHS","Standup","Northwell"];
const GLP1="Rebelsus, Victoza, Byetta, Saxenda, Phentermine, Ozempic, Wegovy, Zepbound, Jardiance, Trulicity, Monjaro, Semaglutide, Tirzepatide";
const ACH={ac_plav:"Plavix/Effient (5-7d)",ac_xar:"Xarelto (3d)",ac_eliq:"Eliquis (3-5d)",ac_prad:"Pradaxa (4d)",ac_bril:"Brilinta/Warfarin (5d)"};
const STM={pending:"Pending",in_progress:"In progress",auth_submitted:"Auth submitted",auth_approved:"Approved",auth_denied:"Denied",scheduled:"Scheduled",completed:"Completed",cancelled:"Cancelled"};

function CK({ck,set,txt,bld,children}){
  return(<div style={{display:"flex",alignItems:"center",gap:5,padding:"2px 0",fontSize:13,flexWrap:"wrap"}}>
    <input type="checkbox" checked={ck} onChange={e=>set(e.target.checked)} style={{width:15,height:15,accentColor:"#3b82f6",cursor:"pointer",margin:0}}/>
    {txt&&<span style={{fontWeight:bld?600:400}}>{txt}</span>}{children}
  </div>);
}
function TF({v,set,ph,w}){return <input value={v||""} onChange={e=>set(e.target.value)} placeholder={ph} style={{border:"1px solid #ccc",borderRadius:3,padding:"1px 5px",fontSize:12,width:w||80,background:"var(--color-background-primary,#fff)",color:"var(--color-text-primary,#000)"}}/>}
function SD({v,set}){return <span style={{display:"inline-flex",gap:2}}>{["R","L","BL"].map(x=><span key={x} onClick={()=>set(v===x?"":x)} style={{fontSize:10,padding:"1px 5px",borderRadius:10,cursor:"pointer",border:"1px solid #ccc",...(v===x?{background:"#dbeafe",color:"#1d4ed8",borderColor:"#93c5fd"}:{})}}>{x}</span>)}</span>}
function PL({v,set,opts}){return <span style={{display:"inline-flex",gap:3,flexWrap:"wrap"}}>{opts.map(o=><span key={o} onClick={()=>set(v===o?"":o)} style={{fontSize:11,padding:"2px 8px",borderRadius:10,cursor:"pointer",border:"1px solid #ccc",...(v===o?{background:"#dbeafe",color:"#1d4ed8",borderColor:"#93c5fd"}:{})}}>{o}</span>)}</span>}
function Sec({color,children}){return <div style={{border:"1px solid #ddd",borderLeft:"3px solid "+(color||"#ddd"),borderRadius:6,padding:"8px 10px",marginBottom:8}}>{children}</div>}
function SecLabel({children}){return <div style={{fontSize:11,fontWeight:700,textTransform:"uppercase",color:"#888",letterSpacing:"0.04em",marginBottom:4}}>{children}</div>}
function Grid2({children}){return <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>{children}</div>}
function SubHead({children}){return <div style={{fontSize:11,fontWeight:600,color:"#555",marginTop:6,marginBottom:2}}>{children}</div>}

function blank(){return{id:uid(),date:todayStr(),ofc:"WI",pt:"",dob:"",ins:"",spanish:false,
mc:false,mc_d:"",mc_w:false,mt:false,mt_d:"",mt_w:false,ml:false,ml_d:"",ml_w:false,mo:false,mo_d:"",msed:false,
cc:false,cc_d:"",cc_w:false,ct2:false,ct2_d:"",ct2_w:false,cl:false,cl_d:"",cl_w:false,co2:false,co2_d:"",
radO1:false,radO1_d:"",radO2:false,radO2_d:"",
xr:false,xr_d:"",xrf:false,uds:false,eue:false,eue_d:"",eue_s:"",ele:false,ele_d:"",ele_s:"",
dop:false,dop_s:"",to:false,to_d:"",to2:false,to2_d:"",site:"",
rN:false,rN_d:"",rO:false,rO_d:"",rR:false,rR_d:"",rPsy:false,rPCP:false,rPCP_d:"",rNS:false,rNS_d:"",rBN:false,
rPT:false,rPT_d:"",rCH:false,rCH_d:"",rAC:false,rAC_d:"",rBR:false,rBR_d:"Bay Ortho",rX1:false,rX1_d:"",rX2:false,rX2_d:"",
fpS:false,fpCl:false,fpCC:false,fpCC_d:"",fpCM:false,fpCM_d:"",fpCO:false,fpCO_d:"",
fpT:"next",fpChg:false,fpSAC:false,...Object.fromEntries(Object.keys(ACH).map(k=>[k,false])),ac_other:false,ac_other_d:"",fpNS:false,
fpPST:false,fpGLP:false,fpNF:false,fpPRP:false,fpPRP_d:"",fpG:"gsh",
procBooked:false, procOrders:[],
px_nkda:true,px_dye:false,px_chlora:false,px_abx_allergy:false,px_abx_allergy_d:"",px_misc_allergy:"",
px_noSed:false,px_possNoSed:false,px_goodSed:false,px_benadryl25:false,px_benadryl50:false,px_zofran:false,
px_abx_order:false,px_abx_order_d:"",px_gadivist:false,px_glu:false,px_synvisc:false,px_botox:false,
px_dm:false,px_cad:false,px_bmi:false,px_renal:false,px_liver:false,
px_cooled:false,px_mdt:false,px_rfa:false,px_relievant:false,px_us:false,px_kyphon:false,
px_ballards:false,px_abbot:false,px_racz:false,px_boston:false,px_ssms:false,px_equip_other:false,px_equip_other_d:"",
px_special:"",
img_spinal:false,img_nonspinal:false,img_us:false,img_allsame:false,
aN:false,aF:false,aM:false,aM_d:"",aI:false,aI_d:"",aS:false,aS_d:"",aPNB:false,aPNB_d:"",
aCT:false,aCT_s:"",aTPI:false,aBTX:false,aO:false,aO_d:"",aWC:false,aUS:false,
fA:false,fRx:false,fRx_d:"",fW:false,fW_v:"",fMo:false,fMo_v:"",fO:false,fO_d:"",fPRN:false,
fNP:false,fMD:false,fOff:false,fTel:false,fIP:false,fSite:"",
fWk:false,fOOW:false,fRTW:"",fWkOth:"",fOp:false,fPap:false,fPap_d:"",
st:"draft",at:null,items:[],done:false}}

const PROC_CAT=[
  {cat:"Interlaminar ESI",items:[
    {nm:"Cervical ESI",dx:"M54.12",cpt:"62321",levelOpts:["C6-C7","C7-T1"],side:true,sideML:true},
    {nm:"Thoracic ESI",dx:"M54.14",cpt:"62321",levels:"T___/___",side:true,sideML:true},
    {nm:"Lumbar ESI",dx:"M54.16/M54.17",cpt:"62323",levels:"L___/___",side:true,sideML:true},
  ]},
  {cat:"Caudal / Variants",items:[
    {nm:"Caudal ESI",dx:"M54.17",cpt:"62323",side:true,sideML:true,caudalGroup:true},
    {nm:"w/ Ganglion Impar Block",dx:"M53.3",cpt:"64999",caudalGroup:true},
    {nm:"w/ Racz Catheter",dx:"",cpt:"",levels:"L___",side:true,sideML:true,caudalGroup:true},
  ]},
  {cat:"TFESI / SNRB",items:[
    {nm:"Lumbar TFESI",dx:"M54.16/M54.17",cpt:"64483+64484",levels:"L___  AND L___",side:true},
    {nm:"Cervical/Thoracic TFESI",dx:"M54.12/M54.14",cpt:"64479",side:true},
    {nm:"Lumbar Facet Cyst Aspiration",dx:"M71.38",cpt:"64999",levels:"L___",side:true},
  ]},
  {cat:"Medial Branch Blocks",items:[
    {nm:"Cervical MBB",dx:"M47.812",cpt:"64490,64491,64492",levels:"C___",side:true},
    {nm:"Thoracic MBB",dx:"M47.814",cpt:"64490,64491,64492",levels:"T___",side:true},
    {nm:"Lumbar MBB",dx:"M47.817",cpt:"64493,64494,64495",levels:"L___",side:true,quickLevel:"L3,4,5"},
  ]},
  {cat:"Radiofrequency Ablation",items:[
    {nm:"Cervical RFA",dx:"M47.812",cpt:"64633+64634",levels:"C___",side:true,rfa:true},
    {nm:"Thoracic RFA",dx:"M47.814",cpt:"64633+64634",levels:"T___",side:true,rfa:true},
    {nm:"Lumbar RFA",dx:"M47.817",cpt:"64635+64636",levels:"L___",side:true,rfa:true},
    {nm:"SI Joint Cooled RFA",dx:"M46.1",cpt:"22899",side:true,rfa:true},
    {nm:"Genicular Nerve RFA",dx:"M17.10/M17.11/M17.12",cpt:"22899",side:true,rfa:true},
  ]},
  {cat:"Nerve Blocks",items:[
    {nm:"Genicular Nerve Block",dx:"M17.10",cpt:"64454",side:true},
    {nm:"Occipital Nerve Block",dx:"M54.81",cpt:"64450",side:true},
    {nm:"Suprascapular Nerve",dx:"M79.2",cpt:"64418",side:true},
    {nm:"Lat Fem Cutaneous Nerve Block",dx:"M79.2",cpt:"64450",side:true},
    {nm:"IIL/IHN Block",dx:"G57.82",cpt:"64425",side:true},
    {nm:"Intercostal Nerve Block",dx:"G58.0",cpt:"64420",levels:"___",side:true},
    {nm:"Peripheral Nerve Block",dx:"M79.1",cpt:"64450",side:true},
    {nm:"Stellate Ganglion Block",dx:"G89.4",cpt:"64510",side:true},
    {nm:"Lumbar Sympathetic Block",dx:"G89.4",cpt:"64520",side:true},
  ]},
  {cat:"Joint Injections",items:[
    {nm:"Shoulder Injection",dx:"M19.010",cpt:"20610",side:true},
    {nm:"Subacromial Injection",dx:"M75.50",cpt:"20610",side:true},
    {nm:"Hip Injection",dx:"M16.10",cpt:"20610",side:true},
    {nm:"GT Bursa Injection",dx:"M70.60",cpt:"20610",side:true},
    {nm:"Knee Injection",dx:"M17.10",cpt:"20610",side:true},
    {nm:"SYNVISC Knee",dx:"M17.10",cpt:"20610",side:true},
    {nm:"SI Joint Injection",dx:"M46.1",cpt:"27096",side:true},
    {nm:"Ischial Tuberosity",dx:"M70.70",cpt:"20610",side:true},
    {nm:"Elbow Injection",dx:"M70.20",cpt:"20605",side:true},
    {nm:"Carpal Tunnel Injection",dx:"G56.0",cpt:"20526",side:true},
  ]},
  {cat:"Trigger Points / Misc",items:[
    {nm:"TPI",dx:"M79.18",cpt:"20553",side:true,regions:["ParaCervical","ParaThoracic","Paralumbar"]},
    {nm:"Piriformis TPI + Sciatic Block",dx:"M79.18+M79.2",cpt:"20553/64445",side:true},
    {nm:"Botox for Migraines",dx:"G44.220",cpt:"64615"},
  ]},
  {cat:"Neuromodulation",items:[
    {nm:"SCS Trial",dx:"G89.4",cpt:"63650 x2, 95972"},
    {nm:"SCS Implant",dx:"G89.4",cpt:""},
    {nm:"INTRACEPT",dx:"M54.51",cpt:"64628",multiLevel:["L3","L4","L5","S1"],levels:"Other (e.g. L2)"},
  ]},
  {cat:"Spine / Other",items:[
    {nm:"Kyphoplasty Lumbar",dx:"M80.08XA",cpt:"22514,22515",levels:"L___"},
    {nm:"Kyphoplasty Thoracic",dx:"M80.08XA",cpt:"22513,22515",levels:"T___"},
    {nm:"Percutaneous Discectomy",dx:"",cpt:"62287,22536,62290",levels:"L___"},
    {nm:"MILD Procedure",dx:"M48.062",cpt:"0267T",levels:"L___"},
    {nm:"ViaDisc",dx:"M51.36",cpt:"0275T",levels:"L___"},
  ]},
  {cat:"Other",items:[
    {nm:"Other Procedure",dx:"",cpt:"",otherProc:true},
  ]},
];

function mkR(f){
  const R=[];
  const img=(on,t)=>{if(on)R.push({id:uid(),dp:"rad",it:t,st:"pending"})};
  img(f.mc,"MRI Cervical"+(f.mc_d?" "+f.mc_d:"")+(f.mc_w?" W/WO":""));
  img(f.mt,"MRI Thoracic"+(f.mt_d?" "+f.mt_d:"")+(f.mt_w?" W/WO":""));
  img(f.ml,"MRI Lumbar"+(f.ml_d?" "+f.ml_d:"")+(f.ml_w?" W/WO":""));
  img(f.mo,"MRI: "+(f.mo_d||"other"));
  img(f.cc,"CT Cervical"+(f.cc_d?" "+f.cc_d:"")+(f.cc_w?" W/WO":""));
  img(f.ct2,"CT Thoracic"+(f.ct2_d?" "+f.ct2_d:"")+(f.ct2_w?" W/WO":""));
  img(f.cl,"CT Lumbar"+(f.cl_d?" "+f.cl_d:"")+(f.cl_w?" W/WO":""));
  img(f.co2,"CT: "+(f.co2_d||"other"));
  img(f.radO1,f.radO1_d||"Other imaging");
  img(f.radO2,f.radO2_d||"Other imaging");
  R.filter(r=>r.dp==="rad").forEach(r=>{r.site=f.site;r.sed=f.msed});
  const prn=(on,t)=>{if(on)R.push({id:uid(),dp:"co",it:"Print order: "+t,st:"pending",printable:true})};
  prn(f.uds,"UDS (In-House)");
  prn(f.eue,"EMG/NCS UE "+(f.eue_d||"")+" "+(f.eue_s||""));
  prn(f.ele,"EMG/NCS LE "+(f.ele_d||"")+" "+(f.ele_s||""));
  prn(f.dop,"STAT Venous Doppler LE r/o clot "+(f.dop_s||""));
  prn(f.to,f.to_d||"Other test");
  prn(f.to2,f.to2_d||"Other test");
  prn(f.xr,"X-Ray"+(f.xrf?" Flex/Ex Lumbar":"")+(f.xr_d?" "+f.xr_d:""));
  const ref=(on,t)=>{if(on)R.push({id:uid(),dp:"co",it:"Referral: "+t,st:"pending",type:"referral"})};
  ref(f.rN,"Neurology"+(f.rN_d?" — "+f.rN_d:""));ref(f.rO,"Ortho"+(f.rO_d?" — "+f.rO_d:""));ref(f.rR,"Rheumatology"+(f.rR_d?" — "+f.rR_d:""));
  ref(f.rPsy,"Psych — SCS List of Providers");ref(f.rPCP,"PCP"+(f.rPCP_d?" — "+f.rPCP_d:""));ref(f.rNS,"Neurosurgery"+(f.rNS_d?" — "+f.rNS_d:""));
  ref(f.rBN,"Back to original neurosurgeon");ref(f.rPT,"PT 3x/wk x6-8 wks"+(f.rPT_d?" — "+f.rPT_d:""));
  ref(f.rCH,"Chiro"+(f.rCH_d?" — "+f.rCH_d:""));ref(f.rAC,"Acupuncture"+(f.rAC_d?" — "+f.rAC_d:""));
  ref(f.rBR,"Brace Rx"+(f.rBR_d?" — "+f.rBR_d:""));ref(f.rX1,f.rX1_d||"Other referral");ref(f.rX2,f.rX2_d||"Other referral");
  if(f.procBooked&&f.procOrders.length>0){
    const acs=Object.entries(ACH).filter(([k])=>f[k]).map(([,v])=>v);
    if(f.ac_other&&f.ac_other_d)acs.push(f.ac_other_d);
    f.procOrders.forEach(p=>{
      let desc=p.nm;
      if(p.levelOpts_v)desc+=" "+p.levelOpts_v;
      else if(p.levels_v)desc+=" "+p.levels_v;
      if(p.side_v)desc+=" "+p.side_v;
      if(p.rfa&&p.side_v==="BL"){
        if(p.rfa_bl==="right_first")desc+=" (R side first, L 1-2wk later)";
        else if(p.rfa_bl==="left_first")desc+=" (L side first, R 1-2wk later)";
        else if(p.rfa_bl==="same_day")desc+=" (BOTH SIDES SAME DAY - MD approved)";
      }
      desc+=" ("+p.dx+"/"+p.cpt+")";
      R.push({id:uid(),dp:"proc",it:desc,st:f.aN?"auth_submitted":"pending",acs,guidance:f.fpG,timing:f.fpT,clearance:f.fpCl});
    });
  }
  const hp2=f.aN||f.aF||f.aM||f.aI||f.aS||f.aPNB||f.aCT||f.aTPI||f.aBTX||f.aO;
  if(hp2&&!f.procBooked){
    const pp=[];
    if(f.aM)pp.push("Major Jt 20611 "+f.aM_d);if(f.aI)pp.push("Int Jt 20606 "+f.aI_d);
    if(f.aS)pp.push("Small Jt 20604 "+f.aS_d);if(f.aPNB)pp.push("PNB 64450 "+f.aPNB_d);
    if(f.aCT)pp.push("Carpal Tunnel "+f.aCT_s);if(f.aTPI)pp.push("TPI 20553");
    if(f.aBTX)pp.push("Botox 64615");if(f.aO)pp.push(f.aO_d||"Other");
    const acs=Object.entries(ACH).filter(([k])=>f[k]).map(([,v])=>v);
    if(f.ac_other&&f.ac_other_d)acs.push(f.ac_other_d);
    pp.forEach(p=>R.push({id:uid(),dp:"proc",it:p,st:f.aN?"auth_submitted":"pending",acs}));
  }
  const hasProc=f.procBooked||hp2;
  const isMedicare=f.ins&&(f.ins.toLowerCase().includes("medicare")||f.ins.toLowerCase().includes("aetna medicare")||f.ins.toLowerCase().includes("uhc medicare")||f.ins.toLowerCase().includes("humana")||f.ins.toLowerCase().includes("wellcare")||f.ins.toLowerCase().includes("united healthcare medicare")||f.ins.toLowerCase().includes("advantage"));
  const co=t=>R.push({id:uid(),dp:"co",it:t,st:"pending"});
  if(hasProc){
    if(f.fpT==="ptcall"){
      co("⚠ FYI: Patient is still thinking about the procedure and is NOT YET READY TO SCHEDULE. They will call when ready. Still have them complete financial paperwork now in case they do call to schedule.");
      co("Financial policy signed (even though not yet scheduling)");
      co("Give LIBS Procedure Guide");
    } else {
      co("Give LIBS Procedure Guide");
      co("Financial policy signed");
    }
    if(isMedicare)co("Discuss Medicare anesthesia fee / give handout (anesthesia not covered for facility pain procedures)");
  }
  if(f.fpSAC&&(Object.keys(ACH).some(k=>f[k])||f.ac_other)){
    const holds=Object.entries(ACH).filter(([k])=>f[k]).map(([,v])=>v);
    if(f.ac_other&&f.ac_other_d)holds.push(f.ac_other_d);
    co("Anticoag hold: "+holds.join("; "));
  }
  if(f.fpGLP)co("Instruct patient: stop GLP-1 medications before procedure");
  if(f.fpPST)co("Schedule PST (pre-surgical testing) at GSH");
  if(f.fOp)co("Sign Opioid Consent (3 pages)");
  if(f.fPap)co("Obtain paperwork: "+f.fPap_d);
  if(f.fWk){
    let wn="Work note: ";
    if(f.fOOW)wn+="OOW/UFN";
    else if(f.fWkOth)wn+=f.fWkOth;
    else if(f.fRTW)wn+="RTW "+f.fRTW;
    co(wn);
  }
  const fp=[];
  if(f.fA)fp.push("After test");if(f.fW)fp.push(f.fW_v+"wk");if(f.fMo)fp.push(f.fMo_v+"mo");if(f.fPRN)fp.push("PRN");if(f.fO)fp.push(f.fO_d);
  if(fp.length){
    let d="Schedule F/U: "+fp.join(", ");
    const m=[];if(f.fNP)m.push("NP");if(f.fMD)m.push("MD");if(f.fTel)m.push("tele");if(f.fIP)m.push("IP");if(f.fSite)m.push(f.fSite);
    if(m.length)d+=" ("+m.join(",")+")";
    if(hasProc) R.push({id:uid(),dp:"proc",it:d,st:"pending"});
    else co(d);
  }
  if(f.fRx)co("Rx 28d: "+f.fRx_d+" (NP)");
  return R;
}

export default function App(){
  const [loading,setLoading]=useState(true);
  const [forms,setForms]=useState([]);
  const [vw,setVw]=useState("new");
  const [df,setDf]=useState("all");
  const [toast,setToast]=useState(null);
  const [f,setF]=useState(blank());
  const [showProc,setShowProc]=useState(false);
  const [procStep,setProcStep]=useState(1);
  const [showTest,setShowTest]=useState(false);
  const [showRef,setShowRef]=useState(false);
  const [procSel,setProcSel]=useState([]);

  useEffect(()=>{(async()=>{const x=await loadS("libs9");if(x)setForms(x);setLoading(false)})()},[]);
  const flash=m=>{setToast(m);setTimeout(()=>setToast(null),2200)};
  const sav=useCallback(n=>{setForms(n);saveS("libs9",n)},[]);
  const u=(k,v)=>setF(p=>({...p,[k]:v}));

  const routes=mkR(f);
  const depts=[...new Set(routes.map(r=>r.dp))];

  const testKeys=["mc","mt","ml","mo","cc","ct2","cl","co2","radO1","radO2","uds","eue","ele","dop","xr","xrf","to","to2"];
  const testCount=testKeys.filter(k=>f[k]).length;
  const hasTests=testCount>0;
  const refKeys=["rN","rO","rR","rPsy","rPCP","rNS","rBN","rPT","rCH","rAC","rBR","rX1","rX2"];
  const refCount=refKeys.filter(k=>f[k]).length;
  const hasRefs=refCount>0;

  const submit=()=>{
    if(!f.pt){flash("Enter patient name");return}
    if(!routes.length){flash("Check at least one item");return}
    sav([{...f,st:"submitted",at:new Date().toISOString(),items:routes},...forms]);
    setF(blank());setProcSel([]);
    setVw("co");flash(routes.length+" items routed!");
  };

  const [showSameDayConfirm,setShowSameDayConfirm]=useState(false);

  const ALWAYS_COEXIST=["TPI","GT Bursa Injection"];
  const SHOULDER_TRIO=["Shoulder Injection","Subacromial Injection","Suprascapular Nerve"];

  const getGroup=(nm,item)=>{
    if(ALWAYS_COEXIST.includes(nm)) return "always";
    if(SHOULDER_TRIO.includes(nm)) return "shoulder";
    if(item&&item.caudalGroup) return "caudal";
    return "primary";
  };

  const toggleProc=(item)=>{
    const newGroup=getGroup(item.nm,item);
    setProcSel(prev=>{
      const exists=prev.find(p=>p.nm===item.nm);
      if(exists) return prev.filter(p=>p.nm!==item.nm);
      const newItem={...item,levels_v:"",levelOpts_v:"",side_v:"",x2_v:false,regions_v:[],rfa_bl:"right_first",multiLevel_v:[],otherProc_d:""};
      if(newGroup==="always"){
        // TPI / GT Bursa can always be added alongside anything
        return[...prev,newItem];
      } else if(f.img_allsame){
        // ALL SAME DAY mode allows everything
        return[...prev,newItem];
      } else {
        // Keep items that are "always" coexist, OR belong to the same group as the new item
        return[...prev.filter(p=>{
          const pg=getGroup(p.nm,p);
          return pg==="always"||pg===newGroup;
        }),newItem];
      }
    });
  };
  const updProc=(nm,key,val)=>{
    setProcSel(prev=>prev.map(p=>p.nm===nm?{...p,[key]:val}:p));
  };
  // Auto-select imaging codes in real-time as procedures are selected
  const SPINE_CATS=["Interlaminar ESI","Caudal / Variants","TFESI / SNRB","Medial Branch Blocks","Radiofrequency Ablation","Neuromodulation","Spine / Other"];
  const SPINE_EXTRAS=["Lumbar Sympathetic Block"];
  const NON_SPINE_JOINT=["Shoulder Injection","Subacromial Injection","Hip Injection","GT Bursa Injection","Knee Injection","SYNVISC Knee","SI Joint Injection","Ischial Tuberosity","Elbow Injection","Carpal Tunnel Injection"];
  const NERVE_BLOCK_CAT="Nerve Blocks";
  useEffect(()=>{
    if(!procSel.length){u("img_spinal",false);u("img_nonspinal",false);return}
    let needsSpinal=false,needsNonSpinal=false;
    procSel.forEach(p=>{
      const catObj=PROC_CAT.find(c=>c.items.some(i=>i.nm===p.nm));
      const catName=catObj?catObj.cat:"";
      if(SPINE_CATS.includes(catName)||SPINE_EXTRAS.includes(p.nm)){needsSpinal=true}
      else if(NON_SPINE_JOINT.includes(p.nm)){needsNonSpinal=true}
      else if(catName===NERVE_BLOCK_CAT&&p.nm!=="Lumbar Sympathetic Block"){needsNonSpinal=true}
    });
    u("img_spinal",needsSpinal);
    u("img_nonspinal",needsNonSpinal);
  },[procSel]);

  const confirmProc=()=>{
    u("procBooked",true);
    u("procOrders",procSel);
    setShowProc(false);
    flash(procSel.length+" procedures selected");
  };

  const allRouted=forms.filter(x=>x.st==="submitted").flatMap(x=>(x.items||[]).filter(r=>r.dp!=="co").map(r=>({...r,pt:x.pt,ins:x.ins,fid:x.id,ofc:x.ofc})));
  const pendingCO=forms.filter(x=>x.st==="submitted"&&!x.done).length;
  const pendingQ=allRouted.filter(r=>!["completed","cancelled"].includes(r.st)).length;
  const updItem=(fid,iid,st)=>{sav(forms.map(x=>x.id!==fid?x:{...x,items:x.items.map(r=>r.id!==iid?r:{...r,st})}));flash("Updated")};
  const togCO=(fid,iid)=>sav(forms.map(x=>x.id!==fid?x:{...x,items:x.items.map(r=>r.id!==iid?r:{...r,st:r.st==="completed"?"pending":"completed"})}));

  if(loading) return <div style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:200,fontFamily:"system-ui"}}><b>Loading...</b></div>;

  const submitBar=(
    <div style={{background:"#dbeafe",border:"2px solid #3b82f6",borderRadius:8,padding:"12px 16px",display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
      <span style={{fontSize:14,fontWeight:600,color:"#1d4ed8"}}>{routes.length} items{depts.length>0?" to: "+depts.map(d=>({rad:"Radiology",proc:"Proc/Auth",co:"Checkout"}[d]||d)).join(", "):""}</span>
      <button onClick={submit} style={{padding:"10px 28px",fontSize:15,fontWeight:700,background:"#2563eb",color:"#fff",border:"none",borderRadius:6,cursor:"pointer"}}>SUBMIT</button>
    </div>
  );

  return(<div style={{fontFamily:"var(--font-sans,system-ui)",color:"var(--color-text-primary,#111)"}}>
    <div style={{display:"flex",justifyContent:"space-between",padding:"8px 14px",borderBottom:"1px solid #ddd"}}><b>LIBS Follow-Up Plan</b><span style={{fontSize:11,color:"#888"}}>Long Island Brain and Spine</span></div>
    <div style={{display:"flex",borderBottom:"1px solid #ddd"}}>
      {[["new","New Follow-Up",0],["co","Checkout",pendingCO],["q","Dept Queues",pendingQ],["h","History",0]].map(([id,lb,ct])=>(
        <button key={id} onClick={()=>setVw(id)} style={{padding:"8px 14px",fontSize:13,fontWeight:vw===id?600:400,color:vw===id?"#2563eb":"#888",background:"none",border:"none",borderBottom:vw===id?"2px solid #2563eb":"2px solid transparent",cursor:"pointer"}}>{lb}{ct>0&&<span style={{background:"#fee2e2",color:"#dc2626",fontSize:10,padding:"0 5px",borderRadius:8,marginLeft:4}}>{ct}</span>}</button>
      ))}
    </div>
    <div style={{padding:"10px 14px"}}>

    {vw==="new"&&<div>
      <Sec color="#888">
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr",gap:6}}>
          <div><div style={{fontSize:11,color:"#888"}}>Patient</div><input value={f.pt} onChange={e=>u("pt",e.target.value)} placeholder="Last, First" style={{width:"100%",boxSizing:"border-box",border:"1px solid #ccc",borderRadius:3,padding:"4px 6px",fontSize:13,background:"var(--color-background-primary,#fff)",color:"var(--color-text-primary,#000)"}}/></div>
          <div><div style={{fontSize:11,color:"#888"}}>DOB</div><input type="date" value={f.dob} onChange={e=>u("dob",e.target.value)} style={{width:"100%",boxSizing:"border-box",border:"1px solid #ccc",borderRadius:3,padding:"4px 6px",fontSize:13,background:"var(--color-background-primary,#fff)",color:"var(--color-text-primary,#000)"}}/></div>
          <div><div style={{fontSize:11,color:"#888"}}>Insurance</div><input value={f.ins} onChange={e=>u("ins",e.target.value)} placeholder="WC, NF..." style={{width:"100%",boxSizing:"border-box",border:"1px solid #ccc",borderRadius:3,padding:"4px 6px",fontSize:13,background:"var(--color-background-primary,#fff)",color:"var(--color-text-primary,#000)"}}/></div>
          <div><div style={{fontSize:11,color:"#888"}}>Office</div><PL v={f.ofc} set={v=>u("ofc",v)} opts={OFFICES}/></div>
        </div>
      </Sec>
      {submitBar}
      <div style={{display:"flex",gap:8,marginBottom:10}}>
        <button onClick={()=>setShowTest(true)} style={{flex:1,padding:"14px",fontSize:15,fontWeight:700,background:hasTests?"#2563eb":"#3b82f6",color:"#fff",border:"none",borderRadius:8,cursor:"pointer"}}>
          {hasTests?("TESTING: "+testCount+" selected — click to edit"):"TESTING"}
        </button>
        <button onClick={()=>setShowRef(true)} style={{flex:1,padding:"14px",fontSize:15,fontWeight:700,background:hasRefs?"#16a34a":"#22c55e",color:"#fff",border:"none",borderRadius:8,cursor:"pointer"}}>
          {hasRefs?("REFERRALS: "+refCount+" selected — click to edit"):"REFERRALS"}
        </button>
      </div>
      <div style={{marginBottom:8}}>
        <button onClick={()=>{setProcSel(f.procOrders||[]);setProcStep(1);setShowProc(true)}} style={{width:"100%",padding:"14px",fontSize:15,fontWeight:700,background:f.procBooked?"#16a34a":"#ea580c",color:"#fff",border:"none",borderRadius:8,cursor:"pointer",letterSpacing:"0.02em"}}>
          {f.procBooked?("PROCEDURE BOOKED: "+f.procOrders.length+" selected — click to edit"):"BOOK FACILITY PROCEDURE"}
        </button>
        {f.procBooked&&<div style={{marginTop:4,fontSize:12,color:"#555"}}>
          {(f.procOrders||[]).map((p,i)=><div key={i} style={{padding:"2px 0"}}>
            <span style={{fontWeight:600}}>{p.nm}</span>
            {p.levelOpts_v&&<span> {p.levelOpts_v}</span>}
            {p.levels_v&&<span> {p.levels_v}</span>}
            {p.side_v&&<span> {p.side_v}</span>}
            {p.rfa&&p.side_v==="BL"&&<span style={{fontSize:11,color:"#b45309"}}> ({p.rfa_bl==="right_first"?"R first, L 1-2wk":p.rfa_bl==="left_first"?"L first, R 1-2wk":"BOTH SAME DAY"})</span>}
            <span style={{color:"#888"}}> ({p.dx}/{p.cpt})</span>
          </div>)}
        </div>}
      </div>
      <Grid2>
        <Sec color="#ef4444"><SecLabel>In-office authorizations / G-code <span style={{textTransform:"none",fontWeight:400,color:"#ea580c"}}>(routes to Procedure dept)</span></SecLabel>
          <CK ck={f.aN} set={v=>u("aN",v)} txt="Auth now for today" bld/>
          <CK ck={f.aF} set={v=>u("aF",v)} txt="Auth future procedure" bld/>
          <CK ck={f.aM} set={v=>u("aM",v)} txt="Major Jt (20611)"><TF v={f.aM_d} set={v=>u("aM_d",v)} w={60}/></CK>
          <CK ck={f.aI} set={v=>u("aI",v)} txt="Int Jt (20606)"><TF v={f.aI_d} set={v=>u("aI_d",v)} w={60}/></CK>
          <CK ck={f.aS} set={v=>u("aS",v)} txt="Small Jt (20604)"><TF v={f.aS_d} set={v=>u("aS_d",v)} w={60}/></CK>
          <CK ck={f.aPNB} set={v=>u("aPNB",v)} txt="PNB (64450)"><TF v={f.aPNB_d} set={v=>u("aPNB_d",v)} w={60}/></CK>
          <CK ck={f.aCT} set={v=>u("aCT",v)} txt="Carpal Tunnel (20526)"><SD v={f.aCT_s} set={v=>u("aCT_s",v)}/></CK>
          <CK ck={f.aTPI} set={v=>u("aTPI",v)} txt="TPI (20553)"/>
          <CK ck={f.aBTX} set={v=>u("aBTX",v)} txt="Botox (64615)"/>
          <CK ck={f.aO} set={v=>u("aO",v)} txt="Other"><TF v={f.aO_d} set={v=>u("aO_d",v)} w={100}/></CK>
          <CK ck={f.aWC} set={v=>u("aWC",v)} txt="99199 (WC)"/>
          <CK ck={f.aUS} set={v=>u("aUS",v)} txt="US 76942-26"/>
        </Sec>
        <Sec color="#3b82f6"><SecLabel>Follow-up <span style={{textTransform:"none",fontWeight:400,color:"#888"}}>(checkout schedules — unless procedure booked, then procedure dept handles)</span></SecLabel>
          <CK ck={f.fA} set={v=>u("fA",v)} txt="After test"/>
          <CK ck={f.fRx} set={v=>u("fRx",v)} txt="Rx 28 days"><TF v={f.fRx_d} set={v=>u("fRx_d",v)} w={60}/></CK>
          <CK ck={f.fW} set={v=>u("fW",v)}><TF v={f.fW_v} set={v=>u("fW_v",v)} w={30} ph="#"/><span style={{fontSize:13}}> weeks</span></CK>
          <CK ck={f.fMo} set={v=>u("fMo",v)}><TF v={f.fMo_v} set={v=>u("fMo_v",v)} w={30} ph="#"/><span style={{fontSize:13}}> months</span></CK>
          <CK ck={f.fPRN} set={v=>u("fPRN",v)} txt="PRN"/>
          <div style={{borderTop:"1px solid #ddd",marginTop:4,paddingTop:4,display:"flex",flexWrap:"wrap",gap:4}}>
            <CK ck={f.fNP} set={v=>u("fNP",v)} txt="NP"/><CK ck={f.fMD} set={v=>u("fMD",v)} txt="Must be MD"/>
            <CK ck={f.fOff} set={v=>u("fOff",v)} txt="Office proc"/><CK ck={f.fTel} set={v=>u("fTel",v)} txt="Telehealth OK"/>
            <CK ck={f.fIP} set={v=>u("fIP",v)} txt="In person"/>
          </div>
          <div style={{marginTop:4,display:"flex",gap:4,alignItems:"center"}}><span style={{fontSize:11,color:"#888"}}>Site:</span><PL v={f.fSite} set={v=>u("fSite",v)} opts={OFFICES}/></div>
          <div style={{borderTop:"1px solid #ddd",marginTop:4,paddingTop:4}}>
            <div style={{display:"flex",alignItems:"flex-start",gap:16}}>
              <CK ck={f.fWk} set={v=>u("fWk",v)} txt="Work note" bld/>
              {f.fWk&&<div>
                <CK ck={f.fOOW} set={v=>u("fOOW",v)} txt="OOW/UFN" bld/>
                <div style={{display:"flex",gap:4,alignItems:"center",marginTop:2}}>
                  <TF v={f.fWkOth} set={v=>u("fWkOth",v)} w={160} ph="Other (e.g. RTW date, light duty...)"/>
                </div>
              </div>}
            </div>
            <CK ck={f.fOp} set={v=>u("fOp",v)} txt="Opioid Consent (3 pages)" bld/>
            <CK ck={f.fPap} set={v=>u("fPap",v)} txt="Obtain paperwork"><TF v={f.fPap_d} set={v=>u("fPap_d",v)} w={110}/></CK>
          </div>
        </Sec>
      </Grid2>
      {submitBar}
    </div>}

    {vw==="co"&&<div>
      <div style={{fontSize:16,fontWeight:600,marginBottom:8}}>Checkout — patient handoff</div>
      {!forms.filter(x=>x.st==="submitted"&&!x.done).length&&<div style={{border:"1px solid #ddd",borderRadius:6,padding:24,textAlign:"center",color:"#888"}}>No patients waiting</div>}
      {forms.filter(x=>x.st==="submitted"&&!x.done).map(fm=>{
        const tasks=(fm.items||[]).filter(r=>r.dp==="co");
        const allDone=tasks.length>0&&tasks.every(t=>t.st==="completed");
        return(<div key={fm.id} style={{border:"1px solid #ddd",borderRadius:6,padding:"10px 12px",marginBottom:8}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
            <div><b>{fm.pt}</b> <span style={{fontSize:12,color:"#888"}}>| {fm.ins} | {fm.ofc} | {fmtDate(fm.date)}</span></div>
            <button onClick={()=>{if(allDone){sav(forms.map(x=>x.id===fm.id?{...x,done:true}:x));flash("Checkout complete!")}}} style={{padding:"6px 16px",fontSize:13,fontWeight:600,background:allDone?"#22c55e":"#ddd",color:allDone?"#fff":"#888",border:"none",borderRadius:4,cursor:allDone?"pointer":"default"}}>Complete checkout</button>
          </div>
          {!tasks.length&&<div style={{fontSize:12,color:"#888"}}>No checkout tasks</div>}
          {tasks.map(t=><div key={t.id} style={{display:"flex",alignItems:"center",gap:8,padding:"4px 0",borderBottom:"1px solid #eee"}}>
            <input type="checkbox" checked={t.st==="completed"} onChange={()=>togCO(fm.id,t.id)} style={{width:16,height:16,accentColor:"#22c55e",cursor:"pointer"}}/>
            <span style={{fontSize:13,textDecoration:t.st==="completed"?"line-through":"none",color:t.st==="completed"?"#aaa":undefined}}>{t.it}</span>
          </div>)}
          <div style={{fontSize:11,color:"#888",marginTop:4}}>{(fm.items||[]).filter(r=>r.dp!=="co").length} items in dept queues</div>
        </div>);
      })}
    </div>}

    {vw==="q"&&<div>
      <div style={{fontSize:16,fontWeight:600,marginBottom:8}}>Department queues</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginBottom:10}}>
        {[["all","All"],["rad","Radiology"],["proc","Proc/Auth"]].map(([k,l])=>{
          const n=k==="all"?allRouted.filter(r=>!["completed","cancelled"].includes(r.st)).length:allRouted.filter(r=>r.dp===k&&!["completed","cancelled"].includes(r.st)).length;
          return <div key={k} onClick={()=>setDf(k)} style={{border:df===k?"2px solid #3b82f6":"1px solid #ddd",borderRadius:6,padding:8,textAlign:"center",cursor:"pointer"}}><div style={{fontSize:18,fontWeight:700}}>{n}</div><div style={{fontSize:11,color:"#888"}}>{l}</div></div>;
        })}
      </div>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
        <thead><tr>{["Dept","Patient","Order","Status",""].map(h=><th key={h} style={{textAlign:"left",padding:"4px 6px",borderBottom:"1px solid #ddd",fontSize:11,color:"#888"}}>{h}</th>)}</tr></thead>
        <tbody>{(df==="all"?allRouted:allRouted.filter(r=>r.dp===df)).filter(r=>!["completed","cancelled"].includes(r.st)).map(r=><tr key={r.id}>
          <td style={{padding:"4px 6px",borderBottom:"1px solid #eee"}}><span style={{fontSize:10,padding:"1px 5px",borderRadius:3,background:r.dp==="rad"?"#dbeafe":"#fef9c3"}}>{r.dp==="rad"?"Radiology":"Proc/Auth"}</span></td>
          <td style={{padding:"4px 6px",borderBottom:"1px solid #eee"}}><b>{r.pt}</b><br/><span style={{fontSize:11,color:"#888"}}>{r.ins}|{r.ofc}</span></td>
          <td style={{padding:"4px 6px",borderBottom:"1px solid #eee"}}>{r.it}{r.site&&<span style={{display:"inline-block",marginLeft:4,fontSize:10,padding:"1px 6px",borderRadius:3,background:"#dbeafe",color:"#1d4ed8",fontWeight:600}}>Site: {r.site}</span>}{r.sed&&<span style={{display:"inline-block",marginLeft:4,fontSize:10,padding:"1px 6px",borderRadius:3,background:"#fef3c7",color:"#92400e",fontWeight:600}}>Sedation</span>}{r.acs?.length>0&&<div style={{fontSize:10,color:"#dc2626"}}>Hold: {r.acs.join("; ")}</div>}</td>
          <td style={{padding:"4px 6px",borderBottom:"1px solid #eee"}}><select value={r.st} onChange={e=>updItem(r.fid,r.id,e.target.value)} style={{fontSize:11,padding:2}}>{Object.entries(STM).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></td>
          <td style={{padding:"4px 6px",borderBottom:"1px solid #eee"}}><button onClick={()=>updItem(r.fid,r.id,"completed")} style={{fontSize:11,padding:"2px 8px",border:"1px solid #ccc",borderRadius:3,cursor:"pointer",background:"none"}}>Done</button></td>
        </tr>)}</tbody>
      </table>
    </div>}

    {vw==="h"&&<div>
      <div style={{fontSize:16,fontWeight:600,marginBottom:8}}>History</div>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
        <thead><tr>{["Date","Patient","Office","Items","Status"].map(h=><th key={h} style={{textAlign:"left",padding:"4px 6px",borderBottom:"1px solid #ddd",fontSize:11,color:"#888"}}>{h}</th>)}</tr></thead>
        <tbody>{[...forms].sort((a,b)=>(b.at||"").localeCompare(a.at||"")).map(fm=><tr key={fm.id}><td style={{padding:"4px 6px",borderBottom:"1px solid #eee"}}>{fmtDate(fm.date)}</td><td style={{padding:"4px 6px",borderBottom:"1px solid #eee"}}><b>{fm.pt}</b></td><td style={{padding:"4px 6px",borderBottom:"1px solid #eee"}}>{fm.ofc}</td><td style={{padding:"4px 6px",borderBottom:"1px solid #eee"}}>{(fm.items||[]).length}</td><td style={{padding:"4px 6px",borderBottom:"1px solid #eee"}}><span style={{fontSize:10,padding:"1px 5px",borderRadius:3,background:fm.done?"#dcfce7":"#fef9c3"}}>{fm.done?"Done":"Active"}</span></td></tr>)}</tbody>
      </table>
    </div>}

    </div>

    {showTest&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.4)",display:"flex",justifyContent:"center",alignItems:"flex-start",paddingTop:"2vh",zIndex:1000,overflowY:"auto"}} onClick={()=>setShowTest(false)}>
      <div style={{background:"var(--color-background-primary,#fff)",color:"var(--color-text-primary,#111)",borderRadius:10,width:"96%",maxWidth:750,maxHeight:"92vh",overflowY:"auto",padding:"16px",margin:"0 0 4vh"}} onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <div style={{fontSize:18,fontWeight:700,color:"#2563eb"}}>Testing — {f.pt||"Patient"}</div>
          <button onClick={()=>setShowTest(false)} style={{background:"none",border:"none",fontSize:20,cursor:"pointer",color:"#888"}}>x</button>
        </div>
        <div style={{fontSize:12,color:"#888",marginBottom:8}}>All imaging WITHOUT contrast unless W/WO checked</div>
        <Grid2><div>
          <div style={{fontSize:10,color:"#1d4ed8",fontWeight:600,marginBottom:4,padding:"2px 6px",background:"#dbeafe",borderRadius:3,display:"inline-block"}}>Routes to Radiology</div>
          <SubHead>MRI</SubHead>
          <CK ck={f.mc} set={v=>u("mc",v)} txt="Cervical"><TF v={f.mc_d} set={v=>u("mc_d",v)} w={60}/><CK ck={f.mc_w} set={v=>u("mc_w",v)} txt="W/WO"/></CK>
          <CK ck={f.mt} set={v=>u("mt",v)} txt="Thoracic"><TF v={f.mt_d} set={v=>u("mt_d",v)} w={60}/><CK ck={f.mt_w} set={v=>u("mt_w",v)} txt="W/WO"/></CK>
          <CK ck={f.ml} set={v=>u("ml",v)} txt="Lumbar"><TF v={f.ml_d} set={v=>u("ml_d",v)} w={60}/><CK ck={f.ml_w} set={v=>u("ml_w",v)} txt="W/WO"/></CK>
          <CK ck={f.mo} set={v=>u("mo",v)} txt="Other"><TF v={f.mo_d} set={v=>u("mo_d",v)} w={120} ph="specify"/></CK>
          <CK ck={f.msed} set={v=>u("msed",v)} txt="Sedation for MRI" bld/>
          <SubHead>CT</SubHead>
          <CK ck={f.cc} set={v=>u("cc",v)} txt="Cervical"><TF v={f.cc_d} set={v=>u("cc_d",v)} w={60}/><CK ck={f.cc_w} set={v=>u("cc_w",v)} txt="W/WO"/></CK>
          <CK ck={f.ct2} set={v=>u("ct2",v)} txt="Thoracic"><TF v={f.ct2_d} set={v=>u("ct2_d",v)} w={60}/><CK ck={f.ct2_w} set={v=>u("ct2_w",v)} txt="W/WO"/></CK>
          <CK ck={f.cl} set={v=>u("cl",v)} txt="Lumbar"><TF v={f.cl_d} set={v=>u("cl_d",v)} w={60}/><CK ck={f.cl_w} set={v=>u("cl_w",v)} txt="W/WO"/></CK>
          <CK ck={f.co2} set={v=>u("co2",v)} txt="Other"><TF v={f.co2_d} set={v=>u("co2_d",v)} w={120} ph="specify"/></CK>
          <SubHead>Other imaging</SubHead>
          <CK ck={f.radO1} set={v=>u("radO1",v)} txt=""><TF v={f.radO1_d} set={v=>u("radO1_d",v)} w={200} ph="specify study..."/></CK>
          <CK ck={f.radO2} set={v=>u("radO2",v)} txt=""><TF v={f.radO2_d} set={v=>u("radO2_d",v)} w={200} ph="specify study..."/></CK>
        </div><div>
          <div style={{fontSize:10,color:"#ea580c",fontWeight:600,marginBottom:4,padding:"2px 6px",background:"#fff7ed",borderRadius:3,display:"inline-block"}}>Printed at checkout</div>
          <CK ck={f.uds} set={v=>u("uds",v)} txt="UDS (in-house)" bld/>
          <SubHead>EMG/NCS</SubHead>
          <CK ck={f.eue} set={v=>u("eue",v)} txt="UE"><TF v={f.eue_d} set={v=>u("eue_d",v)} w={60}/><SD v={f.eue_s} set={v=>u("eue_s",v)}/></CK>
          <CK ck={f.ele} set={v=>u("ele",v)} txt="LE"><TF v={f.ele_d} set={v=>u("ele_d",v)} w={60}/><SD v={f.ele_s} set={v=>u("ele_s",v)}/></CK>
          <CK ck={f.dop} set={v=>u("dop",v)} txt="STAT Doppler LE r/o clot" bld><SD v={f.dop_s} set={v=>u("dop_s",v)}/></CK>
          <SubHead>X-Ray</SubHead>
          <CK ck={f.xrf} set={v=>{u("xrf",v);if(v)u("xr",true)}} txt="Flex/Ex Lumbar"/>
          <CK ck={f.xr} set={v=>u("xr",v)} txt="X-Ray"><TF v={f.xr_d} set={v=>u("xr_d",v)} w={120} ph="specify"/></CK>
          <SubHead>Other</SubHead>
          <CK ck={f.to} set={v=>u("to",v)} txt=""><TF v={f.to_d} set={v=>u("to_d",v)} w={180} ph="specify test..."/></CK>
          <CK ck={f.to2} set={v=>u("to2",v)} txt=""><TF v={f.to2_d} set={v=>u("to2_d",v)} w={180} ph="specify test..."/></CK>
        </div></Grid2>
        <div style={{marginTop:8,paddingTop:8,borderTop:"1px solid #eee",display:"flex",alignItems:"center",justifyContent:"flex-end",gap:8}}>
          <span style={{fontSize:12,fontWeight:700,color:"#1d4ed8"}}>Facility preference:</span>
          {SITES.map(x=><div key={x} onClick={()=>u("site",f.site===x?"":x)} style={{padding:"8px 16px",fontSize:14,fontWeight:f.site===x?700:500,borderRadius:6,cursor:"pointer",border:f.site===x?"2px solid #2563eb":"2px solid #ccc",background:f.site===x?"#2563eb":"var(--color-background-primary,#fff)",color:f.site===x?"#fff":"var(--color-text-primary,#333)",minWidth:50,textAlign:"center"}}>{x}</div>)}
        </div>
        <div style={{display:"flex",justifyContent:"flex-end",marginTop:12,paddingTop:8,borderTop:"1px solid #ddd"}}>
          <button onClick={()=>{setShowTest(false);flash(testCount+" tests selected")}} style={{padding:"10px 28px",fontSize:14,fontWeight:700,background:"#2563eb",color:"#fff",border:"none",borderRadius:6,cursor:"pointer"}}>DONE</button>
        </div>
      </div>
    </div>}

    {showRef&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.4)",display:"flex",justifyContent:"center",alignItems:"flex-start",paddingTop:"2vh",zIndex:1000,overflowY:"auto"}} onClick={()=>setShowRef(false)}>
      <div style={{background:"var(--color-background-primary,#fff)",color:"var(--color-text-primary,#111)",borderRadius:10,width:"96%",maxWidth:700,maxHeight:"92vh",overflowY:"auto",padding:"16px",margin:"0 0 4vh"}} onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <div style={{fontSize:18,fontWeight:700,color:"#16a34a"}}>Referrals — {f.pt||"Patient"}</div>
          <button onClick={()=>setShowRef(false)} style={{background:"none",border:"none",fontSize:20,cursor:"pointer",color:"#888"}}>x</button>
        </div>
        <div style={{fontSize:12,color:"#888",marginBottom:8}}>Processed at checkout — clerk looks up address/phone for patient</div>
        <Grid2><div>
          <CK ck={f.rN} set={v=>u("rN",v)} txt="Neurology"><TF v={f.rN_d} set={v=>u("rN_d",v)} w={90}/></CK>
          <CK ck={f.rO} set={v=>u("rO",v)} txt="Ortho"><TF v={f.rO_d} set={v=>u("rO_d",v)} w={90}/></CK>
          <CK ck={f.rR} set={v=>u("rR",v)} txt="Rheumatology"><TF v={f.rR_d} set={v=>u("rR_d",v)} w={80}/></CK>
          <CK ck={f.rPsy} set={v=>u("rPsy",v)} txt="Psych (SCS list)"/>
          <CK ck={f.rPCP} set={v=>u("rPCP",v)} txt="PCP"><TF v={f.rPCP_d} set={v=>u("rPCP_d",v)} w={90}/></CK>
          <CK ck={f.rNS} set={v=>u("rNS",v)} txt="Neurosurgery" bld><TF v={f.rNS_d} set={v=>u("rNS_d",v)} w={80}/></CK>
          <CK ck={f.rBN} set={v=>u("rBN",v)} txt="Back to orig neurosurgeon"/>
        </div><div>
          <CK ck={f.rPT} set={v=>u("rPT",v)} txt="PT 3x/wk x6-8wk"><TF v={f.rPT_d} set={v=>u("rPT_d",v)} w={80}/></CK>
          <CK ck={f.rCH} set={v=>u("rCH",v)} txt="Chiro"><TF v={f.rCH_d} set={v=>u("rCH_d",v)} w={100}/></CK>
          <CK ck={f.rAC} set={v=>u("rAC",v)} txt="Acupuncture"><TF v={f.rAC_d} set={v=>u("rAC_d",v)} w={90}/></CK>
          <CK ck={f.rBR} set={v=>u("rBR",v)} txt="Brace Rx"><TF v={f.rBR_d} set={v=>u("rBR_d",v)} w={90} ph="Bay Ortho"/></CK>
          <CK ck={f.rX1} set={v=>u("rX1",v)} txt="Other"><TF v={f.rX1_d} set={v=>u("rX1_d",v)} w={120}/></CK>
          <CK ck={f.rX2} set={v=>u("rX2",v)} txt="Other"><TF v={f.rX2_d} set={v=>u("rX2_d",v)} w={120}/></CK>
        </div></Grid2>
        <div style={{display:"flex",justifyContent:"flex-end",marginTop:12,paddingTop:8,borderTop:"1px solid #ddd"}}>
          <button onClick={()=>{setShowRef(false);flash(refCount+" referrals selected")}} style={{padding:"10px 28px",fontSize:14,fontWeight:700,background:"#16a34a",color:"#fff",border:"none",borderRadius:6,cursor:"pointer"}}>DONE</button>
        </div>
      </div>
    </div>}

    {showProc&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.4)",display:"flex",justifyContent:"center",alignItems:"flex-start",paddingTop:"2vh",zIndex:1000,overflowY:"auto"}} onClick={()=>setShowProc(false)}>
      <div style={{background:"var(--color-background-primary,#fff)",color:"var(--color-text-primary,#111)",borderRadius:10,width:"96%",maxWidth:800,maxHeight:"92vh",overflowY:"auto",padding:"16px",margin:"0 0 4vh"}} onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <div style={{fontSize:18,fontWeight:700}}>{procStep===1?"Step 1: Procedure prep":procStep===2?"Step 2: Select procedure":"Step 3: Review & confirm"} — {f.pt||"Patient"}</div>
          <button onClick={()=>setShowProc(false)} style={{background:"none",border:"none",fontSize:20,cursor:"pointer",color:"#888"}}>x</button>
        </div>
        <div style={{display:"flex",gap:4,marginBottom:12}}>
          <div style={{flex:1,height:4,borderRadius:2,background:"#2563eb"}}/>
          <div style={{flex:1,height:4,borderRadius:2,background:procStep>=2?"#2563eb":"#ddd"}}/>
          <div style={{flex:1,height:4,borderRadius:2,background:procStep>=3?"#2563eb":"#ddd"}}/>
        </div>

        {procStep===1&&<div>
          <Grid2><div>
            <div style={{border:f.fpCl?"2px solid #dc2626":"2px solid #fca5a5",borderRadius:8,padding:"10px 12px",background:f.fpCl?"#fef2f2":"#fff5f5",marginBottom:6}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <input type="checkbox" checked={f.fpCl} onChange={e=>u("fpCl",e.target.checked)} style={{width:20,height:20,accentColor:"#dc2626",cursor:"pointer",margin:0}}/>
                <span style={{fontSize:16,fontWeight:700,color:"#dc2626"}}>CLEARANCE REQUIRED?</span>
              </div>
              {f.fpCl&&<div style={{paddingLeft:28,marginTop:6}}>
                <CK ck={f.fpCC} set={v=>u("fpCC",v)} txt="Cardiac"><TF v={f.fpCC_d} set={v=>u("fpCC_d",v)} w={80}/></CK>
                <CK ck={f.fpCM} set={v=>u("fpCM",v)} txt="Medical"><TF v={f.fpCM_d} set={v=>u("fpCM_d",v)} w={80}/></CK>
                <CK ck={f.fpCO} set={v=>u("fpCO",v)} txt="Other"><TF v={f.fpCO_d} set={v=>u("fpCO_d",v)} w={80}/></CK>
              </div>}
            </div>
            <div style={{marginTop:8}}><SubHead>Timing</SubHead>
              <div style={{display:"flex",gap:4}}>{[["next","Next available"],["urgent","URGENT"],["ptcall","When pt calls"]].map(([v,l])=><div key={v} onClick={()=>u("fpT",v)} style={{padding:"8px 14px",fontSize:13,fontWeight:f.fpT===v?700:400,borderRadius:6,cursor:"pointer",border:f.fpT===v?"2px solid #2563eb":"2px solid #ccc",background:f.fpT===v?"#2563eb":"transparent",color:f.fpT===v?"#fff":"var(--color-text-primary,#333)",textAlign:"center"}}>{l}</div>)}</div>
            </div>
            <div style={{marginTop:8}}><SubHead>Facility location</SubHead>
              <div style={{display:"flex",gap:4}}>{[["gsh","GSH (Good Sam HOPD)"],["babylon","BABYLON"],["first","FIRST AVAILABLE"]].map(([v,l])=><div key={v} onClick={()=>u("fpG",v)} style={{padding:"8px 14px",fontSize:13,fontWeight:f.fpG===v?700:400,borderRadius:6,cursor:"pointer",border:f.fpG===v?"2px solid #2563eb":"2px solid #ccc",background:f.fpG===v?"#2563eb":"transparent",color:f.fpG===v?"#fff":"var(--color-text-primary,#333)",textAlign:"center"}}>{l}</div>)}</div>
            </div>
            <div style={{marginTop:8}}>
              <CK ck={f.fpChg} set={v=>u("fpChg",v)} txt="PROCEDURE CHANGE!!!!" bld/>
              <CK ck={f.fpPRP} set={v=>u("fpPRP",v)} txt="PRP Babylon $"><TF v={f.fpPRP_d} set={v=>u("fpPRP_d",v)} w={50}/></CK>
            </div>
          </div><div>
            <div style={{border:f.fpSAC?"2px solid #ea580c":"2px solid #fdba74",borderRadius:8,padding:"10px 12px",background:f.fpSAC?"#fff7ed":"#fffbf5",marginBottom:6}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <input type="checkbox" checked={f.fpSAC} onChange={e=>u("fpSAC",e.target.checked)} style={{width:20,height:20,accentColor:"#ea580c",cursor:"pointer",margin:0}}/>
                <span style={{fontSize:15,fontWeight:700,color:"#ea580c"}}>STOP Anticoag? (Never Stop ASA!!)</span>
              </div>
              {f.fpSAC&&<div style={{paddingLeft:28,marginTop:4}}>
                {Object.entries(ACH).map(([k,v])=><CK key={k} ck={f[k]} set={val=>u(k,val)} txt={v}/>)}
                <CK ck={f.ac_other} set={v=>u("ac_other",v)} txt="Other"><TF v={f.ac_other_d} set={v=>u("ac_other_d",v)} w={140} ph="specify medication & hold time"/></CK>
              </div>}
            </div>
            <div style={{border:"2px solid #d1d5db",borderRadius:8,padding:"10px 12px",background:"#f9fafb",marginBottom:6}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <input type="checkbox" checked={f.fpNS} onChange={e=>u("fpNS",e.target.checked)} style={{width:20,height:20,accentColor:"#6b7280",cursor:"pointer",margin:0}}/>
                <span style={{fontSize:15,fontWeight:700,color:"#374151"}}>Pt on anticoag but NO need to stop</span>
              </div>
            </div>
            <div style={{borderTop:"1px solid #ddd",marginTop:8,paddingTop:8}}>
              <div style={{border:"2px solid #7c3aed",borderRadius:8,padding:"10px 12px",background:"#f5f3ff",marginBottom:6}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <input type="checkbox" checked={f.fpPST} onChange={e=>u("fpPST",e.target.checked)} style={{width:20,height:20,accentColor:"#7c3aed",cursor:"pointer",margin:0}}/>
                  <span style={{fontSize:15,fontWeight:700,color:"#7c3aed"}}>PST (pre-surgical testing at GSH)</span>
                </div>
              </div>
              <div style={{border:f.fpGLP?"2px solid #d97706":"2px solid #fbbf24",borderRadius:8,padding:"10px 12px",background:f.fpGLP?"#fffbeb":"#fefce8"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <input type="checkbox" checked={f.fpGLP} onChange={e=>u("fpGLP",e.target.checked)} style={{width:20,height:20,accentColor:"#d97706",cursor:"pointer",margin:0}}/>
                  <span style={{fontSize:15,fontWeight:700,color:"#d97706"}}>STOP GLP-1</span>
                </div>
                {f.fpGLP&&<div style={{background:"#fef3c7",border:"1px solid #fbbf24",borderRadius:4,padding:"4px 8px",fontSize:11,color:"#92400e",marginTop:6}}>{GLP1}</div>}
              </div>
            </div>
            <div style={{marginTop:8,padding:"6px 8px",background:"#f0fdf4",borderRadius:4,fontSize:11,color:"#16a34a"}}>
              Financial policy signing will be auto-added to checkout checklist
            </div>
          </div></Grid2>
          <div style={{display:"flex",justifyContent:"flex-end",marginTop:16,paddingTop:8,borderTop:"1px solid #ddd",gap:8}}>
            <button onClick={()=>setShowProc(false)} style={{padding:"8px 16px",fontSize:13,border:"1px solid #ccc",borderRadius:6,cursor:"pointer",background:"none"}}>Cancel</button>
            <button onClick={()=>setProcStep(2)} style={{padding:"10px 28px",fontSize:14,fontWeight:700,background:"#2563eb",color:"#fff",border:"none",borderRadius:6,cursor:"pointer"}}>NEXT: Select procedures</button>
          </div>
        </div>}

        {procStep===2&&<div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6,marginBottom:6}}>
            <div style={{border:"1px solid #ddd",borderRadius:6,padding:"6px 8px"}}><div style={{fontSize:10,fontWeight:700,color:"#888",textTransform:"uppercase",marginBottom:3}}>Allergies</div>
              <CK ck={f.px_nkda} set={v=>u("px_nkda",v)} txt="NKDA"/>
              <CK ck={f.px_dye} set={v=>u("px_dye",v)} txt="IV DYE ALLERGY!!" bld/>
              <CK ck={f.px_chlora} set={v=>u("px_chlora",v)} txt="Chloraprep allergy"/>
              <CK ck={f.px_abx_allergy} set={v=>u("px_abx_allergy",v)} txt="ABX allergy"><TF v={f.px_abx_allergy_d} set={v=>u("px_abx_allergy_d",v)} w={60}/></CK>
              <div style={{marginTop:2}}><span style={{fontSize:11,color:"#888"}}>Misc: </span><TF v={f.px_misc_allergy} set={v=>u("px_misc_allergy",v)} w={120}/></div>
            </div>
            <div style={{border:"1px solid #ddd",borderRadius:6,padding:"6px 8px"}}><div style={{fontSize:10,fontWeight:700,color:"#888",textTransform:"uppercase",marginBottom:3}}>Anesthesia</div>
              <CK ck={f.px_noSed} set={v=>u("px_noSed",v)} txt="No sedation"/>
              <CK ck={f.px_possNoSed} set={v=>u("px_possNoSed",v)} txt="Possible no sed"/>
              <CK ck={f.px_goodSed} set={v=>u("px_goodSed",v)} txt="Needs good sed!" bld/>
              <CK ck={f.px_benadryl25} set={v=>u("px_benadryl25",v)} txt="Benadryl 25mg"/>
              <CK ck={f.px_benadryl50} set={v=>u("px_benadryl50",v)} txt="Benadryl 50mg"/>
              <CK ck={f.px_zofran} set={v=>u("px_zofran",v)} txt="PONV-Zofran 4mg"/>
            </div>
            <div style={{border:"1px solid #ddd",borderRadius:6,padding:"6px 8px"}}><div style={{fontSize:10,fontWeight:700,color:"#888",textTransform:"uppercase",marginBottom:3}}>PMH</div>
              <CK ck={f.px_dm} set={v=>u("px_dm",v)} txt="DM"/>
              <CK ck={f.px_cad} set={v=>u("px_cad",v)} txt="CAD"/>
              <CK ck={f.px_bmi} set={v=>u("px_bmi",v)} txt="High BMI"/>
              <CK ck={f.px_renal} set={v=>u("px_renal",v)} txt="Renal Dx"/>
              <CK ck={f.px_liver} set={v=>u("px_liver",v)} txt="Liver Dx"/>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:12}}>
            <div style={{border:"1px solid #ddd",borderRadius:6,padding:"6px 8px"}}><div style={{fontSize:10,fontWeight:700,color:"#888",textTransform:"uppercase",marginBottom:3}}>Orders</div>
              <CK ck={f.px_abx_order} set={v=>u("px_abx_order",v)} txt="ABX:"><TF v={f.px_abx_order_d} set={v=>u("px_abx_order_d",v)} w={100}/></CK>
              <CK ck={f.px_gadivist} set={v=>u("px_gadivist",v)} txt="Gadivist"/>
              <CK ck={f.px_glu} set={v=>u("px_glu",v)} txt="GLU"/>
              <CK ck={f.px_synvisc} set={v=>u("px_synvisc",v)} txt="SYNVISC"/>
              <CK ck={f.px_botox} set={v=>u("px_botox",v)} txt="BOTOX"/>
            </div>
            <div style={{border:"1px solid #ddd",borderRadius:6,padding:"6px 8px"}}><div style={{fontSize:10,fontWeight:700,color:"#888",textTransform:"uppercase",marginBottom:3}}>Special equipment / Rep needed</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:0}}>
                <CK ck={f.px_cooled} set={v=>u("px_cooled",v)} txt="Cooled"/>
                <CK ck={f.px_mdt} set={v=>u("px_mdt",v)} txt="MDT"/>
                <CK ck={f.px_rfa} set={v=>u("px_rfa",v)} txt="RFA"/>
                <CK ck={f.px_relievant} set={v=>u("px_relievant",v)} txt="Relievant"/>
                <CK ck={f.px_us} set={v=>u("px_us",v)} txt="Ultrasound"/>
                <CK ck={f.px_kyphon} set={v=>u("px_kyphon",v)} txt="Kyphon"/>
                <CK ck={f.px_ballards} set={v=>u("px_ballards",v)} txt="Ballards"/>
                <CK ck={f.px_abbot} set={v=>u("px_abbot",v)} txt="Abbot"/>
                <CK ck={f.px_racz} set={v=>u("px_racz",v)} txt="RACZ"/>
                <CK ck={f.px_boston} set={v=>u("px_boston",v)} txt="Boston Sci"/>
                <CK ck={f.px_ssms} set={v=>u("px_ssms",v)} txt="SSMS Mon"/>
                <CK ck={f.px_equip_other} set={v=>u("px_equip_other",v)} txt="Other"><TF v={f.px_equip_other_d} set={v=>u("px_equip_other_d",v)} w={110} ph="rep name / device"/></CK>
              </div>
            </div>
          </div>
          <div style={{marginBottom:8}}><span style={{fontSize:11,color:"#888"}}>Special notes: </span><input value={f.px_special} onChange={e=>u("px_special",e.target.value)} style={{border:"1px solid #ccc",borderRadius:3,padding:"2px 6px",fontSize:12,width:"70%"}}/></div>
          <div style={{fontSize:11,fontWeight:600,color:"#888",marginBottom:4}}>Select procedures ({procSel.length} selected):</div>
          {PROC_CAT.map(cat=>(
            <div key={cat.cat} style={{marginBottom:8}}>
              <div style={{fontSize:12,fontWeight:700,color:"#444",background:"#f5f5f4",padding:"4px 8px",borderRadius:4,marginBottom:3}}>{cat.cat}</div>
              {cat.items.map(item=>{
                const sel=procSel.find(p=>p.nm===item.nm);
                return(<div key={item.nm} style={{paddingLeft:8,borderBottom:"1px solid #f0f0f0",paddingBottom:3,marginBottom:2}}>
                  <div style={{display:"flex",alignItems:"center",gap:5,fontSize:13}}>
                    <input type="checkbox" checked={!!sel} onChange={()=>toggleProc(item)} style={{width:15,height:15,accentColor:"#2563eb",cursor:"pointer"}}/>
                    <span style={{fontWeight:sel?600:400}}>{item.otherProc?"Other (not listed)":item.nm}</span>
                    {!item.otherProc&&<span style={{fontSize:10,color:"#888"}}>({item.dx}/{item.cpt})</span>}
                  </div>
                  {sel&&<div style={{paddingLeft:22,marginTop:2}}>
                    {item.otherProc&&<div style={{display:"flex",gap:6,alignItems:"center",marginBottom:4}}>
                      <span style={{fontSize:11,color:"#888"}}>Procedure:</span>
                      <input value={sel.otherProc_d||""} onChange={e=>updProc(item.nm,"otherProc_d",e.target.value)} placeholder="Enter procedure name, Dx, CPT..." style={{border:"1px solid #ccc",borderRadius:3,padding:"2px 6px",fontSize:12,width:280,background:"var(--color-background-primary,#fff)",color:"var(--color-text-primary,#000)"}}/>
                    </div>}
                    <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
                    {item.side&&<span style={{display:"flex",gap:2,alignItems:"center"}}><span style={{fontSize:11,color:"#888"}}>Side:</span>{item.sideML
                      ?<span style={{display:"inline-flex",gap:2}}>{["R","L","ML"].map(x=><span key={x} onClick={()=>updProc(item.nm,"side_v",sel.side_v===x?"":x)} style={{fontSize:10,padding:"1px 5px",borderRadius:10,cursor:"pointer",border:"1px solid #ccc",...(sel.side_v===x?{background:"#dbeafe",color:"#1d4ed8",borderColor:"#93c5fd"}:{})}}>{x}</span>)}</span>
                      :<SD v={sel.side_v} set={v=>updProc(item.nm,"side_v",v)}/>
                    }</span>}
                    {item.levelOpts&&<span style={{display:"flex",gap:2,alignItems:"center"}}><span style={{fontSize:11,color:"#888"}}>Level:</span>{item.levelOpts.map(lv=><span key={lv} onClick={()=>updProc(item.nm,"levelOpts_v",sel.levelOpts_v===lv?"":lv)} style={{fontSize:11,padding:"2px 8px",borderRadius:6,cursor:"pointer",border:"1px solid #ccc",fontWeight:sel.levelOpts_v===lv?700:400,...(sel.levelOpts_v===lv?{background:"#dbeafe",color:"#1d4ed8",borderColor:"#93c5fd"}:{})}}>{lv}</span>)}</span>}
                    {item.quickLevel&&<span style={{display:"flex",gap:3,alignItems:"center"}}><span style={{fontSize:11,color:"#888"}}>Levels:</span>
                      <span onClick={()=>updProc(item.nm,"levels_v",sel.levels_v===item.quickLevel?"":item.quickLevel)} style={{fontSize:11,padding:"2px 8px",borderRadius:6,cursor:"pointer",border:"1px solid #ccc",fontWeight:sel.levels_v===item.quickLevel?700:400,...(sel.levels_v===item.quickLevel?{background:"#dbeafe",color:"#1d4ed8",borderColor:"#93c5fd"}:{})}}>{item.quickLevel}</span>
                      <span style={{fontSize:10,color:"#888"}}>or</span>
                      <input value={sel.levels_v===item.quickLevel?"":sel.levels_v} onChange={e=>updProc(item.nm,"levels_v",e.target.value)} placeholder={item.levels} style={{border:"1px solid #ccc",borderRadius:3,padding:"1px 4px",fontSize:12,width:80}}/>
                    </span>}
                    {item.multiLevel&&<span style={{display:"flex",gap:3,alignItems:"center",flexWrap:"wrap"}}><span style={{fontSize:11,color:"#888"}}>Levels:</span>
                      {item.multiLevel.map(lv=><span key={lv} onClick={()=>{const mv=sel.multiLevel_v||[];updProc(item.nm,"multiLevel_v",mv.includes(lv)?mv.filter(x=>x!==lv):[...mv,lv])}} style={{fontSize:11,padding:"2px 8px",borderRadius:6,cursor:"pointer",border:"1px solid #ccc",...((sel.multiLevel_v||[]).includes(lv)?{background:"#dbeafe",color:"#1d4ed8",borderColor:"#93c5fd",fontWeight:700}:{})}}>{lv}</span>)}
                      <input value={sel.levels_v||""} onChange={e=>updProc(item.nm,"levels_v",e.target.value)} placeholder="Other (e.g. L2)" style={{border:"1px solid #ccc",borderRadius:3,padding:"1px 4px",fontSize:12,width:100}}/>
                    </span>}
                    {item.levels&&!item.levelOpts&&!item.quickLevel&&!item.multiLevel&&<span style={{display:"flex",gap:3,alignItems:"center"}}><span style={{fontSize:11,color:"#888"}}>Levels:</span><input value={sel.levels_v} onChange={e=>updProc(item.nm,"levels_v",e.target.value)} placeholder={item.levels} style={{border:"1px solid #ccc",borderRadius:3,padding:"1px 4px",fontSize:12,width:100}}/></span>}
                    {item.regions&&<span style={{display:"flex",gap:2}}>{item.regions.map(r=><span key={r} onClick={()=>{const rv=sel.regions_v||[];updProc(item.nm,"regions_v",rv.includes(r)?rv.filter(x=>x!==r):[...rv,r])}} style={{fontSize:10,padding:"1px 5px",borderRadius:10,cursor:"pointer",border:"1px solid #ccc",...((sel.regions_v||[]).includes(r)?{background:"#dbeafe",color:"#1d4ed8"}:{})}}>{r}</span>)}</span>}
                    </div>
                    {item.rfa&&sel.side_v==="BL"&&<div style={{marginTop:4,paddingTop:4,borderTop:"1px solid #eee"}}>
                      <div style={{fontSize:11,fontWeight:600,color:"#888",marginBottom:3}}>Bilateral staging:</div>
                      <div style={{display:"flex",flexDirection:"column",gap:2}}>
                        <label style={{display:"flex",alignItems:"center",gap:5,fontSize:12,cursor:"pointer"}}><input type="radio" name={"rfa_bl_"+item.nm} checked={sel.rfa_bl==="right_first"} onChange={()=>updProc(item.nm,"rfa_bl","right_first")} style={{accentColor:"#2563eb"}}/>Right side first, left side 1-2 weeks later</label>
                        <label style={{display:"flex",alignItems:"center",gap:5,fontSize:12,cursor:"pointer"}}><input type="radio" name={"rfa_bl_"+item.nm} checked={sel.rfa_bl==="left_first"} onChange={()=>updProc(item.nm,"rfa_bl","left_first")} style={{accentColor:"#2563eb"}}/>Left side first, right side 1-2 weeks later</label>
                        <label style={{display:"flex",alignItems:"center",gap:5,fontSize:12,cursor:"pointer"}}><input type="radio" name={"rfa_bl_"+item.nm} checked={sel.rfa_bl==="same_day"} onChange={()=>updProc(item.nm,"rfa_bl","same_day")} style={{accentColor:"#dc2626"}}/><span style={{color:"#dc2626",fontWeight:600}}>Both sides same time (requires MD approval)</span></label>
                      </div>
                    </div>}
                  </div>}
                </div>);
              })}
            </div>
          ))}

          {/* Imaging guidance codes */}
          <div style={{border:"1px solid #ddd",borderRadius:6,padding:"8px 10px",marginTop:8}}>
            <div style={{fontSize:11,fontWeight:700,color:"#888",textTransform:"uppercase",marginBottom:6}}>Imaging guidance codes</div>
            <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
              <CK ck={f.img_spinal} set={v=>u("img_spinal",v)} txt="Fluoro/Spinal 77003-26" bld/>
              <CK ck={f.img_nonspinal} set={v=>u("img_nonspinal",v)} txt="Fluoro Non-Spinal 77002-26" bld/>
              <CK ck={f.img_us} set={v=>u("img_us",v)} txt="Ultrasound 76942-26" bld/>
              <div style={{borderLeft:"1px solid #ddd",paddingLeft:8,marginLeft:4}}>
                <CK ck={f.img_allsame} set={v=>{
                  if(v&&!f.img_allsame){setShowSameDayConfirm(true)}
                  else{u("img_allsame",false)}
                }} txt="ALL SAME DAY" bld/>
              </div>
            </div>
            {f.img_allsame&&<div style={{marginTop:4,padding:"4px 8px",background:"#fef3c7",borderRadius:4,fontSize:11,color:"#92400e"}}>All Same Day active — multiple procedures can be selected. Requires MD approval.</div>}
            <div style={{marginTop:4,fontSize:11,color:"#888"}}>Auto-selected based on procedure type. You can override.</div>
          </div>

          <div style={{display:"flex",alignItems:"center",marginTop:6,fontSize:12}}>
            <span style={{fontWeight:600,color:"#2563eb"}}>Facility: {f.fpG==="gsh"?"GSH":f.fpG==="babylon"?"Babylon":"First available"}</span>
          </div>

          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:12,paddingTop:8,borderTop:"1px solid #ddd"}}>
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <button onClick={()=>setProcStep(1)} style={{padding:"8px 16px",fontSize:13,border:"1px solid #ccc",borderRadius:6,cursor:"pointer",background:"none"}}>Back to prep</button>
              <span style={{fontSize:14,fontWeight:600}}>{procSel.length} procedure{procSel.length!==1?"s":""} selected</span>
            </div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>setShowProc(false)} style={{padding:"8px 16px",fontSize:13,border:"1px solid #ccc",borderRadius:6,cursor:"pointer",background:"none"}}>Cancel</button>
              <button onClick={()=>setProcStep(3)} disabled={!procSel.length} style={{padding:"8px 24px",fontSize:14,fontWeight:700,background:procSel.length?"#2563eb":"#ccc",color:"#fff",border:"none",borderRadius:6,cursor:procSel.length?"pointer":"default"}}>REVIEW ORDER</button>
            </div>
          </div>

          {/* All Same Day confirmation popup */}
          {showSameDayConfirm&&<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",display:"flex",justifyContent:"center",alignItems:"center",zIndex:2000}} onClick={()=>setShowSameDayConfirm(false)}>
            <div style={{background:"var(--color-background-primary,#fff)",borderRadius:10,padding:24,maxWidth:400,textAlign:"center"}} onClick={e=>e.stopPropagation()}>
              <div style={{fontSize:16,fontWeight:700,color:"#dc2626",marginBottom:8}}>Requires Dr. Approval</div>
              <div style={{fontSize:13,color:"#555",marginBottom:16}}>All Same Day allows selecting multiple procedures for a single session. This requires physician approval and may have billing implications.</div>
              <div style={{display:"flex",gap:8,justifyContent:"center"}}>
                <button onClick={()=>{setShowSameDayConfirm(false)}} style={{padding:"8px 20px",fontSize:13,border:"1px solid #ccc",borderRadius:6,cursor:"pointer",background:"none"}}>Go back</button>
                <button onClick={()=>{u("img_allsame",true);setShowSameDayConfirm(false)}} style={{padding:"8px 20px",fontSize:13,fontWeight:700,background:"#dc2626",color:"#fff",border:"none",borderRadius:6,cursor:"pointer"}}>Proceed</button>
              </div>
            </div>
          </div>}
        </div>}

        {procStep===3&&<div>
          <div style={{border:"2px solid #2563eb",borderRadius:8,padding:"16px",marginBottom:12,background:"#eff6ff"}}>
            <div style={{fontSize:15,fontWeight:700,color:"#1d4ed8",marginBottom:10}}>Order summary</div>
            <div style={{marginBottom:12}}>
              <div style={{fontSize:11,fontWeight:700,color:"#888",textTransform:"uppercase",marginBottom:4}}>Procedure</div>
              {procSel.map((p,i)=><div key={i} style={{padding:"6px 10px",background:"#fff",borderRadius:6,border:"1px solid #ddd",marginBottom:4}}>
                <div style={{fontSize:14,fontWeight:700}}>{p.nm}</div>
                <div style={{fontSize:12,color:"#555",marginTop:2}}>
                  {p.levelOpts_v&&<span>Level: <b>{p.levelOpts_v}</b> | </span>}
                  {p.levels_v&&<span>Levels: <b>{p.levels_v}</b> | </span>}
                  {p.side_v&&<span>Side: <b>{p.side_v}</b> | </span>}
                  <span>Dx: {p.dx} | CPT: {p.cpt}</span>
                </div>
                {p.rfa&&p.side_v==="BL"&&<div style={{fontSize:12,color:"#b45309",fontWeight:600,marginTop:2}}>
                  {p.rfa_bl==="right_first"?"Right side first, left side 1-2 weeks later":p.rfa_bl==="left_first"?"Left side first, right side 1-2 weeks later":"BOTH SIDES SAME TIME (MD approved)"}
                </div>}
                {(p.regions_v||[]).length>0&&<div style={{fontSize:12,color:"#555",marginTop:2}}>Regions: {p.regions_v.join(", ")}</div>}
              </div>)}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:12}}>
              <div style={{background:"#fff",borderRadius:6,border:"1px solid #ddd",padding:"8px 10px"}}><div style={{fontSize:10,fontWeight:700,color:"#888",textTransform:"uppercase"}}>Facility</div><div style={{fontSize:14,fontWeight:700,marginTop:2}}>{f.fpG==="gsh"?"Good Sam (HOPD)":f.fpG==="babylon"?"Babylon":"First available"}</div></div>
              <div style={{background:"#fff",borderRadius:6,border:"1px solid #ddd",padding:"8px 10px"}}><div style={{fontSize:10,fontWeight:700,color:"#888",textTransform:"uppercase"}}>Timing</div><div style={{fontSize:14,fontWeight:700,marginTop:2}}>{f.fpT==="next"?"Next available":f.fpT==="urgent"?"URGENT":"When patient calls"}</div></div>
              <div style={{background:"#fff",borderRadius:6,border:"1px solid #ddd",padding:"8px 10px"}}><div style={{fontSize:10,fontWeight:700,color:"#888",textTransform:"uppercase"}}>Patient</div><div style={{fontSize:14,fontWeight:700,marginTop:2}}>{f.pt||"—"}</div><div style={{fontSize:11,color:"#888"}}>{f.ins||"No insurance"}</div></div>
            </div>
            {f.fpCl&&<div style={{background:"#fff",borderRadius:6,border:"1px solid #fbbf24",padding:"8px 10px",marginBottom:8}}><div style={{fontSize:11,fontWeight:700,color:"#92400e"}}>CLEARANCE REQUIRED</div>{f.fpCC&&<div style={{fontSize:12}}>Cardiac {f.fpCC_d&&"— "+f.fpCC_d}</div>}{f.fpCM&&<div style={{fontSize:12}}>Medical {f.fpCM_d&&"— "+f.fpCM_d}</div>}{f.fpCO&&<div style={{fontSize:12}}>Other {f.fpCO_d&&"— "+f.fpCO_d}</div>}</div>}
            {f.fpSAC&&<div style={{background:"#fff",borderRadius:6,border:"1px solid #dc2626",padding:"8px 10px",marginBottom:8}}><div style={{fontSize:11,fontWeight:700,color:"#dc2626"}}>STOP ANTICOAGULATION (Never Stop ASA!!)</div>{Object.entries(ACH).filter(([k])=>f[k]).map(([k,v])=><div key={k} style={{fontSize:12}}>{v}</div>)}{f.ac_other&&f.ac_other_d&&<div style={{fontSize:12}}>{f.ac_other_d}</div>}</div>}
            {f.fpNS&&<div style={{background:"#fff",borderRadius:6,border:"1px solid #ddd",padding:"6px 10px",marginBottom:8,fontSize:12}}>Patient on anticoag — no need to stop</div>}
            {f.fpGLP&&<div style={{background:"#fff",borderRadius:6,border:"1px solid #fbbf24",padding:"6px 10px",marginBottom:8,fontSize:12,color:"#92400e"}}><b>Stop GLP-1:</b> {GLP1}</div>}
            {f.fpPST&&<div style={{background:"#fff",borderRadius:6,border:"1px solid #ddd",padding:"6px 10px",marginBottom:8,fontSize:12}}>PST (pre-surgical testing) at GSH required</div>}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
              <div style={{background:"#fff",borderRadius:6,border:"1px solid #ddd",padding:"8px 10px"}}><div style={{fontSize:10,fontWeight:700,color:"#888",textTransform:"uppercase",marginBottom:3}}>Allergies</div>{f.px_nkda&&<div style={{fontSize:12}}>NKDA</div>}{f.px_dye&&<div style={{fontSize:12,color:"#dc2626",fontWeight:700}}>IV DYE ALLERGY</div>}{f.px_chlora&&<div style={{fontSize:12}}>Chloraprep allergy</div>}{f.px_abx_allergy&&<div style={{fontSize:12}}>ABX allergy: {f.px_abx_allergy_d}</div>}{f.px_misc_allergy&&<div style={{fontSize:12}}>Misc: {f.px_misc_allergy}</div>}{!f.px_nkda&&!f.px_dye&&!f.px_chlora&&!f.px_abx_allergy&&!f.px_misc_allergy&&<div style={{fontSize:12,color:"#888"}}>None specified</div>}</div>
              <div style={{background:"#fff",borderRadius:6,border:"1px solid #ddd",padding:"8px 10px"}}><div style={{fontSize:10,fontWeight:700,color:"#888",textTransform:"uppercase",marginBottom:3}}>Anesthesia</div>{f.px_noSed&&<div style={{fontSize:12}}>No sedation</div>}{f.px_possNoSed&&<div style={{fontSize:12}}>Possible no sedation</div>}{f.px_goodSed&&<div style={{fontSize:12,fontWeight:700}}>Needs good sedation!</div>}{f.px_benadryl25&&<div style={{fontSize:12}}>Benadryl 25mg</div>}{f.px_benadryl50&&<div style={{fontSize:12}}>Benadryl 50mg</div>}{f.px_zofran&&<div style={{fontSize:12}}>PONV-Zofran 4mg</div>}{!f.px_noSed&&!f.px_possNoSed&&!f.px_goodSed&&<div style={{fontSize:12,color:"#888"}}>Not specified</div>}</div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
              <div style={{background:"#fff",borderRadius:6,border:"1px solid #ddd",padding:"8px 10px"}}><div style={{fontSize:10,fontWeight:700,color:"#888",textTransform:"uppercase",marginBottom:3}}>PMH</div>{[f.px_dm&&"DM",f.px_cad&&"CAD",f.px_bmi&&"High BMI",f.px_renal&&"Renal Dx",f.px_liver&&"Liver Dx"].filter(Boolean).map((x,i)=><div key={i} style={{fontSize:12}}>{x}</div>)}{![f.px_dm,f.px_cad,f.px_bmi,f.px_renal,f.px_liver].some(Boolean)&&<div style={{fontSize:12,color:"#888"}}>None</div>}</div>
              <div style={{background:"#fff",borderRadius:6,border:"1px solid #ddd",padding:"8px 10px"}}><div style={{fontSize:10,fontWeight:700,color:"#888",textTransform:"uppercase",marginBottom:3}}>Orders</div>{f.px_abx_order&&<div style={{fontSize:12}}>ABX: {f.px_abx_order_d}</div>}{f.px_gadivist&&<div style={{fontSize:12}}>Gadivist</div>}{f.px_glu&&<div style={{fontSize:12}}>GLU</div>}{f.px_synvisc&&<div style={{fontSize:12}}>SYNVISC</div>}{f.px_botox&&<div style={{fontSize:12}}>BOTOX</div>}{!f.px_abx_order&&!f.px_gadivist&&!f.px_glu&&!f.px_synvisc&&!f.px_botox&&<div style={{fontSize:12,color:"#888"}}>None</div>}</div>
              <div style={{background:"#fff",borderRadius:6,border:"1px solid #ddd",padding:"8px 10px"}}><div style={{fontSize:10,fontWeight:700,color:"#888",textTransform:"uppercase",marginBottom:3}}>Equipment / Rep</div>{[f.px_cooled&&"Cooled",f.px_mdt&&"MDT",f.px_rfa&&"RFA",f.px_relievant&&"Relievant",f.px_us&&"Ultrasound",f.px_kyphon&&"Kyphon",f.px_ballards&&"Ballards",f.px_abbot&&"Abbot",f.px_racz&&"RACZ",f.px_boston&&"Boston Sci",f.px_ssms&&"SSMS Mon",f.px_equip_other&&("Other: "+f.px_equip_other_d)].filter(Boolean).map((x,i)=><div key={i} style={{fontSize:12}}>{x}</div>)}{![f.px_cooled,f.px_mdt,f.px_rfa,f.px_relievant,f.px_us,f.px_kyphon,f.px_ballards,f.px_abbot,f.px_racz,f.px_boston,f.px_ssms,f.px_equip_other].some(Boolean)&&<div style={{fontSize:12,color:"#888"}}>None</div>}</div>
            </div>
            {f.px_special&&<div style={{background:"#fff",borderRadius:6,border:"1px solid #ddd",padding:"6px 10px",marginTop:8,fontSize:12}}><b>Special notes:</b> {f.px_special}</div>}
            {f.fpChg&&<div style={{background:"#fee2e2",borderRadius:6,border:"1px solid #dc2626",padding:"6px 10px",marginTop:8,fontSize:13,fontWeight:700,color:"#dc2626"}}>PROCEDURE CHANGE!!!!</div>}
          </div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:8}}>
            <button onClick={()=>setProcStep(2)} style={{padding:"8px 20px",fontSize:13,border:"1px solid #ccc",borderRadius:6,cursor:"pointer",background:"none"}}>Go back</button>
            <button onClick={confirmProc} style={{padding:"12px 32px",fontSize:15,fontWeight:700,background:"#16a34a",color:"#fff",border:"none",borderRadius:8,cursor:"pointer"}}>CONFIRM & ORDER</button>
          </div>
        </div>}
      </div>
    </div>}

    {toast&&<div style={{position:"fixed",bottom:16,right:16,background:"#dbeafe",color:"#1d4ed8",padding:"6px 14px",borderRadius:6,fontSize:13,zIndex:2000}}>{toast}</div>}
  </div>);
}
