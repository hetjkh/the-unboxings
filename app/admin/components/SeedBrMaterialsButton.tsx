"use client";

import { useState } from "react";
import { cmsFetch } from "./AdminFields";

export default function SeedBrMaterialsButton() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleClear() {
    if (
      !confirm(
        "Delete ALL BR Materials categories and products from MongoDB? You can recreate them in admin afterward.",
      )
    ) {
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      await cmsFetch("/api/br-catalog", {
        method: "DELETE",
      });
      setMessage("Cleared By Materials catalog. Add your categories in Admin → By Mat. Categories.");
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
        By Materials works like Collections: create categories and products in admin. They show in the
        menu dropdown automatically. This is separate from the Material Library.
      </p>
      <p className="m-0 mt-2 text-sm text-black/60">
        If Acrylic/Wood/etc. were imported earlier by mistake, clear them here first.
      </p>
      <button
        type="button"
        onClick={handleClear}
        disabled={loading}
        className="mt-4 h-10 border border-black px-5 text-xs font-bold uppercase disabled:opacity-60"
      >
        {loading ? "Clearing..." : "Clear By Materials catalog"}
      </button>
      {message ? <p className="m-0 mt-3 text-sm text-black/70">{message}</p> : null}
    </section>
  );
}
