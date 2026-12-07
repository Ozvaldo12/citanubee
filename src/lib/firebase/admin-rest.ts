import "server-only";

import { createSign } from "node:crypto";
import { readFileSync } from "node:fs";

type ServiceAccount = {
  project_id: string;
  private_key: string;
  client_email: string;
  token_uri?: string;
};

export type FirestoreValue = {
  stringValue?: string;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number;
  timestampValue?: string;
  nullValue?: null;
  mapValue?: { fields?: Record<string, FirestoreValue> };
  arrayValue?: { values?: FirestoreValue[] };
};

export type FirestoreInput =
  | string
  | number
  | boolean
  | null
  | Date
  | FirestoreInput[]
  | { [key: string]: FirestoreInput | undefined };

export type FirestoreDocument = {
  name: string;
  fields?: Record<string, FirestoreValue>;
  createTime?: string;
  updateTime?: string;
};

let accountCache: ServiceAccount | null = null;
let tokenCache: { value: string; expiresAt: number } | null = null;

function serviceAccount() {
  if (accountCache) return accountCache;

  const inline = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const path = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (!inline && !path) {
    throw new Error("Falta configurar la cuenta de servicio de Firebase.");
  }

  const parsed = JSON.parse(
    inline ?? readFileSync(path!, "utf8"),
  ) as ServiceAccount;
  if (
    !parsed.project_id ||
    !parsed.client_email ||
    !parsed.private_key ||
    parsed.project_id !== "citanube"
  ) {
    throw new Error(
      "La cuenta de servicio de Firebase no pertenece a CitaNube.",
    );
  }

  accountCache = parsed;
  return parsed;
}

function base64Url(value: string | Buffer) {
  return Buffer.from(value)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

async function accessToken() {
  if (tokenCache && tokenCache.expiresAt > Date.now() + 60_000) {
    return tokenCache.value;
  }

  const account = serviceAccount();
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64Url(
    JSON.stringify({
      iss: account.client_email,
      sub: account.client_email,
      aud: account.token_uri ?? "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
      scope: "https://www.googleapis.com/auth/datastore",
    }),
  );
  const unsigned = `${header}.${claims}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsigned);
  signer.end();
  const assertion = `${unsigned}.${base64Url(signer.sign(account.private_key))}`;

  const response = await fetch(
    account.token_uri ?? "https://oauth2.googleapis.com/token",
    {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion,
      }),
      cache: "no-store",
    },
  );
  const payload = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
    error_description?: string;
  };
  if (!response.ok || !payload.access_token) {
    throw new Error(
      payload.error_description ?? "Firebase rechazó la cuenta de servicio.",
    );
  }

  tokenCache = {
    value: payload.access_token,
    expiresAt: Date.now() + (payload.expires_in ?? 3600) * 1000,
  };
  return tokenCache.value;
}

function documentsBase() {
  const { project_id } = serviceAccount();
  return `https://firestore.googleapis.com/v1/projects/${project_id}/databases/(default)/documents`;
}

async function firestoreFetch(path: string, init?: RequestInit) {
  const response = await fetch(`${documentsBase()}${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${await accessToken()}`,
      "content-type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(
      payload?.error?.message ?? `Firestore respondió ${response.status}.`,
    );
  }
  return response;
}

export async function queryDocuments(
  collectionId: string,
  fieldPath: string,
  stringValue: string,
) {
  const response = await firestoreFetch(":runQuery", {
    method: "POST",
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        where: {
          fieldFilter: {
            field: { fieldPath },
            op: "EQUAL",
            value: { stringValue },
          },
        },
      },
    }),
  });
  const rows = (await response.json()) as Array<{
    document?: FirestoreDocument;
  }>;
  return rows.flatMap((row) => (row.document ? [row.document] : []));
}

export async function listDocuments(collectionId: string) {
  const response = await firestoreFetch(`/${collectionId}?pageSize=100`);
  const payload = (await response.json()) as {
    documents?: FirestoreDocument[];
  };
  return payload.documents ?? [];
}

export async function getDocument(collectionId: string, id: string) {
  const response = await firestoreFetch(
    `/${collectionId}/${encodeURIComponent(id)}`,
  );
  return (await response.json()) as FirestoreDocument;
}

export async function updateBooleanField(
  collectionId: string,
  id: string,
  fieldPath: string,
  value: boolean,
) {
  await firestoreFetch(
    `/${collectionId}/${encodeURIComponent(id)}?updateMask.fieldPaths=${encodeURIComponent(fieldPath)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        fields: { [fieldPath]: { booleanValue: value } },
      }),
    },
  );
}

function toFirestoreValue(value: FirestoreInput): FirestoreValue {
  if (value === null) return { nullValue: null };
  if (value instanceof Date) return { timestampValue: value.toISOString() };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") {
    return Number.isInteger(value)
      ? { integerValue: String(value) }
      : { doubleValue: value };
  }
  if (Array.isArray(value)) {
    return { arrayValue: { values: value.map(toFirestoreValue) } };
  }
  return {
    mapValue: {
      fields: Object.fromEntries(
        Object.entries(value).flatMap(([key, nested]) =>
          nested === undefined ? [] : [[key, toFirestoreValue(nested)]],
        ),
      ),
    },
  };
}

function encodeFields(fields: Record<string, FirestoreInput>) {
  return Object.fromEntries(
    Object.entries(fields).map(([key, value]) => [
      key,
      toFirestoreValue(value),
    ]),
  );
}

export async function setDocument(
  collectionId: string,
  id: string,
  fields: Record<string, FirestoreInput>,
) {
  const response = await firestoreFetch(
    `/${collectionId}/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ fields: encodeFields(fields) }),
    },
  );
  return (await response.json()) as FirestoreDocument;
}

export async function deleteDocument(collectionId: string, id: string) {
  await firestoreFetch(`/${collectionId}/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function deleteDocumentsByQuery(
  collectionId: string,
  fieldPath: string,
  stringValue: string,
) {
  const documents = await queryDocuments(collectionId, fieldPath, stringValue);
  await Promise.all(
    documents.map((document) =>
      deleteDocument(collectionId, documentId(document)),
    ),
  );
  return documents.map(documentId);
}

export function documentId(document: FirestoreDocument) {
  return document.name.split("/").at(-1) ?? document.name;
}

export function fieldValue(value?: FirestoreValue): unknown {
  if (!value) return undefined;
  if ("stringValue" in value) return value.stringValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("timestampValue" in value) return value.timestampValue;
  if ("nullValue" in value) return null;
  if (value.arrayValue) return (value.arrayValue.values ?? []).map(fieldValue);
  if (value.mapValue) {
    return Object.fromEntries(
      Object.entries(value.mapValue.fields ?? {}).map(([key, nested]) => [
        key,
        fieldValue(nested),
      ]),
    );
  }
  return undefined;
}
