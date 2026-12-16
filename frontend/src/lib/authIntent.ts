/**
 * A guest can start an action (add to cart, save to wishlist) that requires an
 * account. The intent is kept in sessionStorage so it survives the redirect to
 * the auth page, a full page reload, and the Google OAuth round-trip.
 */

const STORAGE_KEY = "sajilomart.auth-intent";
const TTL_MS = 15 * 60 * 1000;

export interface CartIntentAction {
  type: "add-to-cart";
  productId: string;
  quantity: number;
}

export interface WishlistIntentAction {
  type: "wishlist-add";
  productId: string;
}

export type AuthIntentAction = CartIntentAction | WishlistIntentAction;

export interface AuthIntent {
  action: AuthIntentAction | null;
  redirectTo: string;
  createdAt: number;
}

export interface AuthIntentInput {
  action: AuthIntentAction | null;
  redirectTo: string;
}

function getStorage(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function isAuthIntentAction(value: unknown): value is AuthIntentAction {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as { type?: unknown; productId?: unknown; quantity?: unknown };

  if (typeof candidate.productId !== "string" || candidate.productId.length === 0) {
    return false;
  }

  if (candidate.type === "wishlist-add") {
    return true;
  }

  return (
    candidate.type === "add-to-cart" &&
    typeof candidate.quantity === "number" &&
    Number.isFinite(candidate.quantity) &&
    candidate.quantity >= 1
  );
}

function parseIntents(raw: string | null): AuthIntent | null {
  if (raw === null) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (typeof parsed !== "object" || parsed === null) {
      return null;
    }

    const candidate = parsed as Partial<AuthIntent>;

    if (
      typeof candidate.redirectTo !== "string" ||
      typeof candidate.createdAt !== "number"
    ) {
      return null;
    }

    if (candidate.action !== null && !isAuthIntentAction(candidate.action)) {
      return null;
    }

    return {
      action: candidate.action,
      redirectTo: candidate.redirectTo,
      createdAt: candidate.createdAt,
    };
  } catch {
    return null;
  }
}

export function saveAuthIntent({ action, redirectTo }: AuthIntentInput): void {
  const storage = getStorage();

  if (storage === null) {
    return;
  }

  try {
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ action, redirectTo, createdAt: Date.now() }),
    );
  } catch {
    // Storage can be unavailable or full; the flow still works without it.
  }
}

export function readAuthIntent(): AuthIntent | null {
  const storage = getStorage();

  if (storage === null) {
    return null;
  }

  const intent = parseIntents(storage.getItem(STORAGE_KEY));

  if (intent === null) {
    clearAuthIntent();
    return null;
  }

  if (Date.now() - intent.createdAt > TTL_MS) {
    clearAuthIntent();
    return null;
  }

  return intent;
}

export function consumeAuthIntent(): AuthIntent | null {
  const intent = readAuthIntent();
  clearAuthIntent();
  return intent;
}

export function clearAuthIntent(): void {
  const storage = getStorage();

  if (storage === null) {
    return;
  }

  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to do: the intent is best-effort state.
  }
}

/** Where the user should land once the pending action has been replayed. */
export function redirectPathForAction(action: AuthIntentAction): string {
  return action.type === "add-to-cart" ? "/cart" : "/wishlist";
}
