"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { paipan, PaipanResult } from "@/lib/paipan";
import { Copy, Check, RefreshCw, Cpu, Share2, User, HelpCircle } from "lucide-react"; 
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// --- 样式复原：精细的动画图标 ---
const LoadingIcon = () => (
  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

// --- 样式复原：铜钱的高级质感 (带乾隆通宝字样与amber配色) ---
const Coin = ({ side, isShaking }: { side: number; isShaking: boolean }) => (
  <motion.div
    className={`w-20 h-20 rounded-full border-4 flex items-center justify-center shadow-xl relative 
      ${side === 3 ? "bg-amber-50 border-amber-600 ring-2 ring-amber-100" : "bg-slate-800 border-slate-600 ring-2 ring-slate-400"}`}
    animate={isShaking ? { rotateY: [0, 1080], rotateX: [0, 360], y: [0, -50, 0], scale: [1, 1.1, 1] } : {}}
    transition={{ duration: 0.8, repeat: isShaking ? Infinity : 0 }}
  >
    <div className={`w-8 h-8 border-2 ${side === 3 ? "border-amber-700 opacity-60" : "border-slate-400 opacity-60"} rotate-45`} />
    <span className={`absolute text-2xl font-bold font-serif ${side === 3 ? "text-amber-800" : "text-slate-200"}`}>{side === 3 ? "乾隆" : ""}</span>
  </motion.div>
);

export default function ShakeBoard() {
  const [step, setStep] = useState<0 | 1 | 2>(0); 
  const [question, setQuestion] = useState("");
  const [gender, setGender] = useState<"男" | "女">("男");
  const [yaoStack, setYaoStack] = useState<{index:number, value:number}[]>([]);
  const [isShaking, setIsShaking] = useState(false);
  const [result, setResult] = useState<PaipanResult | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  // 为了动画显示用的临时硬币状态，默认为正面(3)
  const [displayCoins, setDisplayCoins] = useState<[number, number, number]>([3, 3, 3]);

  const handleAnalyze = () => {
    const res = paipan(yaoStack.map(y => y.value)); 
    setResult(res);
    setStep(2);
  };

  const handleAskAI = async () => {
    if (!result) return;
    setIsLoadingAI(true);
    try {
      const res = await fetch('/api/chat', { method: 'POST', body: JSON.stringify({...result, question, gender}) });
      const data = await res.json();
      setAiAnalysis(data.result);
    } catch (e) { alert("AI 审计链路中断"); }
    finally { setIsLoadingAI(false); }
  };
  
  const handleReset = () => {
    setStep(0);
    setQuestion("");
    setYaoStack([]);
    setResult(null);
    setAiAnalysis("");
  };

  const handleShakeClick = () => {
    setIsShaking(true);
    setTimeout(() => {
        // 1. 生成三个随机硬币 (2=背, 3=面)
        // 这里的类型很简单：就是数字，TypeScript 不会再报错了
        const c1 = Math.random() > 0.5 ? 3 : 2;
        const c2 = Math.random() > 0.5 ? 3 : 2;
        const c3 = Math.random() > 0.5 ? 3 : 2;
        
        // 2. 更新用于显示的硬币状态
        setDisplayCoins([c1, c2, c3]);

        // 3. 计算总值 (6, 7, 8, 9)
        // 关键修复：不再使用 reduce，直接相加，避开类型推断陷阱
        const val = c1 + c2 + c3;

        setYaoStack(prev => [...prev, { index: prev.length + 1, value: val }]);
        setIsShaking(false);
    }, 800);
  };

  return (
    // --- 样式复原：主容器的阴影、圆角、背景色 ---
    <div className="flex flex-col items-center w-full max-w-xl p-8 bg-[#fafaf9] rounded-2xl shadow-2xl border border-stone-200 min-h-[700px] transition-all duration-500">
      
      {/* 阶段 0: 输入信息 */}
      {step === 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="w-full space-y-10 pt-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-serif font-bold text-stone-900 tracking-wider">诚心求测</h2>
            <div className="w-16 h-1 bg-red-800 mx-auto rounded-full opacity-80"></div>
            <p className="text-stone-500 text-xs font-mono tracking-widest pt-2">SYSTEM AUDIT PROTOCOL</p>
          </div>
          
          <div className="space-y-6">
            <div className="relative group">
              <label className="flex items-center gap-2 text-sm font-bold text-stone-800 mb-3 ml-1">
                <HelpCircle size={16} className="text-red-800"/> 所测何事
              </label>
              <textarea 
                value={question} 
                onChange={(e)=>setQuestion(e.target.value)} 
                className="w-full p-5 border-2 border-stone-200 rounded-xl outline-none focus:border-red-800 focus:ring-1 focus:ring-red-800 transition-all bg-white min-h-[140px] text-stone-800 shadow-inner text-base resize-none font-serif leading-relaxed" 
                placeholder="凡占卦者，必先诚心默祷。&#10;请简述背景与疑惑..." 
              />
            </div>
            
            <div className="space-y-3">
               <label className="flex items-center gap-2 text-sm font-bold text-stone-800 ml-1">
                <User size={16} className="text-red-800"/> 占者性别
              </label>
              <div className="flex gap-4">
                {["男", "女"].map((g) => (
                  <button key={g} onClick={()=>setGender(g as any)} className={`flex-1 py-4 rounded-xl border-2 font-bold transition-all duration-300 ${gender === g ? 'bg-stone-800 text-amber-50 border-stone-800 shadow-lg scale-105' : 'bg-white text-stone-400 border-stone-200 hover:border-stone-400'}`}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>
          
          <button 
            onClick={()=>{ if(question) setStep(1); else alert("请录入占事"); }} 
            className="w-full py-5 bg-gradient-to-r from-red-900 to-red-800 text-white rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all active:scale-95"
          >
            开启排盘系统
          </button>
        </motion.div>
      )}

      {/* 阶段 1: 摇卦 */}
      {step === 1 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full flex flex-col items-center pt-8">
          <div className="w-full flex justify-between items-center mb-16 border-b-2 border-stone-100 pb-4">
            <span className="text-2xl text-stone-800 font-serif font-bold tracking-widest">第 <span className="text-red-800 text-3xl mx-1">{yaoStack.length + 1}</span> 爻</span>
            <span className="text-xs font-mono bg-stone-200 text-stone-600 px-3 py-1 rounded-full">{yaoStack.length} / 6 COMPLETE</span>
          </div>
          
          <div className="h-48 flex gap-6 items-center justify-center mb-16 perspective-1000">
            {/* 使用随机生成的硬币状态来显示，如果是第一次还没摇，显示随机的或者默认背面 */}
            <Coin side={isShaking ? (Math.random() > 0.5 ? 3 : 2) : displayCoins[0]} isShaking={isShaking} />
            <Coin side={isShaking ? (Math.random() > 0.5 ? 3 : 2) : displayCoins[1]} isShaking={isShaking} />
            <Coin side={isShaking ? (Math.random() > 0.5 ? 3 : 2) : displayCoins[2]} isShaking={isShaking} />
          </div>
          
          <button 
            onClick={handleShakeClick}
            disabled={isShaking || yaoStack.length >= 6} 
            className={`w-full py-5 rounded-xl font-bold text-lg transition-all shadow-lg ${isShaking ? 'bg-stone-200 text-stone-400 shadow-none cursor-not-allowed' : 'bg-stone-800 text-amber-50 hover:bg-stone-900 hover:shadow-xl'}`}
          >
            {isShaking ? "感应天机..." : "摇 卦"}
          </button>

          {yaoStack.length === 6 && (
            <motion.button 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              onClick={handleAnalyze} 
              className="w-full py-5 mt-4 bg-gradient-to-r from-indigo-900 to-indigo-800 text-white rounded-xl font-bold shadow-xl hover:shadow-indigo-200/50 transition-all"
            >
              生成审计报告
            </motion.button>
          )}
        </motion.div>
      )}

      {/* 阶段 2: 结果展示 */}
      {step === 2 && result && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full space-y-6 overflow-y-auto max-h-[85vh] pr-2 custom-scrollbar">
          {/* 顶部元数据 */}
          <div className="flex justify-between items-center text-xs font-mono bg-stone-100 p-3 rounded-lg border border-stone-200">
            <span className="text-stone-500">{result.date}</span>
            <span className="text-red-700 font-bold px-2 py-0.5 bg-red-50 rounded border border-red-100">空亡：{result.xunkong}</span>
          </div>

          {/* 双卦显示区 - 样式复原 */}
          <div className={`grid ${result.has_change ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'} gap-4`}>
             {/* 本卦 */}
             <div className="bg-white p-4 rounded-xl border-2 border-stone-100 shadow-sm">
                <div className="text-sm font-bold text-center mb-4 bg-stone-800 text-amber-50 py-1.5 rounded-lg font-serif tracking-widest shadow">{result.ben_name}</div>
                <div className="space-y-2">
                  {[...result.lines].reverse().map((line, i)=>(
                    <div key={i} className="flex items-center justify-between text-xs h-6 relative group">
                      <span className="text-stone-400 font-serif w-5 scale-90">{line.shen[0]}</span>
                      
                      {/* 伏神浮窗 */}
                      {line.fushen && <span className="absolute -left-2 text-[8px] bg-stone-200 px-1 rounded text-stone-500 opacity-0 group-hover:opacity-100 transition-opacity">伏{line.fushen}</span>}
                      
                      <span className={`text-base ${line.ben_is_yang ? "text-red-900" : "text-stone-800"}`}>{line.ben_is_yang ? "▅▅▅▅▅" : "▅▅　▅▅"}</span>
                      <span className="w-12 text-right text-stone-600 scale-90 font-mono">{line.ben_text.slice(0,3)}</span>
                      <span className="text-red-600 font-bold w-4 text-center">{line.shiying}</span>
                      <span className="w-4 text-center text-stone-400">{line.is_move ? "○" : ""}</span>
                    </div>
                  ))}
                </div>
             </div>

             {/* 变卦 */}
             {result.has_change && (
                <div className="bg-stone-50 p-4 rounded-xl border-2 border-stone-100 shadow-inner opacity-90">
                   <div className="text-sm font-bold text-center mb-4 bg-stone-200 text-stone-600 py-1.5 rounded-lg font-serif tracking-widest">{result.bian_name}</div>
                   <div className="space-y-2">
                    {[...result.lines].reverse().map((line, i)=>(
                      <div key={i} className="flex items-center justify-center text-xs h-6">
                        <span className={`text-base mr-3 ${line.bian_is_yang ? "text-stone-600" : "text-stone-600"}`}>{line.bian_is_yang ? "▅▅▅▅▅" : "▅▅　▅▅"}</span>
                        <span className="text-stone-500 scale-90 font-mono">{line.bian_text.slice(0,3)}</span>
                      </div>
                    ))}
                   </div>
                </div>
             )}
          </div>

          {/* 信息汇总卡片 */}
          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm space-y-2">
             <div className="flex gap-2 text-xs">
                <span className="bg-stone-100 text-stone-500 px-2 py-1 rounded">占事</span>
                <span className="font-bold text-stone-800 flex-1">{question}</span>
             </div>
             <div className="flex gap-2 text-xs border-t border-stone-100 pt-2">
                <span className="bg-stone-100 text-stone-500 px-2 py-1 rounded">信息</span>
                <span className="text-stone-600 flex-1 flex items-center gap-2">
                   <User size={10}/> {gender} <span className="text-stone-300">|</span> 
                   <span className="text-red-800 font-bold">{result.shi_yao_liuqin}持世</span>
                </span>
             </div>
          </div>

          {/* AI 按钮与结果 */}
          {!aiAnalysis ? (
            <button 
              onClick={handleAskAI} 
              disabled={isLoadingAI} 
              className="w-full py-4 bg-gradient-to-r from-indigo-900 to-indigo-800 text-white rounded-xl font-bold shadow-lg hover:shadow-indigo-200/50 flex justify-center items-center gap-3 transition-all"
            >
              {isLoadingAI ? <LoadingIcon /> : <><Cpu size={18}/> 启动《古筮真诠》深度审计</>}
            </button>
          ) : (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-left bg-white p-6 rounded-xl border-l-4 border-indigo-900 shadow-lg relative overflow-hidden">
               <div className="absolute -right-6 -top-6 text-indigo-50 opacity-20"><Cpu size={120} strokeWidth={0.5}/></div>
               
               <div className="flex items-center gap-2 mb-4 border-b border-indigo-100 pb-3">
                 <Cpu size={18} className="text-indigo-900"/>
                 <h3 className="font-serif font-bold text-indigo-900">逻辑审计报告</h3>
               </div>

               {/* Markdown 渲染容器 */}
               <div className="prose prose-stone prose-sm max-w-none custom-markdown">
                 <ReactMarkdown remarkPlugins={[remarkGfm]}>{aiAnalysis}</ReactMarkdown>
               </div>
            </motion.div>
          )}

          {/* 底部功能条 */}
          <div className="flex gap-3 pt-2">
            <button onClick={handleReset} className="flex-1 py-3 text-xs border border-stone-200 rounded-lg text-stone-500 flex justify-center items-center gap-2 hover:bg-stone-50 hover:text-stone-800 transition-all font-bold">
                <RefreshCw size={14}/> 再起一课
            </button>
            <button onClick={()=>alert("请手动截图分享")} className="flex-1 py-3 text-xs border border-stone-200 rounded-lg text-stone-500 flex justify-center items-center gap-2 hover:bg-stone-50 hover:text-stone-800 transition-all font-bold">
                <Share2 size={14}/> 保存报告
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}