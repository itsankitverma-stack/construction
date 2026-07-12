"use client";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Bot, ChevronLeft, ShieldCheck, Crown, Star } from "lucide-react";

const QUESTIONS = [
  { key: "plotSize", label: "What's your plot size?", type: "number", suffix: "Gaj", placeholder: "e.g. 200" },
  { key: "floors", label: "How many floors are you planning?", type: "select", options: ["Ground only", "G+1", "G+2", "G+3"] },
  { key: "quality", label: "What construction quality do you want?", type: "select", options: ["Standard", "Premium", "Luxury"] },
  { key: "style", label: "Modern or traditional style?", type: "select", options: ["Modern", "Traditional"] },
  { key: "parking", label: "Do you need dedicated parking space?", type: "select", options: ["Yes", "No"] },
  { key: "familySize", label: "How many family members will live here?", type: "number", placeholder: "e.g. 5" },
  { key: "vastu", label: "Should the design follow Vastu principles?", type: "select", options: ["Yes", "No", "Not sure"] },
];

const RATE_BY_QUALITY = { Standard: 1650, Premium: 2100, Luxury: 2900 };
const FLOOR_MULT = { "Ground only": 1, "G+1": 2, "G+2": 3, "G+3": 4 };

function tipFor(key, value) {
  if (key === "quality" && value === "Luxury") return "Luxury builds usually add 15-20% for imported fittings and false ceiling work — I'll factor that in.";
  if (key === "quality" && value === "Standard") return "Good choice for controlling cost — standard quality with BIS-certified materials still holds up well for 30+ years.";
  if (key === "parking" && value === "Yes") return "Noted — I'll flag architects who plan setback and ramp access properly.";
  if (key === "familySize" && Number(value) >= 6) return "With a bigger family, I'll suggest at least one extra common area in the layout.";
  if (key === "vastu" && value === "Yes") return "I'll prioritize architects experienced in Vastu-compliant layouts in your recommendations.";
  if (key === "floors" && (value === "G+2" || value === "G+3")) return "Multi-floor builds need stronger foundation work — that's built into the estimate.";
  return null;
}

function BusinessCard({ b }) {
  return (
    <div className="rounded-xl border border-border bg-white p-4">
      <div className="flex items-start justify-between mb-1">
        <div className="font-medium text-blueprint text-sm leading-tight">{b.name}</div>
        {b.verified && <ShieldCheck size={14} className="text-success shrink-0 ml-2" />}
      </div>
      <div className="text-xs text-steel mb-1">{b.subcategory} · {b.location}</div>
      <div className="flex items-center gap-1 text-xs">
        <Star size={11} className="fill-rebar text-rebar" />
        <span className="font-mono">{b.rating}</span>
        {b.premium && (
          <span className="ml-2 px-1.5 py-0.5 bg-[#FDF0E8] text-rebar rounded text-[10px] font-medium flex items-center gap-0.5">
            <Crown size={9} />Premium
          </span>
        )}
      </div>
    </div>
  );
}

