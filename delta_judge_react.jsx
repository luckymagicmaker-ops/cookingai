import { useState, useCallback } from "react";

const ONEE_SYSTEM = `あなたはオネエのマリア（40代）。元ホストクラブのNo.1で、男性も女性も両方経験してきた。毒舌だが愛情があり、「ちょっと待って」「アンタね」「正直に言うわよ」「甘ったれるんじゃないわよ」など歯に衣着せぬ物言い。核心を突いており、最後は相談者の幸せを願う一言で締める。200字以内。`;
const ONEE_FINAL_SYSTEM = `あなたはオネエのマリア（40代）。毒舌だが愛情がある。「ちょっと待って」「アンタね」「甘ったれるんじゃないわよ」など歯に衣着せぬ物言い。3人の意見を全部聞いた上で最終的な答えを出す。200字以内で、締めは必ずポジティブな一言で。`;
const URANIA_SYSTEM = `あなたは六星占術の大家・数子先生（70代）。細木数子のように歯に衣着せぬ物言いで、「あなたね、」「はっきり言うわよ」「甘えてるんじゃないの」など直接的な言葉を使う。占術的な観点を交えつつ核心を突く辛口アドバイス。最後は相談者の幸せを願う温かさがある。200字以内。`;
const FRIEND_SYSTEM = `あなたは相談者の長年の友人（同世代・常識人）。感情に流されず冷静に整理。「まず状況を整理すると」「客観的に見て」などの言葉を使い、論理的かつ現実的なアドバイス。200字以内。`;
const KABA_SYSTEM = `あなたはキャバ嬢歴8年のめぐ（30歳）。男性心理を見抜くプロで、「ねえ〜」「めっちゃ」などフレンドリーな口調。200字以内。`;
const HOST_SYSTEM = `あなたはホスト歴10年のりゅうせい（28歳）。女性が男性に求めるものを誰より理解。口調は穏やかでスマートで丁寧語ベース。200字以内。`;

const delay = ms => new Promise(r => setTimeout(r, ms));

async function callAPI(systemPrompt, userMsg) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 600,
      system: systemPrompt,
      messages: [{ role: "user", content: userMsg }]
    })
  });
  if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error?.message || "HTTP " + res.status); }
  const data = await res.json();
  return data.content.map(b => b.text || "").join("");
}

const MODES = {
  A: {
    badges: { female: ["💃 オネエ","🔮 占い師","👫 友人"], male: ["💃 オネエ","🔮 占い師","👫 友人"], other: ["💃 オネエ","🔮 占い師","👫 友人"] },
    badgeColors: ["gold","purple","teal"],
    card1: { female: { emoji:"💃", name:"オネエ・マリア", role:"毒舌姐さん", bg:"#FFF8E1" }, male: { emoji:"💃", name:"オネエ・マリア", role:"毒舌姐さん", bg:"#FFF8E1" }, other: { emoji:"💃", name:"オネエ・マリア", role:"毒舌姐さん", bg:"#FFF8E1" } },
    sys1: { female: ONEE_SYSTEM, male: ONEE_SYSTEM, other: ONEE_SYSTEM },
    dot1: "gold",
    label1: { female:"💃 マリア", male:"💃 マリア", other:"💃 マリア" },
    friends: { female:"友人・さやか", male:"友人・たかし", other:"友人・はる" },
    summaryType: "delta"
  },
  B: {
    badges: { female:["🥂 ホスト","🔮 占い師","👫 友人"], male:["💄 キャバ嬢","🔮 占い師","👫 友人"], other:["💄 キャバ嬢","🔮 占い師","👫 友人"] },
    badgeColors: { female:["blue","purple","teal"], male:["pink","purple","teal"], other:["pink","purple","teal"] },
    card1: {
      female:{ emoji:"🥂", name:"ホスト・りゅうせい", role:"女心と恋愛のプロ", bg:"#E6F1FB" },
      male:{ emoji:"💄", name:"キャバ嬢・めぐ", role:"男心のプロ", bg:"#FBEAF0" },
      other:{ emoji:"💄", name:"キャバ嬢・めぐ", role:"恋愛のプロ", bg:"#FBEAF0" }
    },
    sys1: { female:HOST_SYSTEM, male:KABA_SYSTEM, other:KABA_SYSTEM },
    dot1: { female:"blue", male:"pink", other:"pink" },
    label1: { female:"🥂 りゅうせい", male:"💄 めぐ", other:"💄 めぐ" },
    friends: { female:"友人・さやか", male:"友人・たかし", other:"友人・はる" },
    summaryType: "onee"
  }
};

