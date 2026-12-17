import { useEffect, useMemo, useState } from "react";
import { api } from "./api";
import type { AdminDish, Dish, MenuResponse, Order, OrderConfirmation, OrderStatus, Service } from "./types";

type ClientPage = "menu" | "dish" | "cart" | "confirmation";
type Customer = { firstName: string; lastName: string; phone: string };
type DraftDish = {
  name: string;
  description: string;
  allergens: string;
  price: string;
  isOnMenu: boolean;
  isAvailable: boolean;
};

const emptyDraft: DraftDish = {
  name: "", description: "", allergens: "", price: "", isOnMenu: false, isAvailable: true,
};

function money(cents: number): string {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(cents / 100);
}

function serviceName(service: Service): string {
  return service === "MIDDAY" ? "Service du midi" : "Service du soir";
}

function pickupTime(service: Service): string {
  return service === "MIDDAY" ? "Retrait de 12 h à 14 h" : "Retrait de 16 h à 21 h";
}

function statusName(status: OrderStatus): string {
  return {
    RECEIVED: "Reçue",
    PREPARING: "En préparation",
    READY: "Prête",
    PICKED_UP: "Retirée",
  }[status];
}

function Brand({ admin = false }: { admin?: boolean }) {
  return (
    <a className="brand" href={admin ? "/admin" : "/"} aria-label="Ti Payet Food, accueil">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M7 3v7M4.5 3v4.5A2.5 2.5 0 0 0 7 10a2.5 2.5 0 0 0 2.5-2.5V3M7 10v11M15 3v18m0-18c3 2 4.5 5.2 4.5 8.5H15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span>Ti Payet Food</span>
    </a>
  );
}

function Header({ admin = false, children }: { admin?: boolean; children?: React.ReactNode }) {
  const isDemo = window.location.hostname.startsWith("snack-ti-payet-demo.");
  return (
    <>
      <div className="top-pattern" aria-hidden="true" />
      <aside className="demo-banner" role="note"><strong>Projet scolaire — Ti Payet Food est fictif.</strong> Commandes simulées : utilisez exclusivement des coordonnées fictives.{isDemo && " Base de démonstration isolée."}</aside>
      <header className={`app-header${admin ? " app-header-admin" : ""}`}>
        <Brand admin={admin} />
        {children ?? <span className="brand-chip">Snack péi</span>}
      </header>
    </>
  );
}

