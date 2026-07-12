"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Package, Plus, Minus, ShoppingCart, X } from "lucide-react";

export default function InventoryPage() {
  const supabase = createClient();
  const [materials, setMaterials] = useState([]);
  const [filter, setFilter] = useState("All");
  const [cart, setCart] = useState({});
  const [showCheckout, setShowCheckout] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    supabase.from("materials").select("*").neq("category", "Labour").then(({ data }) => setMaterials(data || []));
  }, []);

  const categories = ["All", ...Array.from(new Set(materials.map((m) => m.category)))];
  const filtered = materials.filter((m) => filter === "All" || m.category === filter);
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  const addItem = (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const removeItem = (id) =>
    setCart((c) => {
      const next = { ...c };
      if (!next[id]) return next;
      next[id] -= 1;
      if (next[id] <= 0) delete next[id];
      return next;
    });

  const sendEnquiry = async () => {
    setSending(true);
    const items = Object.entries(cart)
      .map(([id, qty]) => {
        const m = materials.find((mm) => mm.id === id);
        return `${m.name} x${qty}`;
      })
      .join(", ");
    await supabase.from("leads").insert({ type: "inventory", name, phone, message: items });
    setSending(false);
    setSent(true);
  };

  return (
    <div className="space-y-4 pb-20">
      <div className="flex gap-2 flex-wrap">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`px-3 py-2 rounded-lg text-sm font-medium border ${filter === c ? "bg-blueprint text-white border-blueprint" : "bg-white text-blueprint border-border"}`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        {filtered.map((m) => (
          <div key={m.id} className="rounded-xl border border-border bg-white p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-concrete flex items-center justify-center shrink-0">
              <Package size={20} className="text-rebar" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-blueprint text-sm truncate">{m.name}</div>
              <div className="text-xs text-steel">₹{m.price} / {m.unit}</div>
            </div>
            {cart[m.id] ? (
              <div className="flex items-center gap-2">
                <button onClick={() => removeItem(m.id)} className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-blueprint">
                  <Minus size={13} />
                </button>
                <span className="font-mono text-sm w-4 text-center">{cart[m.id]}</span>
                <button onClick={() => addItem(m.id)} className="w-7 h-7 rounded-full bg-rebar text-white flex items-center justify-center">
                  <Plus size={13} />
                </button>
              </div>
            ) : (
              <button onClick={() => addItem(m.id)} className="px-3 py-1.5 rounded-lg bg-blueprint text-white text-xs font-medium">
                Add
              </button>
            )}
          </div>
        ))}
      </div>

      {cartCount > 0 && (
        <div className="fixed bottom-16 md:bottom-4 left-0 right-0 flex justify-center px-4 z-30">
          <button onClick={() => setShowCheckout(true)} className="max-w-4xl w-full md:w-auto bg-blueprint text-white rounded-xl px-5 py-3.5 flex items-center gap-3 shadow-lg">
            <ShoppingCart size={16} className="text-rebar" />
            <span className="text-sm font-medium">{cartCount} item{cartCount > 1 ? "s" : ""} selected</span>
            <span className="ml-auto text-sm font-medium text-rebar">Request Quote →</span>
          </button>
        </div>
      )}

      {showCheckout && (
        <div className="fixed inset-0 bg-black/50 flex items-end md:items-center justify-center z-50 p-0 md:p-4" onClick={() => setShowCheckout(false)}>
          <div className="bg-white rounded-t-2xl md:rounded-2xl w-full md:max-w-md p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="font-semibold text-blueprint">Request Quote</div>
              <button onClick={() => setShowCheckout(false)}><X size={20} className="text-steel" /></button>
            </div>
            {!sent ? (
              <div className="space-y-3">
                <div className="rounded-lg bg-concrete p-3 text-xs text-blueprint space-y-1">
                  {Object.entries(cart).map(([id, qty]) => {
                    const m = materials.find((mm) => mm.id === id);
                    return (
                      <div key={id} className="flex justify-between">
                        <span>{m.name}</span>
                        <span className="font-mono">x{qty}</span>
                      </div>
                    );
                  })}
                </div>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="w-full px-3 py-2 rounded-lg border border-border text-sm" />
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" className="w-full px-3 py-2 rounded-lg border border-border text-sm" />
                <button disabled={!name || !phone || sending} onClick={sendEnquiry} className="w-full py-2.5 rounded-lg bg-rebar text-white text-sm font-medium disabled:opacity-40">
                  {sending ? "Sending..." : "Send Enquiry to Dealers"}
                </button>
              </div>
            ) : (
              <div className="text-center py-4 text-sm text-success font-medium">Enquiry sent — nearby dealers will reach out with quotes shortly.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