export default function AIConsultantPage() {
  const supabase = createClient();
  const [businesses, setBusinesses] = useState([]);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [current, setCurrent] = useState("");
  const [transcript, setTranscript] = useState([
    { sender: "bot", text: "Hi, I'm your AI Construction Consultant. Answer a few quick questions and I'll put together a real estimate, timeline, and the right people to call." },
  ]);
  const scrollRef = useRef(null);

  useEffect(() => {
    supabase.from("businesses").select("*").eq("status", "active").then(({ data }) => setBusinesses(data || []));
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [transcript, step]);

  const q = QUESTIONS[step];

  const next = () => {
    if (!current) return;
    const updated = { ...answers, [q.key]: current };
    setAnswers(updated);

    const newMsgs = [...transcript, { sender: "bot", text: q.label }, { sender: "user", text: `${current}${q.suffix ? " " + q.suffix : ""}` }];
    const tip = tipFor(q.key, current);
    if (tip) newMsgs.push({ sender: "bot", text: tip });

    setTranscript(newMsgs);
    setCurrent("");

    if (step + 1 < QUESTIONS.length) {
      setStep(step + 1);
    } else {
      computeResult(updated, newMsgs);
    }
  };

  const back = () => {
    if (step === 0) return;
    setCurrent(answers[QUESTIONS[step - 1].key] || "");
    setStep(step - 1);
  };

  const computeResult = (a, msgs) => {
    const plotSqft = Number(a.plotSize) * 9;
    const floorMult = FLOOR_MULT[a.floors] || 1;
    const builtup = Math.round(plotSqft * 0.65 * floorMult);
    const rate = RATE_BY_QUALITY[a.quality] || 1650;
    const midCost = builtup * rate;
    const lowCost = Math.round(midCost * 0.9);
    const highCost = Math.round(midCost * 1.12);
    const breakdown = {
      material: Math.round(midCost * 0.55),
      labour: Math.round(midCost * 0.25),
      finishing: Math.round(midCost * 0.2),
    };
    const timelineMonths = Math.max(6, Math.round(floorMult * 4.5)) + (a.quality === "Luxury" ? 2 : 0);

    let summary = `Based on your ${a.plotSize} Gaj plot with ${a.floors}, here's a realistic picture: about ${builtup.toLocaleString("en-IN")} sqft built-up, roughly ${timelineMonths} months to complete.`;
    if (a.parking === "Yes") summary += " I've kept parking + setback space in mind for the layout.";
    if (a.vastu === "Yes") summary += " Vastu-aligned layout will be prioritized with your architect.";

    setTranscript([...msgs, { sender: "bot", text: summary }]);
    setResult({ builtup, lowCost, highCost, breakdown, timelineMonths });
  };

  const restart = () => {
    setStep(0);
    setAnswers({});
    setResult(null);
    setCurrent("");
    setTranscript([{ sender: "bot", text: "Let's start a fresh estimate. Answer a few quick questions." }]);
  };

  if (result) {
    const recommended = {
      Architect: businesses.filter((b) => b.category === "Architect").slice(0, 2),
      Contractor: businesses.filter((b) => b.category === "Contractor").slice(0, 2),
      Dealer: businesses.filter((b) => b.category === "Dealer").slice(0, 2),
    };
    return (
      <div className="space-y-5">
        <div className="rounded-xl bg-blueprint text-white p-6">
          <div className="text-xs text-steel mb-1 font-mono uppercase tracking-wide">Estimate Range</div>
          <div className="text-3xl font-semibold mb-1">₹{result.lowCost.toLocaleString("en-IN")} – ₹{result.highCost.toLocaleString("en-IN")}</div>
          <div className="text-sm text-steel">for approx. {result.builtup.toLocaleString("en-IN")} sqft built-up · {result.timelineMonths} months</div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border border-border bg-white p-4">
            <div className="text-xs text-steel">Material</div>
            <div className="font-mono font-semibold text-blueprint">₹{result.breakdown.material.toLocaleString("en-IN")}</div>
          </div>
          <div className="rounded-lg border border-border bg-white p-4">
            <div className="text-xs text-steel">Labour</div>
            <div className="font-mono font-semibold text-blueprint">₹{result.breakdown.labour.toLocaleString("en-IN")}</div>
          </div>
          <div className="rounded-lg border border-border bg-white p-4">
            <div className="text-xs text-steel">Finishing</div>
            <div className="font-mono font-semibold text-blueprint">₹{result.breakdown.finishing.toLocaleString("en-IN")}</div>
          </div>
        </div>
        {Object.entries(recommended).map(([cat, list]) => list.length > 0 && (
          <div key={cat}>
            <h3 className="font-medium text-blueprint mb-2 text-sm">Recommended {cat}s for your project</h3>
            <div className="grid md:grid-cols-2 gap-3">
              {list.map((b) => <BusinessCard key={b.id} b={b} />)}
            </div>
          </div>
        ))}
        <button onClick={restart} className="w-full py-3 rounded-lg border border-border text-blueprint font-medium text-sm">
          Start a new estimate
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="flex gap-1 mb-4">
        {QUESTIONS.map((_, i) => <div key={i} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-rebar" : "bg-[#E8E3D8]"}`} />)}
      </div>

      <div ref={scrollRef} className="rounded-xl border border-border bg-white p-4 mb-3 max-h-64 overflow-y-auto space-y-2">
        {transcript.map((m, i) => (
          <div key={i} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${m.sender === "user" ? "bg-blueprint text-white rounded-br-sm" : "bg-concrete text-blueprint rounded-bl-sm"}`}>
              {m.sender === "bot" && <Bot size={12} className="inline mr-1.5 -mt-0.5 text-rebar" />}
              {m.text}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-white p-6">
        <div className="flex items-center gap-2 mb-4 text-steel text-xs font-mono">
          QUESTION {step + 1} OF {QUESTIONS.length}
        </div>
        <div className="font-medium text-blueprint mb-4 text-lg">{q.label}</div>
        {q.type === "number" ? (
          <div className="relative">
            <input
              autoFocus
              type="number"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              placeholder={q.placeholder}
              className="w-full px-3 py-3 rounded-lg border border-border focus:outline-none focus:border-rebar"
            />
            {q.suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-steel">{q.suffix}</span>}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {q.options.map((opt) => (
              <button
                key={opt}
                onClick={() => setCurrent(opt)}
                className={`py-2.5 rounded-lg border text-sm font-medium ${current === opt ? "bg-blueprint text-white border-blueprint" : "border-border text-blueprint"}`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
        <div className="flex gap-2 mt-6">
          {step > 0 && (
            <button onClick={back} className="px-4 py-2.5 rounded-lg border border-border text-blueprint">
              <ChevronLeft size={16} />
            </button>
          )}
          <button onClick={next} disabled={!current} className="flex-1 py-2.5 rounded-lg bg-rebar text-white font-medium disabled:opacity-40">
            {step + 1 === QUESTIONS.length ? "Get My Estimate" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
