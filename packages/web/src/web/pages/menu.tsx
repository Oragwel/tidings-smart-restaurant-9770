import { useState, useRef } from "react";
import Layout from "../components/Layout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Plus, Pencil, Trash2, X, Check, Star, ImagePlus, Clock, LayoutGrid, List } from "lucide-react";

function ImageUploader({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <label className="label">Dish Photo</label>
      <div
        onClick={() => ref.current?.click()}
        style={{
          width: "100%", height: 120, borderRadius: 10,
          border: `2px dashed ${value ? "var(--color-gold)" : "var(--color-border)"}`,
          background: "var(--color-bg)",
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", overflow: "hidden", position: "relative",
          transition: "border-color 0.2s",
        }}
      >
        {value ? (
          <>
            <img src={value} alt="dish" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{
              position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)",
              display: "flex", alignItems: "center", justifyContent: "center",
              opacity: 0, transition: "opacity 0.2s",
            }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "0")}
            >
              <span style={{ color: "#fff", fontSize: 12 }}>Change photo</span>
            </div>
          </>
        ) : (
          <div style={{ textAlign: "center", color: "var(--color-muted)" }}>
            <ImagePlus size={24} style={{ marginBottom: 6 }} />
            <div style={{ fontSize: 12 }}>Click to upload photo</div>
            <div style={{ fontSize: 11, marginTop: 2 }}>JPG, PNG, WEBP</div>
          </div>
        )}
      </div>
      <input ref={ref} type="file" accept="image/*" style={{ display: "none" }} onChange={handleFile} />
      {value && (
        <button
          className="btn btn-ghost btn-sm"
          style={{ marginTop: 6, fontSize: 11 }}
          onClick={(e) => { e.stopPropagation(); onChange(""); }}
        >
          <X size={11} /> Remove photo
        </button>
      )}
    </div>
  );
}

function MenuItemModal({ item, categories, onClose, onSave }: any) {
  const [form, setForm] = useState(item || {
    name: "", nameAr: "", description: "", price: "", cost: "",
    categoryId: "", prepTime: "", isAvailable: true, isSpecial: false, image: ""
  });

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 560 }}>
        <div className="modal-header">
          <h3 style={{ fontSize: 17 }}>{item ? "Edit Dish" : "Add New Dish"}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="modal-body" style={{ maxHeight: "70vh", overflowY: "auto" }}>
          {/* Image */}
          <ImageUploader value={form.image || ""} onChange={(v) => setForm({ ...form, image: v })} />

          <div className="grid-2" style={{ gap: 14, marginTop: 16 }}>
            <div>
              <label className="label">Dish Name (English)</label>
              <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Bariis Iskukaris" />
            </div>
            <div>
              <label className="label">Dish Name (Somali/Arabic)</label>
              <input className="input" value={form.nameAr || ""} onChange={e => setForm({ ...form, nameAr: e.target.value })} placeholder="e.g. بريس" style={{ direction: "rtl" }} />
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the dish..." />
          </div>
          <div className="grid-3" style={{ marginTop: 14 }}>
            <div>
              <label className="label">Price (KES)</label>
              <input className="input" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0" />
            </div>
            <div>
              <label className="label">Cost (KES)</label>
              <input className="input" type="number" value={form.cost || ""} onChange={e => setForm({ ...form, cost: e.target.value })} placeholder="0" />
            </div>
            <div>
              <label className="label">Prep Time (min)</label>
              <input className="input" type="number" value={form.prepTime || ""} onChange={e => setForm({ ...form, prepTime: e.target.value })} placeholder="15" />
            </div>
          </div>
          <div className="grid-2" style={{ marginTop: 14 }}>
            <div>
              <label className="label">Category</label>
              <select className="input" value={form.categoryId || ""} onChange={e => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">Select category</option>
                {categories?.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, justifyContent: "flex-end", paddingBottom: 2 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                <input type="checkbox" checked={form.isAvailable} onChange={e => setForm({ ...form, isAvailable: e.target.checked })} />
                <span className="label" style={{ margin: 0 }}>Available</span>
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                <input type="checkbox" checked={form.isSpecial || false} onChange={e => setForm({ ...form, isSpecial: e.target.checked })} />
                <span className="label" style={{ margin: 0 }}>Chef's Special ⭐</span>
              </label>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => onSave(form)}>
            <Check size={14} /> {item ? "Save Changes" : "Add Dish"}
          </button>
        </div>
      </div>
    </div>
  );
}

