"use client";
/** สต็อกจำลองของต้นแบบ (บันทึกในเบราว์เซอร์) — Smart Inventory (คลังหลัก) + คลังสำรอง
 *  คลังสำรองเป็นรายการ CRUD (เจ้าของงาน 25 พ.ย. 2569) · catalog ที่กล่องเบิกอะไหล่ใช้ คำนวณยอดคลังสำรองจากรายการนี้
 *  อะไหล่ที่เพิ่มเองในคลังสำรอง (ไม่ได้โอนจาก Smart Inventory) แสดงในแท็บคลังสำรองด้วย · ไม่มีราคา (Smart Inventory ไม่ส่งราคา · EC-67) */
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { PART_CATALOG, type CatalogPart } from "../mock/parts";
import { canDeleteReserve, type ReserveDraft, type ReserveItem } from "../features/reserve/types";
import { nowStamp } from "../features/shared/time";

const BY = "กบค. (ผู้ใช้งานปัจจุบัน)";
const STORAGE_KEY = "vms-overhaul-reserve-stock-v1";
const SEED_AT = "20/11/2569 09:00";

/** ตั้งต้น: อะไหล่ที่มียอดคลังสำรองใน PART_CATALOG + 3 รายการแบบเอกสาร Smart Inventory (ไม่มีรหัสพัสดุ 2 รายการ) */
function seedReserves(): ReserveItem[] {
  const fromCatalog = PART_CATALOG.filter((p) => p.stock.spare > 0).map((p): ReserveItem => ({
    id: `rs-${p.id}`, matNo: p.code, matDetail: p.name, unit: p.unit, qty: p.stock.spare, price: p.price, partId: p.id, updatedAt: SEED_AT,
    moves: [{ at: SEED_AT, kind: "create", qty: p.stock.spare, balance: p.stock.spare, by: BY }],
  }));
  const manual = ([
    ["rs-seal-spool", null, "SEAL SPOOL UPPER CONTROL (1 ชุด มี 5 ก้าน 1 ก้านมี 3 ชิ้น)", "ชุด", 1, 2500, "ใช้กับรถกระเช้า UPPER CONTROL รุ่นเดิม"],
    ["rs-seal-room", null, "SEAL กั้นห้อง UPPER CONTROL (1 ชุดมี 40 ตัว)", "ชุด", 1, 1800, undefined],
    ["rs-ptt-hyd", "2370090010", "PTT HYDRAULIC 32,46", "ลิตร", 5, 120, "เก็บที่ชั้นวางน้ำมัน ห้องอะไหล่ 2"],
  ] as const).map(([id, matNo, matDetail, unit, qty, price, note]): ReserveItem => ({
    id, matNo, matDetail, unit, qty, price, note, updatedAt: SEED_AT, moves: [{ at: SEED_AT, kind: "create", qty, balance: qty, by: BY }],
  }));
  return [...fromCatalog, ...manual];
}

/** ผู้อนุมัติการเบิก 3 คน (ข้อมูลจำลอง ⚠ ไม่ใช่ข้อมูลจริง) — เจ้าของงาน 27 พ.ย. 2569: Smart Inventory ล็อกตามผู้เบิก (ยังไม่ชัวร์ → ต้นแบบใส่ค่าตั้งต้น แก้ได้)
 *  ผู้ตรวจ = หัวหน้าแผนกของผู้เบิก · หัวหน้าคลังพัสดุ = คนเดิมตามที่แต่งตั้ง · ผู้อนุมัติ = รอง ผอ. ที่ดูแลแผนกซ่อมที่ตั้งเบิก · ตัวแรกของแต่ละรายการ = ค่าตั้งต้น */
export interface ApproverOption { id: string; name: string; role: string; /** หน่วยงานของผู้อนุมัติ (จำลอง) — กรองตามหน่วยงานที่ login (D1) */ agency: string }
export const REQ_APPROVERS: Record<"inspector" | "storeHead" | "approver", ApproverOption[]> = {
  inspector: [
    { id: "510201", name: "นายเกรียงไกร ตัวอย่าง", role: "หัวหน้าแผนกซ่อมเครน", agency: "กบค." },
    { id: "510202", name: "นางสาวศิริพร ตัวอย่าง", role: "หัวหน้าแผนกซ่อมเครื่องยนต์", agency: "กบค." },
  ],
  storeHead: [
    { id: "520101", name: "นายอดิศร ตัวอย่าง", role: "หัวหน้าคลังพัสดุ", agency: "กบค." },
    { id: "520102", name: "นางสาวมาลัย ตัวอย่าง", role: "รักษาการหัวหน้าคลังพัสดุ", agency: "กบค." },
  ],
  approver: [
    { id: "530101", name: "นายปกรณ์ ตัวอย่าง", role: "รอง ผอ. กบค. (ดูแลแผนกซ่อม)", agency: "กบค." },
    { id: "530102", name: "นางวิไลวรรณ ตัวอย่าง", role: "รอง ผอ. กบค.", agency: "กบค." },
  ],
};

interface StockMovement {
  itemId?: string;
  matNo?: string;
  name?: string;
  unit?: string;
  price?: number;
  qty: number;
  operation: string;
}

