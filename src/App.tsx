import { useEffect, useState } from "react";
import { api } from "./api";
import type { AdminDish, Dish, MenuResponse, Order, OrderStatus, Service } from "./types";

type ClientPage = "menu" | "dish";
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
  return (
    <>
      <div className="top-pattern" aria-hidden="true" />
      <header className={`app-header${admin ? " app-header-admin" : ""}`}>
        <Brand admin={admin} />
        {children ?? <span className="brand-chip">Snack péi</span>}
      </header>
    </>
  );
}

function DishCard({ dish, onDetails }: {
  dish: Dish;
  onDetails: () => void;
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
  const [selectedDishId, setSelectedDishId] = useState<string | null>(null);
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
                  <label><input type="checkbox" checked={draft.isAvailable} onChange={(event) => setDraft({ ...draft, isAvailable: event.target.checked })} /> Disponible</label>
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
              {!orders.length && <div className="empty-state"><h2>Aucune commande enregistrée</h2><p>La création de commandes depuis le site client est désactivée.</p></div>}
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
            <p className="eyebrow">Menu du jour</p>
            <h1>Les caris du jour</h1>
          </div>
          {loadingMenu ? <p className="loading">Chargement du menu…</p> : menu.dishes.length ? (
            <section className="dish-grid" aria-label="Plats du jour">
              {menu.dishes.map((dish) => (
                <DishCard key={dish.id} dish={dish}
                  onDetails={() => { setSelectedDishId(dish.id); setClientPage("dish"); }} />
              ))}
            </section>
          ) : <div className="empty-state"><h2>Le menu du jour arrive bientôt</h2><p>Les plats seront affichés ici dès que le snack les aura ajoutés.</p></div>}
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
            </div>
          </section>
        </main>
      )}
      <footer className="site-footer">
        <div className="site-footer-inner">
          <details className="legal-details">
            <summary>Mentions légales et données personnelles</summary>
            <div className="legal-content">
              <section>
                <h2>Hébergement</h2>
                <p><strong>Hébergement :</strong> Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis. <a href="https://www.cloudflare.com/policies/terms/" target="_blank" rel="noreferrer">Coordonnées de l’hébergeur</a>.</p>
              </section>
              <section>
                <h2>Données personnelles</h2>
                <p>Le site client ne propose pas de formulaire de commande et ne collecte pas de coordonnées client. L’hébergeur peut traiter des données techniques de connexion selon sa <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noreferrer">politique de confidentialité</a>.</p>
              </section>
            </div>
          </details>
        </div>
      </footer>
    </div>
  );
}

export default App;