// Card view (with image)
function DishCard({ item, categories, onEdit, onDelete, onToggle }: any) {
  const cat = categories.find((c: any) => c.id === item.categoryId);
  return (
    <div className="card" style={{ padding: 0, overflow: "hidden", position: "relative", display: "flex", flexDirection: "column" }}>
      {/* Image */}
      <div style={{ height: 160, background: "var(--color-surface-2)", position: "relative", flexShrink: 0 }}>
        {item.image ? (
          <img src={item.image} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 }}>
            🍽️
          </div>
        )}
        {/* Badges overlay */}
        <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 6 }}>
          {cat && <span className="badge badge-gold" style={{ fontSize: 10, backdropFilter: "blur(8px)" }}>{cat.name}</span>}
          {!item.isAvailable && <span className="badge badge-danger" style={{ fontSize: 10 }}>Unavailable</span>}
        </div>
        {item.isSpecial && (
          <div style={{ position: "absolute", top: 10, right: 10 }}>
            <div style={{
              background: "var(--color-gold)", borderRadius: "50%",
              width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Star size={13} color="var(--color-bg)" fill="var(--color-bg)" />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: "14px 16px", flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14, fontFamily: "Playfair Display, serif", lineHeight: 1.3 }}>{item.name}</div>
            {item.nameAr && <div style={{ fontSize: 12, color: "var(--color-gold-dim)", direction: "rtl", marginTop: 1 }}>{item.nameAr}</div>}
          </div>
          <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 14, fontWeight: 700, color: "var(--color-gold)", flexShrink: 0, marginLeft: 8 }}>
            KES {Number(item.price).toLocaleString()}
          </div>
        </div>

        {item.description && (
          <div style={{ fontSize: 12, color: "var(--color-muted)", lineHeight: 1.5, marginTop: 6, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {item.description}
          </div>
        )}

        {item.prepTime && (
          <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 8, fontSize: 11, color: "var(--color-muted)" }}>
            <Clock size={11} /> {item.prepTime} min prep
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ padding: "10px 16px", borderTop: "1px solid var(--color-border)", display: "flex", gap: 8 }}>
        <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => onEdit(item)}>
          <Pencil size={12} /> Edit
        </button>
        <button
          className={`btn btn-sm ${item.isAvailable ? "btn-ghost" : "btn-outline"}`}
          style={{ flex: 1, fontSize: 11 }}
          onClick={() => onToggle(item)}
        >
          {item.isAvailable ? "Disable" : "Enable"}
        </button>
        <button className="btn btn-danger btn-sm" onClick={() => onDelete(item.id)}>
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}

// List row view
function DishRow({ item, categories, onEdit, onDelete, onToggle }: any) {
  const cat = categories.find((c: any) => c.id === item.categoryId);
  return (
    <div className="card" style={{
      display: "flex", alignItems: "center", gap: 14, padding: "12px 16px",
    }}>
      {/* Thumb */}
      <div style={{ width: 56, height: 56, borderRadius: 8, background: "var(--color-surface-2)", flexShrink: 0, overflow: "hidden" }}>
        {item.image
          ? <img src={item.image} alt={item.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>🍽️</div>
        }
      </div>
      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontWeight: 600, fontSize: 14, fontFamily: "Playfair Display, serif" }}>{item.name}</span>
          {item.isSpecial && <Star size={12} color="var(--color-gold)" fill="var(--color-gold)" />}
          {cat && <span className="badge badge-gold" style={{ fontSize: 10 }}>{cat.name}</span>}
          <span className={`badge ${item.isAvailable ? "badge-success" : "badge-danger"}`} style={{ fontSize: 10 }}>
            {item.isAvailable ? "Available" : "Unavailable"}
          </span>
        </div>
        {item.nameAr && <div style={{ fontSize: 12, color: "var(--color-gold-dim)", direction: "rtl", marginTop: 2 }}>{item.nameAr}</div>}
        {item.description && <div style={{ fontSize: 12, color: "var(--color-muted)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.description}</div>}
      </div>
      {/* Price + prep */}
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 14, fontWeight: 700, color: "var(--color-gold)" }}>
          KES {Number(item.price).toLocaleString()}
        </div>
        {item.prepTime && <div style={{ fontSize: 11, color: "var(--color-muted)", marginTop: 2 }}>{item.prepTime}m prep</div>}
      </div>
      {/* Actions */}
      <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
        <button className="btn btn-outline btn-sm" onClick={() => onEdit(item)}><Pencil size={12} /></button>
        <button className={`btn btn-sm ${item.isAvailable ? "btn-ghost" : "btn-outline"}`} onClick={() => onToggle(item)} style={{ fontSize: 11 }}>
          {item.isAvailable ? "Disable" : "Enable"}
        </button>
        <button className="btn btn-danger btn-sm" onClick={() => onDelete(item.id)}><Trash2 size={12} /></button>
      </div>
    </div>
  );
}