function DishCard({ dish, count, onDetails, onAdd }: {
  dish: Dish;
  count: number;
  onDetails: () => void;
  onAdd: () => void;
}) {
  return (
    <article className={`dish-card${dish.isAvailable ? "" : " dish-card-unavailable"}`}>
      {dish.imageUrl ? <img className="dish-image" src={dish.imageUrl} alt={dish.name} loading="lazy" /> : <div className="dish-image dish-image-empty" aria-hidden="true">🍛</div>}
      <div className="dish-info">
        <div className="dish-title-row">
          <h2>{dish.name}</h2>
          <strong className="price">{money(dish.priceCents)}</strong>
        </div>
        <p className="dish-description">{dish.description}</p>
        <div className="dish-actions">
          <button className={`status${dish.isAvailable ? "" : " unavailable"}`} type="button" onClick={onDetails}>
            <span className="status-dot" aria-hidden="true" />{dish.isAvailable ? "Disponible" : "Épuisé"}
          </button>
          <button className="text-button" type="button" onClick={onDetails}>Détails et allergènes</button>
          <button
            className="add-button"
            type="button"
            disabled={!dish.isAvailable}
            onClick={onAdd}
            aria-label={`Ajouter ${dish.name}${count ? `, ${count} au panier` : " au panier"}`}
          >
            {dish.isAvailable ? <>{count > 0 && <span className="add-count">{count}</span>}<span aria-hidden="true">+</span></> : <span aria-hidden="true">⌑</span>}
          </button>
        </div>
      </div>
    </article>
  );
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [clientPage, setClientPage] = useState<ClientPage>("menu");
  const [menu, setMenu] = useState<MenuResponse>({ dishes: [], service: null, businessDate: "" });
  const [loadingMenu, setLoadingMenu] = useState(true);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [selectedDishId, setSelectedDishId] = useState<string | null>(null);
  const [customer, setCustomer] = useState<Customer>({ firstName: "", lastName: "", phone: "" });
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [adminDishes, setAdminDishes] = useState<AdminDish[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftDish>(emptyDraft);
  const [photo, setPhoto] = useState<File | null>(null);

  const isAdmin = path.startsWith("/admin");
  const isAdminMenu = path.startsWith("/admin/menu");
  const selectedDish = menu.dishes.find((dish) => dish.id === selectedDishId) ?? null;
  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  const cartTotal = useMemo(() => menu.dishes.reduce((sum, dish) => sum + dish.priceCents * (cart[dish.id] ?? 0), 0), [cart, menu.dishes]);
  const cartItems = menu.dishes.filter((dish) => cart[dish.id]);

  async function loadMenu() {
    try {
      setMenu(await api<MenuResponse>("/api/menu"));
      setNotice("");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Le menu n'a pas pu être chargé.");
    } finally {
      setLoadingMenu(false);
    }
  }

  useEffect(() => {
    void loadMenu();
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (!isAdmin || isAdminMenu) return;
    let active = true;
    const refresh = async () => {
      try {
        const nextOrders = await api<Order[]>("/api/admin/orders");
        if (active) setOrders(nextOrders);
      } catch (error) {
        if (active) setNotice(error instanceof Error ? error.message : "Les commandes n'ont pas pu être chargées.");
      }
    };
    void refresh();
    const timer = window.setInterval(refresh, 5000);
    return () => { active = false; window.clearInterval(timer); };
  }, [isAdmin, isAdminMenu]);

  useEffect(() => {
    if (!isAdminMenu) return;
    let active = true;
    void api<AdminDish[]>("/api/admin/dishes")
      .then((dishes) => { if (active) setAdminDishes(dishes); })
      .catch((error: unknown) => { if (active) setNotice(error instanceof Error ? error.message : "Le menu gérant n'a pas pu être chargé."); });
    return () => { active = false; };
  }, [isAdminMenu]);

  function navigateAdmin(destination: string) {
    window.history.pushState({}, "", destination);
    setPath(destination);
    setNotice("");
  }

  function changeQuantity(id: string, amount: number) {
    setCart((current) => {
      const next = { ...current };
      const quantity = (next[id] ?? 0) + amount;
      if (quantity <= 0) delete next[id];
      else next[id] = Math.min(quantity, 10);
      return next;
    });
  }

  async function submitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!menu.service || !cartItems.length || busy) return;
    setBusy(true);
    setNotice("");
    try {
      const result = await api<OrderConfirmation>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          ...customer,
          service: menu.service,
          items: cartItems.map((dish) => ({ dishId: dish.id, quantity: cart[dish.id] })),
        }),
      });
      setConfirmation(result);
      setCart({});
      setClientPage("confirmation");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "La commande n'a pas pu être transmise.");
      void loadMenu();
    } finally {
      setBusy(false);
    }
  }

  async function refreshAdminMenu() {
    setAdminDishes(await api<AdminDish[]>("/api/admin/dishes"));
    await loadMenu();
  }

  async function saveDish(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const priceCents = Math.round(Number(draft.price.replace(",", ".")) * 100);
    if (!Number.isFinite(priceCents) || priceCents < 1) {
      setNotice("Saisissez un prix valide en euros.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      const body = JSON.stringify({
        name: draft.name,
        description: draft.description,
        allergens: draft.allergens,
        priceCents,
        isOnMenu: draft.isOnMenu,
        isAvailable: draft.isAvailable,
      });
      const saved = editingId
        ? await api<{ id: string }>(`/api/admin/dishes/${encodeURIComponent(editingId)}`, { method: "PATCH", body })
        : await api<{ id: string }>("/api/admin/dishes", { method: "POST", body });
      if (photo) {
        await api<{ imageUrl: string }>(`/api/admin/dishes/${encodeURIComponent(saved.id)}/photo`, {
          method: "POST",
          headers: { "content-type": photo.type },
          body: await photo.arrayBuffer(),
        });
      }
      setPhoto(null);
      setEditingId(null);
      setDraft(emptyDraft);
      await refreshAdminMenu();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Le plat n'a pas pu être enregistré.");
    } finally {
      setBusy(false);
    }
  }

  function editDish(dish: AdminDish) {
    setEditingId(dish.id);
    setDraft({
      name: dish.name,
      description: dish.description,
      allergens: dish.allergens,
      price: (dish.priceCents / 100).toFixed(2).replace(".", ","),
      isOnMenu: dish.isOnMenu,
      isAvailable: dish.isAvailable,
    });
    setPhoto(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function updateOrder(id: string, status: OrderStatus) {
    setNotice("");
    try {
      await api(`/api/admin/orders/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify({ status }) });
      setOrders((current) => current.map((order) => order.id === id ? { ...order, status } : order));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Le statut n'a pas pu être modifié.");
    }
  }

  async function deleteDish(id: string) {
    if (!window.confirm("Supprimer cette fiche plat ?")) return;
    try {
      await api(`/api/admin/dishes/${encodeURIComponent(id)}`, { method: "DELETE" });
      await refreshAdminMenu();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Le plat n'a pas pu être supprimé.");
    }
  }

  if (isAdmin) {
    return (
      <div className="app-shell admin-shell">
        <Header admin>
          <span className="admin-chip">Gérant</span>
        </Header>
        <main className="main admin-main">
          <div className="admin-topline">
            <div>
              <p className="eyebrow">Espace privé</p>
              <h1>{isAdminMenu ? "Gestion du menu" : "Commandes du jour"}</h1>
              <p className="muted">{isAdminMenu ? "Activez les plats du jour et ajustez leur disponibilité." : "La liste se met à jour automatiquement toutes les 5 secondes."}</p>
            </div>
            <nav className="admin-nav" aria-label="Navigation gérant">
              <a className={!isAdminMenu ? "selected" : ""} href="/admin" onClick={(event) => { event.preventDefault(); navigateAdmin("/admin"); }}>Commandes</a>
              <a className={isAdminMenu ? "selected" : ""} href="/admin/menu" onClick={(event) => { event.preventDefault(); navigateAdmin("/admin/menu"); }}>Menu</a>
              <a href="/" onClick={() => { setPath("/"); setClientPage("menu"); }}>Menu public</a>
            </nav>
          </div>
          {notice && <p className="notice" role="alert">{notice}</p>}
          {isAdminMenu ? (
            <section className="admin-content" aria-label="Gestion des plats">
              <form className="panel dish-editor" onSubmit={saveDish}>
                <div className="panel-heading-row">
                  <h2>{editingId ? "Modifier un plat" : "Ajouter un plat"}</h2>
                  {editingId && <button className="text-button" type="button" onClick={() => { setEditingId(null); setDraft(emptyDraft); setPhoto(null); }}>Annuler</button>}
                </div>
                <div className="editor-grid">
                  <label className="field">Nom du plat<input required minLength={2} maxLength={80} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
                  <label className="field">Prix (€)<input required type="number" min="0.01" max="1000" step="0.01" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} /></label>
                  <label className="field editor-wide">Description<textarea maxLength={300} rows={2} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></label>
                  <label className="field editor-wide">Allergènes<textarea maxLength={300} rows={2} value={draft.allergens} onChange={(event) => setDraft({ ...draft, allergens: event.target.value })} /></label>
                  <label className="field editor-wide">Photo <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setPhoto(event.target.files?.[0] ?? null)} /><small>JPG, PNG ou WebP, 1,5 Mo maximum.</small></label>
                </div>
                <div className="editor-toggles">
                  <label><input type="checkbox" checked={draft.isOnMenu} onChange={(event) => setDraft({ ...draft, isOnMenu: event.target.checked })} /> Visible au menu du jour</label>
                  <label><input type="checkbox" checked={draft.isAvailable} onChange={(event) => setDraft({ ...draft, isAvailable: event.target.checked })} /> Disponible à la commande</label>
                </div>
                <button className="button primary" type="submit" disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer le plat"}</button>
              </form>
              <div className="catalogue-list">
                {adminDishes.map((dish) => (
                  <article className="catalogue-card" key={dish.id}>
                    {dish.imageUrl ? <img src={dish.imageUrl} alt="" /> : <div className="catalogue-image-empty" aria-hidden="true">🍛</div>}
                    <div className="catalogue-details">
                      <div className="dish-title-row"><h2>{dish.name}</h2><strong className="price">{money(dish.priceCents)}</strong></div>
                      <p className="dish-description">{dish.description || "Aucune description"}</p>
                      <div className="catalogue-controls">
                        <label><input type="checkbox" checked={dish.isOnMenu} onChange={async (event) => {
                          try { await api(`/api/admin/dishes/${encodeURIComponent(dish.id)}`, { method: "PATCH", body: JSON.stringify({ name: dish.name, description: dish.description, allergens: dish.allergens, priceCents: dish.priceCents, isOnMenu: event.target.checked, isAvailable: dish.isAvailable }) }); await refreshAdminMenu(); }
                          catch (error) { setNotice(error instanceof Error ? error.message : "Le menu n'a pas pu être modifié."); }
                        }} /> Menu du jour</label>
                        <label><input type="checkbox" checked={dish.isAvailable} onChange={async (event) => {
                          try { await api(`/api/admin/dishes/${encodeURIComponent(dish.id)}`, { method: "PATCH", body: JSON.stringify({ name: dish.name, description: dish.description, allergens: dish.allergens, priceCents: dish.priceCents, isOnMenu: dish.isOnMenu, isAvailable: event.target.checked }) }); await refreshAdminMenu(); }
                          catch (error) { setNotice(error instanceof Error ? error.message : "La disponibilité n'a pas pu être modifiée."); }
                        }} /> Disponible</label>
                      </div>
                      <div className="catalogue-actions">
                        <button className="text-button" type="button" onClick={() => editDish(dish)}>Modifier</button>
                        <button className="text-button danger-link" type="button" onClick={() => void deleteDish(dish.id)}>Supprimer</button>
                      </div>
                    </div>
                  </article>
                ))}
                {!adminDishes.length && <div className="empty-state"><h2>Aucun plat dans le catalogue</h2><p>Ajoutez les fiches validées par le snack pour les publier au menu.</p></div>}
              </div>
            </section>
          ) : (
            <section className="orders-grid" aria-label="Commandes du jour" aria-live="polite">
              {orders.map((order) => (
                <article className="order-card" key={order.id}>
                  <div className="order-heading">
                    <div><p className="eyebrow">{serviceName(order.service)}</p><h2>{order.firstName} {order.lastName}</h2></div>
                    <span className={`order-status ${order.status.toLowerCase()}`}>{statusName(order.status)}</span>
                  </div>
                  <a className="order-phone" href={`tel:${order.phone.replace(/[^+\d]/g, "")}`}>{order.phone}</a>
                  <time className="order-time" dateTime={order.createdAt}>{new Intl.DateTimeFormat("fr-FR", { timeZone: "Indian/Reunion", hour: "2-digit", minute: "2-digit" }).format(new Date(order.createdAt))}</time>
                  <ul className="order-items">
                    {order.items.map((item, index) => <li key={`${item.name}-${index}`}><span>{item.quantity} × {item.name}</span><strong>{money(item.quantity * item.priceCents)}</strong></li>)}
                  </ul>
                  <div className="order-total"><span>Total à régler en espèces</span><strong>{money(order.totalCents)}</strong></div>
                  <div className="order-footer">
                    {order.status === "RECEIVED" && <button className="button primary" type="button" onClick={() => void updateOrder(order.id, "PREPARING")}>En préparation</button>}
                    {order.status === "PREPARING" && <button className="button primary" type="button" onClick={() => void updateOrder(order.id, "READY")}>Commande prête</button>}
                    {order.status === "READY" && <button className="button secondary" type="button" onClick={() => void updateOrder(order.id, "PICKED_UP")}>Marquer retirée</button>}
                    {order.status === "PICKED_UP" && <span className="muted">Commande retirée</span>}
                  </div>
                </article>
              ))}
              {!orders.length && <div className="empty-state"><h2>Aucune commande pour le moment</h2><p>Les nouvelles commandes apparaîtront ici automatiquement.</p></div>}
            </section>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Header />
      {notice && <div className="client-alert" role="alert">{notice}</div>}
      {clientPage === "menu" && (
        <main className="main client-main">
          <div className="menu-heading">
            <p className="eyebrow">Menu du jour / {menu.service === "EVENING" ? "soir" : "midi"}</p>
            <h1>Les caris du jour</h1>
            <p className="service-hours"><span aria-hidden="true">◷</span>{menu.service === "EVENING" ? "Commandes 16 h–19 h · Retrait 16 h–21 h" : "Commandes 9 h–11 h · Retrait 12 h–14 h"}</p>
          </div>
          {!menu.service && <div className="closed-note"><strong>Les commandes sont fermées pour le moment.</strong><span>Midi : 9 h–11 h · Soir : 16 h–19 h</span></div>}
          {loadingMenu ? <p className="loading">Chargement du menu…</p> : menu.dishes.length ? (
            <section className="dish-grid" aria-label="Plats du jour">
              {menu.dishes.map((dish) => (
                <DishCard key={dish.id} dish={dish} count={cart[dish.id] ?? 0}
                  onDetails={() => { setSelectedDishId(dish.id); setClientPage("dish"); }}
                  onAdd={() => changeQuantity(dish.id, 1)} />
              ))}
            </section>
          ) : <div className="empty-state"><h2>Le menu du jour arrive bientôt</h2><p>Les plats seront affichés ici dès que le snack les aura ajoutés.</p></div>}
          <p className="menu-footnote"><span aria-hidden="true">ℹ</span> Projet scolaire : plats et commandes fictifs. Aucun paiement ni retrait réel.</p>
          {cartCount > 0 && <div className="bottom-bar"><button className="button primary cart-button" type="button" onClick={() => setClientPage("cart")}><span>Voir le panier · {cartCount} {cartCount === 1 ? "plat" : "plats"}</span><strong>{money(cartTotal)}</strong></button></div>}
        </main>
      )}

      {clientPage === "dish" && selectedDish && (
        <main className="main detail-main">
          <button className="back-button" type="button" onClick={() => setClientPage("menu")}>‹ <span>Le menu</span></button>
          <section className="detail-layout">
            {selectedDish.imageUrl ? <img className="detail-photo" src={selectedDish.imageUrl} alt={selectedDish.name} /> : <div className="detail-photo detail-photo-empty" aria-hidden="true">🍛</div>}
            <div className="detail-info">
              <p className="eyebrow">Fiche repas</p>
              <div className="dish-title-row"><h1>{selectedDish.name}</h1><strong className="price">{money(selectedDish.priceCents)}</strong></div>
              <p className="detail-description">{selectedDish.description}</p>
              <div className="allergen-box"><span aria-hidden="true">⚠</span><div><strong>Allergènes</strong><p>{selectedDish.allergens || "La composition est à confirmer avec le snack."}</p></div></div>
              <span className={`status detail-status${selectedDish.isAvailable ? "" : " unavailable"}`}><span className="status-dot" aria-hidden="true" />{selectedDish.isAvailable ? "Disponible" : "Épuisé"}</span>
              {selectedDish.isAvailable && <button className="button primary detail-add" type="button" onClick={() => { changeQuantity(selectedDish.id, 1); setClientPage("menu"); }}>Ajouter au panier · {money(selectedDish.priceCents)}</button>}
            </div>
          </section>
        </main>
      )}

      {clientPage === "cart" && (
        <main className="main checkout-main">
          <button className="back-button" type="button" onClick={() => setClientPage("menu")}>‹ <span>Le menu</span></button>
          <div className="checkout-title"><p className="eyebrow">Service du {menu.service === "EVENING" ? "soir" : "midi"}</p><h1>Votre panier</h1><p className="muted">Commandes ouvertes de 9 h à 11 h et de 16 h à 19 h.</p></div>
          <div className="checkout-grid">
            <section className="panel cart-panel">
              <h2>Votre commande</h2>
              {cartItems.map((dish) => (
                <div className="cart-line" key={dish.id}>
                  <div><strong>{cart[dish.id]} × {dish.name}</strong><span>{money(dish.priceCents * cart[dish.id])}</span></div>
                  <div className="quantity-control">
                    <button type="button" aria-label={`Retirer une portion de ${dish.name}`} onClick={() => changeQuantity(dish.id, -1)}>−</button>
                    <span>{cart[dish.id]}</span>
                    <button type="button" aria-label={`Ajouter une portion de ${dish.name}`} onClick={() => changeQuantity(dish.id, 1)} disabled={cart[dish.id] >= 10}>+</button>
                  </div>
                </div>
              ))}
              {!cartItems.length && <p className="muted">Votre panier est vide.</p>}
              <div className="total-row"><span>Total</span><strong>{money(cartTotal)}</strong></div>
              <div className="pickup-callout"><span aria-hidden="true">▣</span><div><strong>Scénario de retrait fictif</strong><p>{menu.service ? pickupTime(menu.service) : "Les commandes sont fermées pour le moment."} · Aucun paiement réel.</p></div></div>
            </section>
            <form className="panel checkout-form" onSubmit={submitOrder}>
              <h2>Vos coordonnées</h2>
              <p className="muted">Aucun compte à créer. Tous les champs sont requis.</p>
              <div className="form-two">
                <label className="field">Prénom<input required autoComplete="given-name" maxLength={60} value={customer.firstName} onChange={(event) => setCustomer({ ...customer, firstName: event.target.value })} /></label>
                <label className="field">Nom<input required autoComplete="family-name" maxLength={60} value={customer.lastName} onChange={(event) => setCustomer({ ...customer, lastName: event.target.value })} /></label>
              </div>
              <label className="field">Téléphone<input required type="tel" autoComplete="tel" inputMode="tel" maxLength={20} placeholder="0692 XX XX XX" value={customer.phone} onChange={(event) => setCustomer({ ...customer, phone: event.target.value })} /></label>
              <p className="privacy-note">Démo scolaire : n’utilisez pas de vraies coordonnées. Prénom, nom, téléphone et commande sont stockés sur Cloudflare D1 pour tester le site, visibles dans l’espace gérant, puis supprimés après 30 jours.</p>
              <button className="button primary submit-order" type="submit" disabled={busy || !menu.service || !cartItems.length}>{busy ? "Transmission…" : `Valider la commande · ${money(cartTotal)}`}</button>
            </form>
          </div>
        </main>
      )}

      {clientPage === "confirmation" && confirmation && (
        <main className="main confirmation-main">
          <section className="confirmation-card">
            <div className="confirmation-check" aria-hidden="true">✓</div>
            <p className="eyebrow">Commande d’essai reçue</p>
            <h1>Merci, {customer.firstName} !</h1>
            <p>Votre commande de test a été enregistrée pour la démonstration. Elle ne sera pas préparée.</p>
            <div className="confirmation-items">
              {confirmation.items.map((item, index) => <div className="summary-item" key={`${item.name}-${index}`}><span>{item.quantity} × {item.name}</span><strong>{money(item.quantity * item.priceCents)}</strong></div>)}
              <div className="total-row"><span>Total à régler</span><strong>{money(confirmation.totalCents)}</strong></div>
            </div>
            <div className="pickup-callout"><span aria-hidden="true">▣</span><div><strong>Scénario de retrait fictif</strong><p>{pickupTime(confirmation.service)} · Aucun paiement ni retrait réel.</p></div></div>
            <button className="button secondary" type="button" onClick={() => { setClientPage("menu"); setConfirmation(null); setCustomer({ firstName: "", lastName: "", phone: "" }); void loadMenu(); }}>Revenir au menu</button>
          </section>
        </main>
      )}
      <footer className={`site-footer${clientPage === "menu" && cartCount > 0 ? " site-footer-with-cart" : ""}`}>
        <div className="site-footer-inner">
          <p className="site-footer-note"><strong>Projet scolaire.</strong> Ti Payet Food est une enseigne fictive ; aucune vente ni commande réelle n’est effectuée.</p>
          <details className="legal-details">
            <summary>Mentions légales et données personnelles</summary>
            <div className="legal-content">
              <section>
                <h2>À propos de ce site</h2>
                <p>Ti Payet Food, ses plats, ses prix, ses horaires et son point de retrait sont fictifs. Ce site est un prototype pédagogique de classe ; il n’existe pas d’entreprise, de restaurant ni de vendeur réel associé. L’éditeur est l’équipe du projet scolaire.</p>
                <p><strong>Hébergement :</strong> Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis. <a href="https://www.cloudflare.com/policies/terms/" target="_blank" rel="noreferrer">Coordonnées de l’hébergeur</a>.</p>
              </section>
              <section>
                <h2>Données des commandes de test</h2>
                <p>Le formulaire collecte le prénom, le nom, le téléphone et le contenu de la commande afin de tester le parcours. Ces données sont stockées dans la base Cloudflare D1 de l’environnement utilisé, accessibles depuis l’espace gérant protégé, puis supprimées automatiquement après 30 jours.</p>
                <p>N’entrez aucune coordonnée réelle : utilisez uniquement des données fictives. Les informations ne servent pas à une vente, à un retrait ou à une communication commerciale. Cloudflare fournit l’hébergement et sa <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noreferrer">politique de confidentialité</a> décrit ses propres traitements.</p>
              </section>
              <section>
                <h2>Conditions de démonstration</h2>
                <p>Les prix, moyens de paiement et créneaux de retrait affichés illustrent un scénario de classe. Aucune commande ne sera préparée, aucun paiement ne sera demandé et aucun retrait réel n’est possible.</p>
              </section>
            </div>
          </details>
        </div>
      </footer>
    </div>
  );
}

export default App;
