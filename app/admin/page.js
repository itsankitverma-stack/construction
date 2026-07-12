"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Lock, Trash2, LogOut } from "lucide-react";

export default function AdminPage() {
  const supabase = createClient();
  const router = useRouter();
  const [tab, setTab] = useState("prices");
  const [materials, setMaterials] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [leads, setLeads] = useState([]);

  const loadAll = async () => {
    const [m, b, l] = await Promise.all([
      supabase.from("materials").select("*").order("category"),
      supabase.from("businesses").select("*").order("created_at", { ascending: false }),
      supabase.from("leads").select("*").order("created_at", { ascending: false }),
    ]);
    setMaterials(m.data || []);
    setBusinesses(b.data || []);
    setLeads(l.data || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const updatePrice = async (id, newPrice, oldPrice) => {
    await supabase.from("materials").update({ price: Number(newPrice), previous_price: oldPrice }).eq("id", id);
    loadAll();
  };

  const toggleFlag = async (id, flag, currentValue) => {
    await supabase.from("businesses").update({ [flag]: !currentValue }).eq("id", id);
    loadAll();
  };

  const removeBusiness = async (id) => {
    await supabase.from("businesses").delete().eq("id", id);
    loadAll();
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-blueprint font-semibold">
          <Lock size={14} className="text-rebar" /> Admin — only visible to you
        </div>
        <button onClick={signOut} className="text-xs text-steel font-medium flex items-center gap-1">
          <LogOut size={13} />Sign out
        </button>
      </div>
      <div className="flex gap-2">
        {[["prices", "Prices"], ["businesses", "Businesses"], ["leads", "Leads"]].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border ${tab === k ? "bg-blueprint text-white border-blueprint" : "bg-white text-blueprint border-border"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "prices" && (
        <div className="rounded-xl border border-border bg-white divide-y divide-[#E8E3D8]">
          {materials.map((m) => (
            <div key={m.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <div className="font-medium text-blueprint text-sm">{m.name}</div>
                <div className="text-xs text-steel">per {m.unit} · prev ₹{m.previous_price}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-steel font-mono text-sm">₹</span>
                <input
                  type="number"
                  defaultValue={m.price}
                  onBlur={(e) => e.target.value != m.price && updatePrice(m.id, e.target.value, m.price)}
                  className="w-24 px-2 py-1.5 rounded-lg border border-border font-mono text-sm"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "businesses" && (
        <div className="rounded-xl border border-border bg-white divide-y divide-[#E8E3D8]">
          {businesses.map((b) => (
            <div key={b.id} className="p-4 flex items-center justify-between gap-3 flex-wrap">
              <div>
                <div className="font-medium text-blueprint text-sm">{b.name}</div>
                <div className="text-xs text-steel">{b.category} · {b.location}</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleFlag(b.id, "verified", b.verified)}
                  className={`px-2 py-1 rounded text-xs font-medium border ${b.verified ? "bg-[#EAF3EE] text-success border-success" : "border-border text-steel"}`}
                >
                  Verified
                </button>
                <button
                  onClick={() => toggleFlag(b.id, "premium", b.premium)}
                  className={`px-2 py-1 rounded text-xs font-medium border ${b.premium ? "bg-[#FDF0E8] text-rebar border-rebar" : "border-border text-steel"}`}
                >
                  Premium
                </button>
                <button onClick={() => removeBusiness(b.id)} className="p-1.5 rounded text-red-600">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "leads" && (
        <div className="rounded-xl border border-border bg-white divide-y divide-[#E8E3D8]">
          {leads.length === 0 && <div className="p-6 text-center text-sm text-steel">No leads yet.</div>}
          {leads.map((l) => (
            <div key={l.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className="font-medium text-blueprint text-sm">
                  {l.name} {l.type === "inventory" ? "· Inventory Enquiry" : `→ ${l.business_name}`}
                </div>
                <span className="text-xs text-steel font-mono">{new Date(l.created_at).toLocaleDateString()}</span>
              </div>
              <div className="text-xs text-steel mt-1">{l.phone} · {l.message || "No message"}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