export default function MenuPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState<null | any>(null);
  const [filterCat, setFilterCat] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { data: catData } = useQuery({
    queryKey: ["menu-categories"],
    queryFn: async () => (await api.menu.categories.$get()).json(),
  });

  const { data: itemData, isLoading } = useQuery({
    queryKey: ["menu-items"],
    queryFn: async () => (await api.menu.items.$get()).json(),
  });

  const addItem = useMutation({
    mutationFn: async (body: any) => (await api.menu.items.$post({ json: body })).json(),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["menu-items"] }); setModal(null); },
  });

  const updateItem = useMutation({
    mutationFn: async ({ id, ...body }: any) => (await api.menu.items[":id"].$put({ param: { id: String(id) }, json: body })).json(),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["menu-items"] }); setModal(null); },
  });

  const deleteItem = useMutation({
    mutationFn: async (id: number) => (await api.menu.items[":id"].$delete({ param: { id: String(id) } })).json(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["menu-items"] }),
  });

  const categories = catData?.categories ?? [];
  const items = itemData?.items ?? [];
  const filtered = filterCat === "all" ? items : items.filter((i: any) => String(i.categoryId) === filterCat);

  const handleSave = (form: any) => {
    const payload = {
      ...form,
      price: parseFloat(form.price),
      cost: form.cost ? parseFloat(form.cost) : null,
      prepTime: form.prepTime ? parseInt(form.prepTime) : null,
      categoryId: form.categoryId ? parseInt(form.categoryId) : null,
    };
    if (modal?.id) updateItem.mutate({ ...payload, id: modal.id });
    else addItem.mutate(payload);
  };

  const handleToggle = (item: any) => {
    updateItem.mutate({ id: item.id, isAvailable: !item.isAvailable });
  };

  return (
    <Layout title="Menu Management" subtitle="Somali cuisine dishes & categories">
      <div className="page-header">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <button
            className={`btn ${filterCat === "all" ? "btn-primary" : "btn-ghost"} btn-sm`}
            onClick={() => setFilterCat("all")}
          >
            All ({items.length})
          </button>
          {categories.map((c: any) => (
            <button
              key={c.id}
              className={`btn ${filterCat === String(c.id) ? "btn-primary" : "btn-ghost"} btn-sm`}
              onClick={() => setFilterCat(String(c.id))}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {/* View toggle */}
          <div style={{ display: "flex", background: "var(--color-surface-2)", borderRadius: 8, padding: 3, gap: 2 }}>
            <button
              className={`btn btn-sm ${viewMode === "grid" ? "btn-primary" : "btn-ghost"}`}
              style={{ padding: "5px 10px" }}
              onClick={() => setViewMode("grid")}
            >
              <LayoutGrid size={13} />
            </button>
            <button
              className={`btn btn-sm ${viewMode === "list" ? "btn-primary" : "btn-ghost"}`}
              style={{ padding: "5px 10px" }}
              onClick={() => setViewMode("list")}
            >
              <List size={13} />
            </button>
          </div>
          <button className="btn btn-primary" onClick={() => setModal({})}>
            <Plus size={14} /> Add Dish
          </button>
        </div>
      </div>

      {isLoading ? (
        <div style={{ color: "var(--color-muted)", textAlign: "center", padding: 40 }}>Loading menu...</div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 60 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🍽️</div>
          <div style={{ color: "var(--color-muted)", marginBottom: 16 }}>No dishes yet. Add your first Somali dish!</div>
          <button className="btn btn-primary" onClick={() => setModal({})}>
            <Plus size={14} /> Add Dish
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {filtered.map((item: any) => (
            <DishCard
              key={item.id}
              item={item}
              categories={categories}
              onEdit={(i: any) => setModal(i)}
              onDelete={(id: number) => deleteItem.mutate(id)}
              onToggle={handleToggle}
            />
          ))}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((item: any) => (
            <DishRow
              key={item.id}
              item={item}
              categories={categories}
              onEdit={(i: any) => setModal(i)}
              onDelete={(id: number) => deleteItem.mutate(id)}
              onToggle={handleToggle}
            />
          ))}
        </div>
      )}

      {modal !== null && (
        <MenuItemModal
          item={modal?.id ? modal : null}
          categories={categories}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </Layout>
  );
}
