import crypto from "node:crypto";

interface ServiceAccount {
  project_id: string;
  client_email: string;
  private_key: string;
  token_uri?: string;
}

interface TokenCache {
  token: string;
  expiresAt: number;
}

let cachedToken: TokenCache | null = null;

function cleanEnv(val: string | undefined): string {
  if (!val) return "";
  const trimmed = val.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function getFirebaseServiceAccount(): ServiceAccount | null {
  const rawJson = cleanEnv(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson) as ServiceAccount;
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return {
          ...parsed,
          project_id: cleanEnv(parsed.project_id),
          client_email: cleanEnv(parsed.client_email),
          private_key: parsed.private_key.replace(/\\n/g, "\n"),
        };
      }
    } catch {
      // ignore invalid JSON
    }
  }

  const projectId = cleanEnv(process.env.FIREBASE_PROJECT_ID);
  const clientEmail = cleanEnv(process.env.FIREBASE_CLIENT_EMAIL);
  const privateKey = cleanEnv(process.env.FIREBASE_PRIVATE_KEY);

  if (projectId && clientEmail && privateKey) {
    return {
      project_id: projectId,
      client_email: clientEmail,
      private_key: privateKey.replace(/\\n/g, "\n"),
    };
  }
  return null;
}

export function isFirebaseConfigured(): boolean {
  return getFirebaseServiceAccount() !== null;
}

export function isReadOnlyCloudWithoutFirebase(): boolean {
  return Boolean(process.env.VERCEL && !isFirebaseConfigured());
}

export async function getFirebaseAccessToken(): Promise<{
  token: string;
  projectId: string;
}> {
  const sa = getFirebaseServiceAccount();
  if (!sa) {
    throw new Error("Firebase service account is not configured.");
  }

  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.expiresAt > now + 60) {
    return { token: cachedToken.token, projectId: sa.project_id };
  }

  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString(
    "base64url"
  );
  const claims = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      scope: "https://www.googleapis.com/auth/datastore",
      aud: sa.token_uri || "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    })
  ).toString("base64url");

  const unsigned = `${header}.${claims}`;
  const signature = crypto
    .createSign("RSA-SHA256")
    .update(unsigned)
    .sign(sa.private_key, "base64url");

  const assertion = `${unsigned}.${signature}`;

  const res = await fetch(sa.token_uri || "https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Firebase OAuth failed: ${res.status}`);
  }

  const data = (await res.json()) as { access_token: string; expires_in?: number };
  cachedToken = {
    token: data.access_token,
    expiresAt: now + (data.expires_in ?? 3500),
  };

  return { token: data.access_token, projectId: sa.project_id };
}

type FirestoreValue =
  | { nullValue: null }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { stringValue: string }
  | { arrayValue: { values?: FirestoreValue[] } }
  | { mapValue: { fields?: Record<string, FirestoreValue> } };

export function toFirestoreValue(val: unknown): FirestoreValue {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === "boolean") return { booleanValue: val };
  if (typeof val === "number") {
    return Number.isInteger(val)
      ? { integerValue: String(val) }
      : { doubleValue: val };
  }
  if (typeof val === "string") return { stringValue: val };
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.map((item) => toFirestoreValue(item)),
      },
    };
  }
  if (typeof val === "object") {
    const fields: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

export function fromFirestoreValue(val: FirestoreValue | undefined): unknown {
  if (!val) return null;
  if ("nullValue" in val) return null;
  if ("booleanValue" in val) return val.booleanValue;
  if ("integerValue" in val) return Number(val.integerValue);
  if ("doubleValue" in val) return val.doubleValue;
  if ("stringValue" in val) return val.stringValue;
  if ("arrayValue" in val) {
    return (val.arrayValue.values ?? []).map((v) => fromFirestoreValue(v));
  }
  if ("mapValue" in val) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val.mapValue.fields ?? {})) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return null;
}

function docUrl(projectId: string, collectionPath: string, docId: string): string {
  return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/(default)/documents/${collectionPath}/${encodeURIComponent(docId)}`;
}

export async function firestoreGetDoc<T>(
  collectionPath: string,
  docId: string
): Promise<T | null> {
  const { token, projectId } = await getFirebaseAccessToken();
  const res = await fetch(docUrl(projectId, collectionPath, docId), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Firestore GET ${collectionPath}/${docId} failed: ${res.status}`);
  }
  const json = (await res.json()) as { fields?: Record<string, FirestoreValue> };
  return fromFirestoreValue({ mapValue: { fields: json.fields ?? {} } }) as T;
}

export async function firestoreSetDoc(
  collectionPath: string,
  docId: string,
  data: Record<string, unknown>
): Promise<void> {
  const { token, projectId } = await getFirebaseAccessToken();
  const encoded = toFirestoreValue(data);
  const fields = "mapValue" in encoded ? encoded.mapValue.fields ?? {} : {};
  const res = await fetch(docUrl(projectId, collectionPath, docId), {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fields }),
    cache: "no-store",
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(
      `Firestore PATCH ${collectionPath}/${docId} failed: ${res.status} ${errText}`
    );
  }
}

export async function firestoreListCollection<T>(
  collectionPath: string
): Promise<Array<T & { id: string }>> {
  const { token, projectId } = await getFirebaseAccessToken();
  const base = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/(default)/documents/${collectionPath}?pageSize=200`;
  const res = await fetch(base, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 404) return [];
  if (!res.ok) {
    throw new Error(`Firestore LIST ${collectionPath} failed: ${res.status}`);
  }
  const json = (await res.json()) as {
    documents?: Array<{ name: string; fields?: Record<string, FirestoreValue> }>;
  };
  return (json.documents ?? []).map((doc) => {
    const id = doc.name.split("/").pop() || "";
    const parsed = fromFirestoreValue({
      mapValue: { fields: doc.fields ?? {} },
    }) as T;
    return { ...parsed, id };
  });
}

export async function firestoreDeleteDoc(
  collectionPath: string,
  docId: string
): Promise<void> {
  const { token, projectId } = await getFirebaseAccessToken();
  const res = await fetch(docUrl(projectId, collectionPath, docId), {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok && res.status !== 404) {
    throw new Error(`Firestore DELETE ${collectionPath}/${docId} failed: ${res.status}`);
  }
}