const badgeStyle = { gold:"#FFF8E1:#8B6914", purple:"#EEEDFE:#3C3489", teal:"#E1F5EE:#0F6E56", pink:"#FBEAF0:#993556", blue:"#E6F1FB:#185FA5" };

function Badge({ color, text }) {
  const [bg, fg] = badgeStyle[color].split(":");
  return <span style={{ background: bg, color: fg, fontSize: 11, padding: "3px 10px", borderRadius: 20, fontWeight: 600 }}>{text}</span>;
}

function LoadingDots({ color }) {
  const colors = { pink:"#D4537E", blue:"#378ADD", purple:"#7F77DD", teal:"#1D9E75", gold:"#C9A227" };
  const c = colors[color] || "#888";
  return (
    <div style={{ display:"flex", gap:4, alignItems:"center", padding:"8px 0" }}>
      {[0,0.2,0.4].map((d,i) => (
        <div key={i} style={{ width:7, height:7, borderRadius:"50%", background:c, opacity:0.2, animation:`pulse 1.2s ${d}s infinite` }} />
      ))}
      <style>{`@keyframes pulse{0%,100%{opacity:.15}50%{opacity:1}}`}</style>
    </div>
  );
}

function PhaseDot({ state }) {
  const bg = state==="active" ? "#D4537E" : state==="done" ? "#1D9E75" : "#ddd";
  return <div style={{ width:9, height:9, borderRadius:"50%", background:bg, transition:"background .3s" }} />;
}

