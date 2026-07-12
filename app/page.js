import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Bot, Building2, TrendingUp, TrendingDown, Minus, ChevronRight } from "lucide-react";

function Trend({ current, previous }) {
  const diff = current - previous;
  if (diff > 0) return <span className="flex items-center gap-1 text-rebar text-xs font-mono"><TrendingUp size={13} />+{diff}</span>;
  if (diff < 0) return <span className="flex items-center gap-1 text-success text-xs font-mono"><TrendingDown size={13} />{diff}</span>;
  return <span className="flex items-center gap-1 text-steel text-xs font-mono"><Minus size={13} />0</span>;
}

function BlueprintHero() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#2A4A6B] bg-blueprint">
      <div
        className="absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage: "linear-gradient(#4A6FA0 1px, transparent 1px), linear-gradient(90deg, #4A6FA0 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div className="relative px-8 py-14 md:px-16 md:py-20 flex flex-col items-center text-center">
        <span className="font-mono text-xs tracking-widest text-rebar mb-6 uppercase">Foundation to Rooftop</span>
        <svg viewBox="0 0 320 200" className="w-64 md:w-80 mb-8" fill="none">
          <rect x="60" y="150" width="200" height="8" className="bp-part" style={{ stroke: "#F3F6F9", strokeWidth: 2, animationDelay: "0.1s" }} />
          <line x1="70" y1="150" x2="70" y2="90" className="bp-part" style={{ stroke: "#F3F6F9", strokeWidth: 2, animationDelay: "0.5s" }} />
          <line x1="250" y1="150" x2="250" y2="90" className="bp-part" style={{ stroke: "#F3F6F9", strokeWidth: 2, animationDelay: "0.6s" }} />
          <line x1="120" y1="150" x2="120" y2="90" className="bp-part" style={{ stroke: "#F3F6F9", strokeWidth: 2, animationDelay: "0.7s" }} />
          <line x1="200" y1="150" x2="200" y2="90" className="bp-part" style={{ stroke: "#F3F6F9", strokeWidth: 2, animationDelay: "0.8s" }} />
          <rect x="70" y="90" width="180" height="60" className="bp-part" style={{ stroke: "#F3F6F9", strokeWidth: 2, animationDelay: "1.1s" }} />
          <polygon points="60,90 160,40 260,90" className="bp-part" style={{ stroke: "#E8622C", strokeWidth: 2.5, animationDelay: "1.6s" }} />
          <rect x="150" y="115" width="24" height="35" className="bp-part" style={{ stroke: "#F3F6F9", strokeWidth: 1.5, animationDelay: "2s" }} />
          <rect x="95" y="105" width="20" height="20" className="bp-part" style={{ stroke: "#F3F6F9", strokeWidth: 1.5, animationDelay: "2.1s" }} />
          <rect x="205" y="105" width="20" height="20" className="bp-part" style={{ stroke: "#F3F6F9", strokeWidth: 1.5, animationDelay: "2.2s" }} />
        </svg>
        <h1 className="text-3xl md:text-5xl font-semibold text-[#F3F6F9] mb-3 tracking-tight font-display">
          Every Great Home Starts Here.
        </h1>
        <p className="text-steel max-w-md mb-8">
          One platform for dealers, contractors, architects, material prices, and everything construction needs.
        </p>
        <div className="flex gap-3 flex-wrap justify-center">
          <Link href="/ai-consultant" className="px-6 py-3 bg-rebar text-white rounded-lg font-medium hover:bg-[#d1551f] transition-colors">
            Talk to AI Consultant
          </Link>
          <Link href="/directory" className="px-6 py-3 border border-[#4A6FA0] text-[#F3F6F9] rounded-lg font-medium hover:bg-[#16385c] transition-colors">
            Browse Directory
          </Link>
        </div>
      </div>
    </div>
  );
}

export default async function HomePage() {
  const supabase = createClient();

  const { data: materials } = await supabase.from("materials").select("*").order("category");
  const { data: businesses } = await supabase.from("businesses").select("*").eq("status", "active");

  const featured = (businesses || []).filter((b) => b.premium).slice(0, 3);
  const categories = ["Dealer", "Contractor", "Architect"];

  return (
    <div className="space-y-8">
      <BlueprintHero />

      <div className="rounded-xl border border-border bg-white overflow-hidden">
        <div className="px-5 py-3 border-b border-[#E8E3D8] flex items-center justify-between">
          <h2 className="font-semibold text-blueprint">Today&apos;s Material Prices</h2>
          <Link href="/inventory" className="text-xs text-rebar font-medium flex items-center">
            See all <ChevronRight size={14} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <div className="flex gap-0 min-w-max">
            {(materials || []).slice(0, 6).map((m) => (
              <div key={m.id} className="px-5 py-4 border-r border-[#E8E3D8] min-w-[150px]">
                <div className="text-xs text-steel mb-1">{m.name}</div>
                <div className="font-mono text-lg text-blueprint font-semibold">₹{m.price}</div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[10px] text-steel">/{m.unit}</span>
                  <Trend current={m.price} previous={m.previous_price} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {categories.map((cat) => (
          <Link key={cat} href="/directory" className="rounded-xl border border-border bg-white p-5 text-left hover:border-rebar transition-colors">
            <Building2 size={20} className="text-rebar mb-3" />
            <div className="font-medium text-blueprint">{cat}s</div>
            <div className="text-xs text-steel mt-1">
              {(businesses || []).filter((b) => b.category === cat).length} listed
            </div>
          </Link>
        ))}
      </div>

      {featured.length > 0 && (
        <div>
          <h2 className="font-semibold text-blueprint mb-3">Featured Businesses</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {featured.map((b) => (
              <Link key={b.id} href="/directory" className="rounded-xl border border-border bg-white p-5 hover:shadow-md transition-shadow">
                <div className="font-medium text-blueprint leading-tight mb-2">{b.name}</div>
                <div className="text-xs text-steel">{b.subcategory} · {b.location}</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <Link href="/ai-consultant" className="w-full rounded-xl bg-blueprint text-white p-6 flex items-center justify-between hover:bg-[#0c2340] transition-colors">
        <div className="text-left">
          <div className="font-semibold mb-1">Not sure where to start?</div>
          <div className="text-sm text-steel">Tell the AI Consultant your plot size and get a full estimate in minutes.</div>
        </div>
        <Bot size={28} className="text-rebar shrink-0 ml-4" />
      </Link>
    </div>
  );
}
