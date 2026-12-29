import fs from 'fs';
import path from 'path';

export interface CustomDesignRequest {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  designImage: string;
  designFileName: string;
  instructions: string;
  status: 'pending' | 'quoted' | 'ordered' | 'rejected';
  quotedAmount?: number;
  adminNote?: string;
  addressSummary?: string;
  orderId?: string;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const REQUESTS_FILE = path.join(DATA_DIR, 'custom-requests.json');

function readRequests(): CustomDesignRequest[] {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(REQUESTS_FILE)) {
    fs.writeFileSync(REQUESTS_FILE, JSON.stringify([], null, 2), 'utf-8');
    return [];
  }
  try {
    const raw = fs.readFileSync(REQUESTS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRequests(list: CustomDesignRequest[]) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(REQUESTS_FILE, JSON.stringify(list, null, 2), 'utf-8');
}

export function getAllCustomRequests(email?: string): CustomDesignRequest[] {
  const list = readRequests();
  if (!email) return list;
  const target = email.trim().toLowerCase();
  return list.filter((r) => r.customerEmail.trim().toLowerCase() === target);
}

export function createCustomRequest(
  input: Partial<CustomDesignRequest>
): CustomDesignRequest {
  const list = readRequests();
  const id = `CDR-${Math.floor(1000 + Math.random() * 9000)}`;
  const req: CustomDesignRequest = {
    id,
    productId: String(input.productId || ''),
    productName: String(input.productName || 'Custom Object'),
    productImage: String(input.productImage || '/images/project-living.jpg'),
    customerName: String(input.customerName || 'Guest Collector').trim(),
    customerEmail: String(input.customerEmail || '').trim(),
    customerPhone: String(input.customerPhone || '').trim(),
    designImage: String(input.designImage || ''),
    designFileName: String(input.designFileName || 'custom-design'),
    instructions: String(input.instructions || '').trim(),
    status: 'pending',
    createdAt: new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
  };
  writeRequests([req, ...list]);
  return req;
}

export function updateCustomRequestById(
  id: string,
  patch: Partial<CustomDesignRequest>
): CustomDesignRequest | null {
  const list = readRequests();
  const idx = list.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  const updated: CustomDesignRequest = {
    ...list[idx],
    ...patch,
    id: list[idx].id,
  };
  list[idx] = updated;
  writeRequests(list);
  return updated;
}

export function deleteCustomRequestById(id: string): boolean {
  const list = readRequests();
  const next = list.filter((r) => r.id !== id);
  if (next.length === list.length) return false;
  writeRequests(next);
  return true;
}
