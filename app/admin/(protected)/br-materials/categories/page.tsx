"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import AdminShell from "../../../components/AdminShell";
import { CheckboxField, cmsFetch, ImageField, NumberField, TextField } from "../../../components/AdminFields";
import { plainTextFromRich, slugify } from "@/lib/cms/rich-text";
import type { BrCategory } from "@/lib/cms/types";

const emptyCategory = (): Omit<BrCategory, "_id" | "createdAt" | "updatedAt"> => ({
  name: "",
  slug: "",
  image: "",
  description: "",
  headerImageFit: "cover",
  sortOrder: 0,
  featuredInNav: false,
});

export default function AdminBrCategoriesPage() {
  const [categories, setCategories] = useState<BrCategory[]>([]);
  const [form, setForm] = useState(emptyCategory());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadCategories() {
    setLoading(true);
    const data = await cmsFetch<BrCategory[]>("/api/cms/br-categories");
    setCategories(data);
    setLoading(false);
  }

  useEffect(() => {
    void loadCategories();
  }, []);

  function resetForm() {
    setForm(emptyCategory());
    setEditingId(null);
    setSlugTouched(false);
  }

  function handleNameChange(value: string) {
    setForm((current) => ({
      ...current,
      name: value,
      slug: !editingId && !slugTouched ? slugify(value) : current.slug,
    }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");

    try {
      if (editingId) {
        await cmsFetch(`/api/cms/br-categories/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        setMessage("Category updated");
      } else {
        await cmsFetch("/api/cms/br-categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        setMessage("Category created");
      }
      resetForm();
      await loadCategories();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this BR Materials category?")) return;
    await cmsFetch(`/api/cms/br-categories/${id}`, { method: "DELETE" });
    await loadCategories();
  }

  function startEdit(category: BrCategory) {
    setEditingId(category._id);
    setSlugTouched(true);
    setForm({
      name: category.name,
      slug: category.slug,
      image: category.image,
      description: category.description,
      headerImageFit: category.headerImageFit,
      sortOrder: category.sortOrder,
      featuredInNav: category.featuredInNav,
    });
  }

  return (
    <AdminShell>
      <div className="mb-6">
        <p className="m-0 text-[10px] font-bold tracking-[0.14em] text-black/40 uppercase">By Materials</p>
        <h2 className="m-0 mt-1 text-2xl font-light uppercase">Categories</h2>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <form onSubmit={handleSubmit} className="grid gap-4 border border-black/10 bg-white p-6">
          <h3 className="m-0 text-xl font-light uppercase">{editingId ? "Edit category" : "New category"}</h3>
          <TextField label="Name" value={form.name} onChange={handleNameChange} />
          <TextField
            label="Slug (URL)"
            value={form.slug}
            onChange={(value) => {
              setSlugTouched(true);
              setForm({ ...form, slug: value });
            }}
            plain
          />
          <p className="m-0 -mt-2 text-[11px] text-black/45">
            Auto-fills from the name. Leave blank to generate on save.
          </p>
          <ImageField label="Hero image" value={form.image} onChange={(value) => setForm({ ...form, image: value })} />
          <TextField label="Description" value={form.description} onChange={(value) => setForm({ ...form, description: value })} multiline />
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-black/70">Header image fit</span>
            <select
              value={form.headerImageFit}
              onChange={(event) => setForm({ ...form, headerImageFit: event.target.value as "contain" | "cover" })}
              className="h-10 border border-black/15 px-3 text-sm"
            >
              <option value="cover">Cover</option>
              <option value="contain">Contain</option>
            </select>
          </label>
          <NumberField label="Sort order" value={form.sortOrder} onChange={(value) => setForm({ ...form, sortOrder: value })} />
          <CheckboxField label="Show as featured tile in By Materials menu" checked={form.featuredInNav} onChange={(value) => setForm({ ...form, featuredInNav: value })} />
          <div className="flex gap-3">
            <button type="submit" className="h-10 bg-black px-5 text-xs font-bold text-white uppercase">
              {editingId ? "Update" : "Create"}
            </button>
            {editingId ? (
              <button type="button" onClick={resetForm} className="h-10 border border-black px-5 text-xs font-bold uppercase">
                Cancel
              </button>
            ) : null}
          </div>
          {message ? <p className="m-0 text-sm text-black/70">{message}</p> : null}
        </form>

        <section className="border border-black/10 bg-white p-6">
          <h3 className="m-0 text-xl font-light uppercase">All By Materials categories</h3>
          {loading ? <p className="mt-4 text-sm text-black/50">Loading...</p> : null}
          <div className="mt-4 grid gap-4">
            {categories.map((category) => {
              const badSlug = /[\s&%]/.test(category.slug) || category.slug !== slugify(category.slug);
              return (
                <article key={category._id} className="grid grid-cols-[72px_1fr_auto] gap-4 border border-black/10 p-4">
                  <div className="relative h-16 w-16 bg-[#f7f7f7]">
                    <Image src={category.image} alt="" fill className="object-contain p-1" sizes="64px" />
                  </div>
                  <div>
                    <h4 className="m-0 text-sm font-semibold">{plainTextFromRich(category.name)}</h4>
                    <p className="m-0 mt-1 text-xs text-black/50">/br-materials/{category.slug}</p>
                    {badSlug ? (
                      <p className="m-0 mt-1 text-[11px] text-red-600">
                        Broken slug — click Edit → Update to fix
                      </p>
                    ) : null}
                    <p className="m-0 mt-2 line-clamp-3 text-xs text-black/60">{plainTextFromRich(category.description)}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button type="button" onClick={() => startEdit(category)} className="text-xs font-bold uppercase">
                      Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(category._id)} className="text-xs text-red-600 uppercase">
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
