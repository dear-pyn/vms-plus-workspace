/** ทางเข้าต้นแบบแยกฉบับ (เจ้าของงาน 30 พ.ย. 2569)
 *  v1 = ฉบับหลักบน main (ราก) · v2 = preview ของ branch <domain>-v2 ที่ /preview/<branch>/ (ดู .github/workflows/pages.yml)
 *  ลิงก์ข้าม basePath จึงต้องคิดจากรากของเว็บ ไม่ใช้ next/link */
export type ProtoVersion = { id: string; label: string; note: string; branch?: string; path: string };
export type ProtoEntry = { domain: string; name: string; versions: ProtoVersion[] };

export const PROTO_ENTRIES: ProtoEntry[] = [
  {
    domain: "overhaul",
    name: "Overhaul",
    versions: [
      { id: "v1", label: "v1", note: "ฉบับปัจจุบัน", path: "/prototypes/overhaul/" },
      { id: "v2", label: "v2", note: "ฉบับรอรีวิว", branch: "overhaul-v2", path: "/prototypes/overhaul/" },
    ],
  },
  {
    domain: "repair",
    name: "Repair",
    versions: [
      { id: "v1", label: "v1", note: "ฉบับปัจจุบัน", path: "/prototypes/repair/" },
      { id: "v2", label: "v2", note: "ฉบับรอรีวิว", branch: "repair-v2", path: "/prototypes/repair/" },
    ],
  },
];

/** รากของเว็บ: ตัด /preview/<branch> ออกจาก basePath ถ้าหน้านี้อยู่ใน preview */
export function siteRoot(basePath = process.env.NEXT_PUBLIC_BASE_PATH || ""): string {
  return basePath.replace(/\/preview\/[^/]+$/, "");
}

export function versionHref(v: ProtoVersion, basePath = process.env.NEXT_PUBLIC_BASE_PATH || ""): string {
  /* รันในเครื่อง (ไม่มี basePath): ไม่มีโฟลเดอร์ /preview/<branch>/ — เปิดต้นแบบของ branch ที่ checkout อยู่ */
  if (!basePath) return v.path;
  return `${siteRoot(basePath)}${v.branch ? `/preview/${v.branch}` : ""}${v.path}`;
}
