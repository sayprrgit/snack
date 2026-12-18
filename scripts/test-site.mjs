#!/usr/bin/env node
import assert from "node:assert/strict";

const DEFAULT_BASE_URL = "https://snack-ti-payet.snack-ti-payet.workers.dev";
const TIMEOUT_MS = 30_000;

function readBaseUrl(args) {
  if (args.length === 1 && args[0] === "--help") {
    console.log("Usage: npm run test:site -- [--base-url URL]");
    console.log("Default: " + DEFAULT_BASE_URL);
    process.exit(0);
  }
  if (args.length !== 0 && (args.length !== 2 || args[0] !== "--base-url")) {
    throw new Error("Usage: npm run test:site -- [--base-url URL]");
  }

  const url = new URL(args.length === 2 ? args[1] : DEFAULT_BASE_URL);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("L’URL doit être une origine HTTP(S), sans identifiants, chemin ni paramètres.");
  }
  return url;
}

let base;
try {
  base = readBaseUrl(process.argv.slice(2));
} catch (error) {
  console.error(error instanceof Error ? error.message : "Arguments invalides.");
  process.exit(2);
}

const baseUrl = base.origin;
const isLocal = ["localhost", "127.0.0.1", "::1", "[::1]"].includes(base.hostname);
const timeoutSignal = () => AbortSignal.timeout(TIMEOUT_MS);
const request = (path) => fetch(new URL(path, baseUrl), {
  method: "GET",
  redirect: "manual",
  headers: { accept: "text/html, application/json" },
  signal: timeoutSignal()
});

let passed = 0;
let failed = 0;

async function check(name, run) {
  try {
    const details = await run();
    passed += 1;
    console.log("[OK] " + name + " — " + details);
  } catch (error) {
    failed += 1;
    console.error("[ÉCHEC] " + name + " — " + (error instanceof Error ? error.message : "erreur inconnue"));
  }
}

async function expectJson(response, path) {
  assert.match(response.headers.get("content-type") ?? "", /application\/json/i, path + " doit renvoyer du JSON.");
  return response.json();
}

function expectAccessRedirect(response, path) {
  assert.ok(response.status >= 300 && response.status < 400, path + " doit rediriger vers Cloudflare Access.");
  const location = response.headers.get("location");
  assert.ok(location, path + " ne fournit pas de destination de redirection.");
  assert.ok(new URL(location, baseUrl).hostname.endsWith(".cloudflareaccess.com"), path + " ne redirige pas vers Cloudflare Access.");
}

console.log("Test HTTP — commandes attendues désactivées — " + baseUrl);

await check("Accueil public", async () => {
  const response = await request("/");
  assert.equal(response.status, 200, "La page d’accueil doit répondre HTTP 200.");
  assert.match(response.headers.get("content-type") ?? "", /text\/html/i, "La page d’accueil doit être du HTML.");
  const html = await response.text();
  assert.match(html, /<title>Ti Payet Food/i, "Le titre Ti Payet Food est absent.");
  assert.match(html, /id=["']root["']/, "Le point de montage de l’application est absent.");
  return "HTML reçu";
});

await check("Fichier JavaScript du site", async () => {
  const response = await request("/");
  assert.equal(response.status, 200, "La page d’accueil doit répondre HTTP 200.");
  const html = await response.text();
  const scriptPath = html.match(/<script\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1];
  assert.ok(scriptPath, "Aucun script JavaScript n’est déclaré sur la page.");
  const scriptUrl = new URL(scriptPath, baseUrl);
  assert.equal(scriptUrl.origin, baseUrl, "Le script principal doit être servi par le site testé.");
  const asset = await request(scriptUrl.pathname + scriptUrl.search);
  assert.equal(asset.status, 200, "Le script principal doit répondre HTTP 200.");
  assert.ok((await asset.arrayBuffer()).byteLength > 0, "Le script principal est vide.");
  return "script servi en HTTP 200";
});

await check("API du menu public", async () => {
  const response = await request("/api/menu");
  assert.equal(response.status, 200, "Le menu public doit répondre HTTP 200.");
  const menu = await expectJson(response, "/api/menu");
  assert.ok(menu && Array.isArray(menu.dishes), "Le menu doit contenir une liste dishes.");
  assert.ok(menu.service === null || menu.service === "MIDDAY" || menu.service === "EVENING", "Le service doit être MIDDAY, EVENING ou null.");
  assert.match(menu.businessDate ?? "", /^\d{4}-\d{2}-\d{2}$/, "La date métier doit être au format AAAA-MM-JJ.");
  for (const dish of menu.dishes) {
    assert.ok(typeof dish.id === "string" && dish.id.length > 0, "Un plat n’a pas d’identifiant.");
    assert.ok(typeof dish.name === "string" && dish.name.length > 0, "Un plat n’a pas de nom.");
    assert.ok(typeof dish.description === "string" && typeof dish.allergens === "string", "Les champs description/allergènes sont invalides.");
    assert.ok(Number.isInteger(dish.priceCents) && dish.priceCents >= 1, "Le prix d’un plat doit être un nombre entier de centimes.");
    assert.ok(typeof dish.isAvailable === "boolean", "La disponibilité d’un plat est invalide.");
    assert.ok(dish.imageUrl === null || typeof dish.imageUrl === "string", "L’URL photo d’un plat est invalide.");
  }
  if (menu.service && menu.dishes.length === 0) {
    console.warn("[AVERTISSEMENT] Aucun plat publié pour le service en cours; le menu client sera vide.");
  }
  return menu.dishes.length + " plat(s), service " + (menu.service ?? "fermé");
});

await check("Création de commande désactivée", async () => {
  const response = await fetch(new URL("/api/orders", baseUrl), {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ firstName: "Test", lastName: "Recette", phone: "0600000000", items: [] }),
    signal: timeoutSignal(),
  });
  assert.equal(response.status, 410, "L’API de commande doit rester désactivée et ne pas créer d’enregistrement.");
  const body = await expectJson(response, "/api/orders");
  assert.ok(typeof body.error === "string" && body.error.length > 0, "L’API désactivée doit renvoyer une erreur contrôlée.");
  return "HTTP 410, aucune commande acceptée";
});

if (isLocal) {
  console.log("[IGNORÉ] Contrôles Access : le mode local désactive volontairement l’authentification gérant.");
} else {
  await check("Protection de la page gérant", async () => {
    const response = await request("/admin");
    expectAccessRedirect(response, "/admin");
    return "redirection vers Cloudflare Access";
  });

  for (const path of ["/api/admin/dishes", "/api/admin/orders"]) {
    await check("Protection de " + path, async () => {
      const response = await request(path);
      if (response.status >= 300 && response.status < 400) {
        expectAccessRedirect(response, path);
        return "redirection vers Cloudflare Access";
      }
      assert.equal(response.status, 401, path + " doit refuser une session absente avec HTTP 401.");
      const body = await expectJson(response, path);
      assert.ok(typeof body.error === "string" && body.error.length > 0, path + " doit renvoyer une erreur contrôlée.");
      return "accès refusé sans session";
    });
  }
}

console.log(passed + " contrôle(s) réussi(s), " + failed + " échec(s).");
if (failed > 0) process.exitCode = 1;
