const euros = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

function formatAmount(amount) {
  if (!Number.isSafeInteger(amount) || amount < 0) return "";
  const minor = BigInt(amount);
  return euros.formatToParts(minor / 100n).map(({ type, value }) =>
    type === "fraction" ? String(minor % 100n).padStart(2, "0") : value,
  ).join("");
}

export async function fetchPublicMenus(apiUrl, restaurantId, signal) {
  const base = apiUrl.replace(/\/+$/, "");
  const url = `${base}/public/restaurants/${encodeURIComponent(restaurantId)}/menus`;
  const response = await fetch(url, { signal, cache: "no-store" });
  if (!response.ok) throw new Error(`Menus indisponibles (HTTP ${response.status})`);

  const payload = await response.json();
  if (payload?.contractVersion !== 2 || payload.amountUnit !== "cent" || !Array.isArray(payload.menus)) {
    throw new Error("Réponse des menus invalide");
  }

  return payload.menus;
}

export function buildMenuOffer({ id, name, description, pricing, categories }, index) {
  const formulas = pricing.kind === "formulas" ? pricing.formulas : [];
  const formulaCategoryIds = new Set(formulas.flatMap((formula) => formula.categoryIds));

  // Même règle que dans l’aperçu Menus V2 du Dashboard.
  const composition = categories.filter((category) =>
    !formulaCategoryIds.has(category._id) || category.dishes.length > 0 || category.description?.trim(),
  );

  return {
    id,
    title: name?.trim() || `Menu ${index + 1}`,
    description,
    kind: pricing.kind,
    price: pricing.kind === "single" ? formatAmount(pricing.amountMinor) : "",
    blocks: [
      ...formulas.map((formula) => ({
        id: formula._id,
        title: formula.displayName,
        description: formula.description,
        price: formatAmount(formula.amountMinor),
        dishes: [],
      })),
      ...composition.map((category) => ({
        id: category._id,
        title: category.name,
        description: category.description,
        dishes: category.dishes.map((dish, dishIndex) => ({
          id: dish._id,
          name: dish.name,
          description: dish.description,
          supplement: formatAmount(dish.supplementMinor),
          // Le séparateur accompagne le plat suivant en cas de saut de page.
          separatorBefore: dishIndex === 0 ? "" : category.dishes[dishIndex - 1].separatorAfter === "and" ? "et" : "ou",
        })),
      })),
    ],
  };
}