interface StockApi {
  issue: (items: StockMovement[], reference: string) => boolean;
  receive: (items: StockMovement[], reference: string) => boolean;
  catalog: CatalogPart[];
  reserves: ReserveItem[];
  /** คืน id ของรายการ */
  saveReserve: (d: ReserveDraft, id?: string) => string;
  deleteReserve: (id: string, openRefs?: ReadonlySet<string>) => boolean;
}

const StockContext = createContext<StockApi>({ catalog: PART_CATALOG, reserves: [], issue: () => false, receive: () => false, saveReserve: () => "", deleteReserve: () => false });

export function PrototypeStockProvider({ children }: { children: ReactNode }) {
  const main: Record<string, number> = Object.fromEntries(PART_CATALOG.map((p) => [p.id, p.stock.main]));
  const [reserves, setReserveState] = useState<ReserveItem[]>(seedReserves);
  const current = useRef(reserves);
  useEffect(() => {
    const restore = (value: string | null) => {
      try {
        const data: unknown = value ? JSON.parse(value) : seedReserves();
        if (!Array.isArray(data)) return;
        current.current = data;
        setReserveState(data);
      } catch {
        // Keep the current mock rows when browser storage is unavailable.
      }
    };
    try { restore(window.localStorage.getItem(STORAGE_KEY)); } catch { /* Use the mock seed. */ }
    const sync = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) restore(event.newValue);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function setReserves(update: (items: ReserveItem[]) => ReserveItem[]) {
    current.current = update(current.current);
    setReserveState(current.current);
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current.current)); } catch { /* Memory fallback. */ }
  }

  function move(items: StockMovement[], reference: string, kind: "issue" | "return"): boolean {
    const next = [...current.current];
    const at = nowStamp();
    for (const item of items) {
      const existing = next.find((r) => r.moves.some((m) => m.operation === item.operation)) ?? next.find((r) => !r.deleted &&
        ((item.itemId && (r.id === item.itemId || r.partId === item.itemId)) ||
          (!item.itemId && item.matNo && r.matNo === item.matNo)));
      const previous = next.flatMap((r) => r.moves).filter((m) => m.operation === item.operation);
      if (kind === "issue" && previous.length) continue;
      const delta = kind === "issue" ? -item.qty : item.qty - previous.reduce((sum, m) => sum + m.qty, 0);
      if (!delta) continue;
      if (!existing && (kind === "issue" || !item.name || !item.unit)) return false;
      const row: ReserveItem = existing ?? {
        id: crypto.randomUUID(), matNo: item.matNo || null, matDetail: item.name!,
        unit: item.unit!, price: item.price ?? 0, qty: 0, updatedAt: at, moves: [],
      };
      const balance = row.qty + delta;
      if (balance < 0) return false;
      const updated: ReserveItem = {
        ...row, deleted: false, qty: balance, updatedAt: at,
        moves: [...row.moves, { at, kind, qty: delta, balance, by: BY, reference, operation: item.operation }],
      };
      if (existing) next[next.indexOf(existing)] = updated;
      else next.push(updated);
    }
    setReserves(() => next);
    return true;
  }

  const catalog = useMemo<CatalogPart[]>(() => {
    const live = reserves.filter((r) => !r.deleted);
    const linked = PART_CATALOG.map((p) => ({ ...p, stock: { main: main[p.id] ?? 0, spare: live.filter((r) => r.partId === p.id).reduce((s, r) => s + r.qty, 0) } }));
    const own = live.filter((r) => !r.partId).map((r): CatalogPart => ({ id: r.id, name: r.matDetail, code: r.matNo ?? "", unit: r.unit, price: r.price, cat: "body", stock: { main: 0, spare: r.qty }, reserveOnly: true }));
    return [...linked, ...own];
  }, [main, reserves]);

  function saveReserve(d: ReserveDraft, id?: string) {
    const at = nowStamp();
    const fields = { matNo: d.matNo || null, matDetail: d.matDetail, unit: d.unit, price: d.price, note: d.note || undefined };
    if (id) {
      setReserves((rs) => rs.map((r) => {
        if (r.id !== id) return r;
        const delta = d.qty - r.qty;
        return { ...r, ...fields, qty: d.qty, updatedAt: delta ? at : r.updatedAt, moves: delta ? [...r.moves, { at, kind: "adjust", qty: delta, balance: d.qty, by: BY, note: d.note || undefined }] : r.moves };
      }));
      return id;
    }
    const newId = crypto.randomUUID();
    setReserves((rs) => [...rs, { id: newId, ...fields, qty: d.qty, updatedAt: at, moves: [{ at, kind: "create", qty: d.qty, balance: d.qty, by: BY, note: d.note || undefined }] }]);
    return newId;
  }

  function deleteReserve(id: string, openRefs?: ReadonlySet<string>) {
    const r = current.current.find((item) => item.id === id && !item.deleted);
    if (!r || !canDeleteReserve(r, openRefs)) return false;
    setReserves((rs) => rs.map((x) => (x.id === id ? { ...x, deleted: true } : x)));
    return true;
  }

  return <StockContext.Provider value={{ catalog, reserves, saveReserve, deleteReserve, issue: (items, reference) => move(items, reference, "issue"), receive: (items, reference) => move(items, reference, "return") }}>{children}</StockContext.Provider>;
}

export const usePrototypeStock = () => useContext(StockContext);