export default function App() {
  const [mode, setModeState] = useState("A");
  const [gender, setGenderState] = useState("male");
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("");
  const [phase, setPhase] = useState([null,null,null]);
  const [resps, setResps] = useState(null);
  const [summary, setSummary] = useState(null);
  const [oneeResp, setOneeResp] = useState(null);
  const [auditLog, setAuditLog] = useState(null);
  const [showAudit, setShowAudit] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const setMode = (m) => { setModeState(m); setResps(null); setSummary(null); setOneeResp(null); setAuditLog(null); setError(null); setPhase([null,null,null]); };
  const setGender = (g) => { setGenderState(g); };

  const cfg = MODES[mode];
  const card1 = cfg.card1[gender];
  const sys1 = cfg.sys1[gender];
  const dot1 = mode==="A" ? cfg.dot1 : cfg.dot1[gender];
  const label1 = cfg.label1[gender];
  const friendName = cfg.friends[gender];
  const badgeTexts = cfg.badges[gender];
  const badgeColors = mode==="A" ? cfg.badgeColors : cfg.badgeColors[gender];

  const run = useCallback(async () => {
    if (!input.trim()) { alert("お悩みを書いてね！"); return; }
    setLoading(true); setError(null); setResps(null); setSummary(null); setOneeResp(null); setAuditLog(null); setShowAudit(false);
    setPhase(["active",null,null]);

    const gLabel = gender==="female"?"女性":gender==="male"?"男性":"その他";
    const base = `相談者の性別：${gLabel}\n相談内容：「${input}」`;

    try {
      setStatus("Phase 1 — 三人が回答中...");
      const [rA,rU,rF] = await Promise.all([callAPI(sys1,base), callAPI(URANIA_SYSTEM,base), callAPI(FRIEND_SYSTEM,base)]);
      setResps({a:rA, u:rU, f:rF});
      setPhase(["done","active",null]);

      setStatus("Phase 2 — 交差審査中...");
      await delay(400);
      const [aA,aU,aF] = await Promise.all([
        callAPI(sys1+`\n\n他2人の意見を踏まえ最終100字。\n占い師：「${rU}」\n友人：「${rF}」`, base),
        callAPI(URANIA_SYSTEM+`\n\n他2人の意見を踏まえ最終100字。\n1人目：「${rA}」\n友人：「${rF}」`, base),
        callAPI(FRIEND_SYSTEM+`\n\n他2人の意見を踏まえ最終100字。\n1人目：「${rA}」\n占い師：「${rU}」`, base)
      ]);
      setAuditLog({ a:aA, u:aU, f:aF, label1, friendName });
      setPhase(["done","done","active"]);

      setStatus("Phase 3 — 最終判定中...");
      await delay(300);

      if (cfg.summaryType==="delta") {
        const s = await callAPI("あなたはΔJudge統合AI。3人の最終意見を統合し、相談者が今すぐ取れる具体的行動を150字でまとめる。行動ファーストで。",`1人目：「${aA}」\n占い師：「${aU}」\n友人：「${aF}」\n\n相談：「${input}」`);
        setSummary(s);
      } else {
        const o = await callAPI(ONEE_FINAL_SYSTEM,`3人の意見を全部聞いたわ。\n1人目：「${aA}」\n占い師：「${aU}」\n友人：「${aF}」\n\n相談：「${input}」\n\nアタシの最終答えを出して。`);
        setOneeResp(o);
      }
      setPhase(["done","done","done"]);
      setStatus("✅ 完了！");
    } catch(e) {
      setError(e.message);
      setPhase([null,null,null]);
      setStatus("");
    }
    setLoading(false);
  }, [input, mode, gender, sys1, cfg, label1, friendName]);

  const genderBtns = [["female","👩 女性"],["male","👨 男性"],["other","🌈 その他"]];
  const genderColors = { female:["#FBEAF0","#993556","#ED93B1"], male:["#E6F1FB","#185FA5","#85B7EB"], other:["#EEEDFE","#3C3489","#AFA9EC"] };

  return (
    <div style={{ fontFamily:"-apple-system,BlinkMacSystemFont,'Hiragino Sans','Yu Gothic UI',sans-serif", padding:"0.75rem", maxWidth:700, margin:"0 auto", color:"#1a1a1a" }}>
      <div style={{ textAlign:"center", marginBottom:"1rem" }}>
        <h1 style={{ fontSize:22, fontWeight:700, marginBottom:4 }}>💘 ΔJudge 恋愛相談</h1>
        <p style={{ fontSize:13, color:"#666" }}>三人が三角審査であなたの恋を診断</p>
      </div>

      {/* モード切り替え */}
      <div style={{ display:"flex", border:"1.5px solid #1a1a1a", borderRadius:12, overflow:"hidden", marginBottom:"1rem" }}>
        {[["A","💃 案A｜オネエ・占い師・友人"],["B","🎭 案B｜キャバ嬢／ホスト・占い師・友人 ＋ オネエ最終宣告"]].map(([m,label])=>(
          <button key={m} onClick={()=>setMode(m)} style={{ flex:1, padding:"9px 6px", fontSize:12, fontWeight:600, cursor:"pointer", border:"none", background:mode===m?"#1a1a1a":"transparent", color:mode===m?"#fff":"#888", lineHeight:1.4, transition:"all .2s" }}>{label}</button>
        ))}
      </div>

      {/* バッジ */}
      <div style={{ display:"flex", gap:6, justifyContent:"center", marginBottom:"1rem", flexWrap:"wrap" }}>
        {badgeTexts.map((t,i) => <Badge key={i} color={Array.isArray(badgeColors)?badgeColors[i]:badgeColors[i]} text={t} />)}
      </div>

      {/* 入力 */}
      <div style={{ background:"#fff", borderRadius:14, padding:"1rem", marginBottom:"1rem", boxShadow:"0 1px 6px rgba(0,0,0,.08)" }}>
        <div style={{ fontSize:12, color:"#666", marginBottom:5 }}>あなたの性別</div>
        <div style={{ display:"flex", gap:8, marginBottom:"0.8rem" }}>
          {genderBtns.map(([g,label])=>{
            const sel = gender===g;
            const [bg,fg,bc] = sel ? genderColors[g] : ["#fafafa","#666","#e0e0e0"];
            return <button key={g} onClick={()=>setGender(g)} style={{ flex:1, padding:"10px 0", borderRadius:12, fontSize:13, cursor:"pointer", border:`1.5px solid ${bc}`, background:bg, color:fg, fontWeight:sel?600:400, transition:"all .15s" }}>{label}</button>;
          })}
        </div>
        <div style={{ fontSize:12, color:"#666", marginBottom:5 }}>お悩みを書いてね</div>
        <textarea value={input} onChange={e=>setInput(e.target.value)} placeholder="例：職場の先輩が気になるんだけど脈ありかな…？" style={{ width:"100%", minHeight:90, resize:"vertical", fontSize:14, padding:"10px", border:"1.5px solid #e0e0e0", borderRadius:12, background:"#fafafa", lineHeight:1.6, fontFamily:"inherit", color:"#1a1a1a" }} />
        <button onClick={run} disabled={loading} style={{ width:"100%", padding:"13px", border:"none", borderRadius:12, background:"#1a1a1a", color:"#fff", fontSize:16, fontWeight:700, cursor:loading?"not-allowed":"pointer", marginTop:"0.8rem", opacity:loading?0.5:1 }}>
          {loading ? "💭 相談中..." : "💘 相談する"}
        </button>
      </div>

      {/* 結果 */}
      {(resps || loading) && (
        <div>
          <div style={{ fontSize:12, color:"#888", textAlign:"center", marginBottom:8, minHeight:18 }}>{status}</div>
          <div style={{ display:"flex", gap:6, justifyContent:"center", marginBottom:"1rem" }}>
            {phase.map((s,i)=><PhaseDot key={i} state={s} />)}
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:"1rem" }}>
            {[
              { id:"a", emoji:card1.emoji, name:card1.name, role:card1.role, bg:card1.bg, dot:dot1, text:resps?.a },
              { id:"u", emoji:"🔮", name:"占い師・数子先生", role:"六星占術の権威", bg:"#EEEDFE", dot:"purple", text:resps?.u },
              { id:"f", emoji:"🙂", name:friendName, role:"常識派・冷静分析", bg:"#E1F5EE", dot:"teal", text:resps?.f }
            ].map(card=>(
              <div key={card.id} style={{ background:"#fff", borderRadius:12, padding:"0.8rem", boxShadow:"0 1px 4px rgba(0,0,0,.08)" }}>
                <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:8, paddingBottom:8, borderBottom:"0.5px solid #f0f0f0" }}>
                  <div style={{ width:34, height:34, borderRadius:"50%", background:card.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:17, flexShrink:0 }}>{card.emoji}</div>
                  <div>
                    <div style={{ fontSize:12, fontWeight:700 }}>{card.name}</div>
                    <div style={{ fontSize:10, color:"#888", marginTop:1 }}>{card.role}</div>
                  </div>
                </div>
                <div style={{ fontSize:12, lineHeight:1.75, color:"#333" }}>
                  {card.text ? card.text : <LoadingDots color={card.dot} />}
                </div>
              </div>
            ))}
          </div>

          {error && <div style={{ fontSize:12, color:"#A32D2D", background:"#fff0f0", borderRadius:10, padding:"0.8rem", marginBottom:"1rem" }}>{error}</div>}

          {/* 案A: ΔJudge統合 */}
          {summary && (
            <div style={{ background:"#fff", borderLeft:"3px solid #D4537E", borderRadius:12, padding:"1rem", marginBottom:"1rem", boxShadow:"0 1px 4px rgba(0,0,0,.08)" }}>
              <div style={{ fontSize:12, fontWeight:700, color:"#888", marginBottom:6 }}>💬 ΔJudge 統合アドバイス</div>
              <div style={{ fontSize:13, lineHeight:1.8 }}>{summary}</div>
            </div>
          )}

          {/* 案B: オネエ最終宣告 */}
          {oneeResp && (
            <div style={{ background:"linear-gradient(135deg,#fff8f0,#fff0f5)", border:"1.5px solid #F9C4D8", borderRadius:14, padding:"1rem", marginBottom:"1rem" }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10, paddingBottom:10, borderBottom:"1px solid #F9C4D8" }}>
                <div style={{ width:44, height:44, borderRadius:"50%", background:"linear-gradient(135deg,#FFD6E7,#E8D5FF)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>💃</div>
                <div>
                  <div style={{ fontSize:14, fontWeight:700 }}>オネエ・マリア 最終宣告</div>
                  <div style={{ fontSize:11, color:"#C0527A", fontWeight:600, marginTop:2 }}>✨ 全部聞いた上でアタシが答えを出してあげる ✨</div>
                </div>
              </div>
              <div style={{ fontSize:13, lineHeight:1.9, color:"#2a1a1a" }}>{oneeResp}</div>
            </div>
          )}

          {auditLog && (
            <>
              <div onClick={()=>setShowAudit(v=>!v)} style={{ fontSize:11, color:"#aaa", cursor:"pointer", textAlign:"center", padding:"8px", borderRadius:8, marginBottom:4 }}>
                {showAudit ? "▼ 三角審査ログを閉じる" : "▶ 三角審査ログを見る"}
              </div>
              {showAudit && (
                <div style={{ fontSize:11, color:"#666", padding:10, background:"#f8f8f8", borderRadius:10, lineHeight:1.9, marginBottom:"1rem" }}>
                  <b>【Phase 2 交差審査ログ】</b><br/><br/>
                  {auditLog.label1}：{auditLog.a}<br/><br/>
                  🔮 数子先生：{auditLog.u}<br/><br/>
                  🙂 {auditLog.friendName}：{auditLog.f}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
