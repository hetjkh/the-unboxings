"use client";

import { useState } from "react";
import { cmsFetch } from "./AdminFields";

export default function SeedBrMaterialsButton() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleImport() {
    setLoading(true);
    setMessage("");
    try {
      const data = await cmsFetch<{ seeded?: boolean; message?: string }>("/api/br-catalog", {
        method: "POST",
      });
      setMessage(data.message ?? "Done");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Import failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleClear() {
    if (
      !confirm(
        "Delete ALL By Materials categories and products from MongoDB? You can re-import categories afterward.",
      )
    ) {
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      await cmsFetch("/api/br-catalog", { method: "DELETE" });
      setMessage("Cleared. Click Import to restore the 12 material categories.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Clear failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="border border-black/10 bg-white p-6">
      <h3 className="m-0 text-lg font-medium">By Materials</h3>
      <p className="m-0 mt-2 text-sm text-black/60">
        Import the 12 material categories (Acrylic, Wood, Leather, Marble, Brass, Steel, Crystal, Resin,
        Fabric, Glass, Concrete, Recycled) with their tile images. Then add products under each in{" "}
        <strong>By Mat. Products</strong>.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleImport}
          disabled={loading}
          className="h-10 border border-black bg-black px-5 text-xs font-bold text-white uppercase disabled:opacity-60"
        >
          {loading ? "Working..." : "Import material categories"}
        </button>
        <button
          type="button"
          onClick={handleClear}
          disabled={loading}
          className="h-10 border border-black px-5 text-xs font-bold uppercase disabled:opacity-60"
        >
          Clear catalog
        </button>
      </div>
      {message ? <p className="m-0 mt-3 text-sm text-black/70">{message}</p> : null}
    </section>
  );
}
