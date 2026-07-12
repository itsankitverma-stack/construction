"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Search, MapPin, Phone, MessageCircle, Star, ShieldCheck, Crown, X } from "lucide-react";

const CATEGORIES = ["Dealer", "Contractor", "Architect"];

function BusinessCard({ b, onOpen }) {
  return (
    <button onClick={onOpen} className="rounded-xl border border-border bg-white p-5 text-left hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <div className="font-medium text-blueprint leading-tight">{b.name}</div>
        {b.verified && <ShieldCheck size={16} className="text-success shrink-0 ml-2" />}
      </div>
      <div className="text-xs text-steel mb-2">{b.subcategory} · {b.location}</div>
      <div className="flex items-center gap-1 text-xs">
        <Star size={12} className="fill-rebar text-rebar" />
        <span className="font-mono">{b.rating}</span>
        {b.premium && (
          <span className="ml-2 px-1.5 py-0.5 bg-[#FDF0E8] text-rebar rounded text-[10px] font-medium flex items-center gap-0.5">
            <Crown size={10} />Premium
          </span>
        )}
      </div>
    </button>
  );
}

function BusinessModal({ business, onClose }) {
  const supabase = createClient();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const submit = async () => {
    setSending(true);
    await supabase.from("leads").insert({
      type: "business",
      business_id: business.id,
      business_name: business.name,
      name,
      phone,
      message,
    });
    setSending(false);
    setSent(true);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-0 md:p-4" onClick={onClose}>
      <div className="bg-white rounded-t-2xl md:rounded-2xl w-full md:max-w-md max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-5 border-b border-[#E8E3D8] flex items-start justify-between">
          <div>
            <div className="font-semibold text-blueprint text-lg">{business.name}</div>
            <div className="text-xs text-steel flex items-center gap-1 mt-1"><MapPin size={12} />{business.location}</div>
          </div>
          <button onClick={onClose}><X size={20} className="text-steel" /></button>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-sm text-blueprint">{business.description}</p>
          <div className="flex gap-2">
            <a href={`tel:${business.phone}`} className="flex-1 py-2.5 rounded-lg border border-border text-center text-sm font-medium text-blueprint flex items-center justify-center gap-2">
              <Phone size={14} />Call
            </a>
            <a href={`https://wa.me/91${business.whatsapp}`} target="_blank" rel="noreferrer" className="flex-1 py-2.5 rounded-lg bg-success text-white text-center text-sm font-medium flex items-center justify-center gap-2">
              <MessageCircle size={14} />WhatsApp
            </a>
          </div>
          {!sent ? (
            <div className="space-y-2 pt-2 border-t border-[#E8E3D8]">
              <div className="text-xs font-medium text-blueprint">Request a quote</div>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="w-full px-3 py-2 rounded-lg border border-border text-sm" />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" className="w-full px-3 py-2 rounded-lg border border-border text-sm" />
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="What do you need?" rows={2} className="w-full px-3 py-2 rounded-lg border border-border text-sm" />
              <button disabled={!name || !phone || sending} onClick={submit} className="w-full py-2.5 rounded-lg bg-rebar text-white text-sm font-medium disabled:opacity-40">
                {sending ? "Sending..." : "Send Quote Request"}
              </button>
            </div>
          ) : (
            <div className="text-center py-4 text-sm text-success font-medium">
              Request sent. {business.name.split(" ")[0]} will contact you shortly.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DirectoryPage() {
  const supabase = createClient();
  const [businesses, setBusinesses] = useState([]);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    supabase.from("businesses").select("*").eq("status", "active").then(({ data }) => setBusinesses(data || []));
  }, []);

  const filtered = businesses.filter(
    (b) =>
      (filter === "All" || b.category === filter) &&
      (b.name.toLowerCase().includes(query.toLowerCase()) || (b.subcategory || "").toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-steel" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dealers, contractors, architects..."
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-border bg-white text-sm focus:outline-none focus:border-rebar"
          />
        </div>
        {["All", ...CATEGORIES].map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`px-3 py-2 rounded-lg text-sm font-medium border ${filter === c ? "bg-blueprint text-white border-blueprint" : "bg-white text-blueprint border-border"}`}
          >
            {c}{c !== "All" ? "s" : ""}
          </button>
        ))}
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {filtered.map((b) => <BusinessCard key={b.id} b={b} onOpen={() => setSelected(b)} />)}
      </div>
      {filtered.length === 0 && <div className="text-center text-steel py-12">No businesses match — try a different search or category.</div>}
      {selected && <BusinessModal business={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
