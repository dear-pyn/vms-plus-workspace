figma.showUI(__html__, { width: 420, height: 330 });

const palette = {
  terminal: ["ELLIPSE", 96, 96, "#FFFFFF", "#757575"],
  action: ["ELLIPSE", 150, 150, "#C2E5FF", "#3DADFF"],
  decision: ["DIAMOND", 150, 150, "#DCCCFF", "#874FFF"],
  display: ["ROUNDED_RECTANGLE", 182, 78, "#C6FAF6", "#5AD8CC"],
  poStatus: ["ROUNDED_RECTANGLE", 216, 150, "#EAF2D0", "#9BA952"],
  planStatus: ["ROUNDED_RECTANGLE", 216, 131, "#E6D8FF", "#874FFF"],
  status: ["ROUNDED_RECTANGLE", 216, 165, "#FFECBD", "#FFC943"],
  notice: ["ROUNDED_RECTANGLE", 190, 76, "#FFD6DF", "#DC5075"],
};
const rgb = (hex) => {
  const [r, g, b] = hex.slice(1).match(/../g).map((pair) => parseInt(pair, 16) / 255);
  return { r, g, b };
};
const solid = (hex) => ({ type: "SOLID", color: rgb(hex) });
const black = solid("#000000");
const strokeWidth = 2;

let busy = false;
let latestBoard;
figma.ui.onmessage = async ({ type, phaseIndex }) => {
  if (busy) return;
  if (type === "focus") {
    const targets = latestBoard?.page === figma.currentPage
      ? (phaseIndex === -1 ? latestBoard.all : latestBoard.phases[phaseIndex])?.filter(node => !node.removed)
      : [];
    if (targets?.length) figma.viewport.scrollAndZoomIntoView(targets);
    else figma.ui.postMessage({ navigationError: "กรุณาเปิดหน้าที่วาง User Journey ไว้" });
    return;
  }
  if (type !== "build") return;
  busy = true;
  const created = [];
  try {
    const available = await figma.listAvailableFontsAsync();
    const fontKey = ({ family, style }) => `${family}/${style}`;
    const installed = new Set(available.map(({ fontName }) => fontKey(fontName)));
    const inter = { family: "Inter", style: "Regular" };
    const thai = { family: "Noto Sans Thai", style: "Regular" };
    const faceFor = (content, strong = false) => {
      const regular = /[\u0E00-\u0E7F]/.test(content) && installed.has(fontKey(thai)) ? thai : inter;
      const bold = { family: regular.family, style: "Bold" };
      return strong && installed.has(fontKey(bold)) ? bold : regular;
    };

    // FigJam shapes and connectors start with their own fonts before we apply a typeface.
    const defaults = [inter, { family: "Inter", style: "Medium" }];
    const used = [faceFor("Overhaul", true), faceFor("กบค.", true), faceFor("กบค.")];
    const fonts = new Map([...defaults, ...used].map(face => [fontKey(face), face]));
    await Promise.all([...fonts.values()].map(face => figma.loadFontAsync(face)));

    const page = figma.currentPage;
    const x = figma.viewport.center.x;
    const y = page.children.reduce((bottom, node) => Math.max(bottom, node.y + node.height), figma.viewport.center.y) + 140;

    function text(name, content, left, top, size, { width, strong = false, center = false } = {}) {
      const node = figma.createText();
      created.push(node);
      node.name = name;
      node.fontName = faceFor(content, strong);
      node.fontSize = size;
      if (center) node.textAlignHorizontal = "CENTER";
      node.lineHeight = { unit: "PERCENT", value: 145 };
      node.fills = [black];
      node.characters = content;
      if (width) {
        node.textAutoResize = "HEIGHT";
        node.resize(width, node.height);
      }
      node.x = left;
      node.y = top;
      return node;
    }

    function shape(name, content, centerX, centerY, style) {
      const node = figma.createShapeWithText();
      created.push(node);
      node.name = name;
      node.shapeType = style.shape;
      node.resize(style.w, style.h);
      node.x = centerX - style.w / 2;
      node.y = centerY - style.h / 2;
      node.fills = [solid(style.fill)];
      node.strokes = [solid(style.stroke)];
      node.strokeWeight = strokeWidth;
      if (content) {
        node.text.fontName = faceFor(content, style.strong);
        node.text.fontSize = style.size;
        node.text.textAlignHorizontal = "CENTER";
        node.text.characters = content;
        node.text.fills = [black];
      }
      return node;
    }

    const labelWidth = 340;
    const columnWidth = 470;
    const nodeGap = 28;
    const notificationGap = 20;
    const notificationTop = 76;
    const notificationBottom = 24;
    const cardPadding = 14;

    const measure = (content, size, width, strong = false) => {
      const sample = text("วัดขนาดข้อความ", content, x, y, size, { width, strong });
      const height = sample.height;
      sample.remove();
      created.pop();
      return height;
    };

    const cells = new Map();
    const cardSizes = new Map();
    const minimumHeight = { directIn: 52, intake: 132, approvalScreen: 66 };
    for (const [id, column, lane, kind, label, slot = 0] of JOURNEY.nodes) {
      const [geometry, baseWidth, baseHeight] = palette[kind];
      const rectangular = geometry === "ROUNDED_RECTANGLE" || geometry === "SQUARE";
      const strong = kind === "action" || kind === "decision";
      const fontSize = lane === "system" ? 18 : rectangular ? 15 : 16;
      const minHeight = minimumHeight[id] ?? baseHeight;
      const textWidth = rectangular
        ? (lane === "system" ? columnWidth - 24 : 262) - 2 * cardPadding
        : kind === "terminal" ? 64 : kind === "decision" ? 118 : 156;
      const textHeight = measure(label, fontSize, textWidth, strong);
      const size = rectangular ? textHeight + 2 * cardPadding
        : geometry === "DIAMOND" ? textWidth + textHeight + 16
        : Math.ceil(Math.hypot(textWidth, textHeight)) + 18;
      const height = Math.max(minHeight, size);
      const width = rectangular ? textWidth + 2 * cardPadding : Math.max(baseWidth, height);
      cardSizes.set(id, { width, height, textWidth, fontSize, strong });
      const key = `${column}/${lane}`;
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push({ id, lane, slot, height });
    }
    const cellHeight = cell => cell.reduce((total, item) => total + item.height, 0) + (cell.length - 1) * nodeGap;
    const laneHeight = Math.max(292, ...[...cells.values()].map(cell => cellHeight(cell) + 40));
    // แถวระบบ VMS Plus: การ์ดหน้าจอขยายเต็มช่อง (กว้างเต็มคอลัมน์ สูงแบ่งเท่ากันทั้งแถว) ให้อ่านข้อความครบ
    const systemInset = 12;
    for (const cell of cells.values()) {
      if (cell[0].lane !== "system") continue;
      const height = (laneHeight - 2 * systemInset - (cell.length - 1) * nodeGap) / cell.length;
      for (const item of cell) {
        const size = cardSizes.get(item.id);
        size.width = columnWidth - 2 * systemInset;
        size.height = item.height = height;
      }
    }

    const notificationsByColumn = new Map();
    const notificationWidth = columnWidth - 36;
    const notificationTextWidth = notificationWidth - 2 * cardPadding;
    for (const [column, reference, message, recipient, destination, note] of NOTIFICATIONS) {
      if (!notificationsByColumn.has(column)) notificationsByColumn.set(column, []);
      const entries = notificationsByColumn.get(column);
      const detail = [`ถึง · ${recipient}`, `เปิด · ${destination}`, note].filter(Boolean).join("\n\n");
      const titleHeight = measure(reference, 15, notificationTextWidth, true);
      const messageHeight = measure(message, 15, notificationTextWidth, true);
      const bodyHeight = measure(detail, 14, notificationTextWidth);
      const height = titleHeight + messageHeight + bodyHeight + 20 + 2 * cardPadding;
      const offset = entries.length ? entries.at(-1).offset + entries.at(-1).height + notificationGap : 0;
      entries.push({ reference, message, detail, titleHeight, messageHeight, height, offset });
    }
    const notificationLaneHeight = notificationTop + notificationBottom
      + Math.max(0, ...[...notificationsByColumn.values()].map(entries => entries.at(-1).offset + entries.at(-1).height));
    const columnCount = JOURNEY.phases.reduce((total, [, span]) => total + span, 0);
    const phaseGap = 170;
    const phaseAt = column => JOURNEY.phases.findIndex(([from, span]) => column >= from && column < from + span);
    const columnLeft = column => x + labelWidth + column * columnWidth + phaseAt(column) * phaseGap;
    const gridWidth = labelWidth + columnWidth * columnCount + (JOURNEY.phases.length - 1) * phaseGap;
    const laneTop = y + 316;
    const columnX = col => columnLeft(col) + columnWidth / 2;
    const laneY = index => laneTop + (index + .5) * laneHeight;
    const box = (name, left, top, w, h, fill, stroke = fill, geometry = "ROUNDED_RECTANGLE") =>
      shape(name, "", left + w / 2, top + h / 2, { shape: geometry, w, h, fill, stroke });

    text("Overhaul User Journey", "Overhaul User Journey", x, y, 44, { strong: true });
    text("Revision", `${JOURNEY.status} / ${JOURNEY.revision} / ruleVersion ${RULE_VERSION}`, x, y + 64, 17);
    text("วิธีอ่าน", "อ่านซ้ายไปขวา · แต่ละแถวคือผู้รับผิดชอบ", x, y + 99, 20);
    const legend = [
      ["terminal","Start / End"],["action","สิ่งที่คนทำ"],["decision","จุดตัดสินใจ"],
      ["display","หน้าจอ"],["planStatus","สถานะแผน"],["status","สถานะยานพาหนะ"],["notice","Noti"],
    ];
    for (const [index, [kind, label]] of legend.entries()) {
      const [geometry,,,fill,stroke] = palette[kind];
      const left = x + index * 180;
      shape(label, "", left + 16, y + 159, { shape: geometry, w: 30, h: 30, fill, stroke });
      text(label, label, left + 41, y + 145, 17);
    }

    const lanes = new Map();
    const lowerLaneColors = {
      system: ["#E9FAF4", "#76CBB1"],
      planStatus: ["#F3EAFF", "#C4A7F5"],
      poStatus: ["#F3F7E5", "#AFBD72"],
      vehicleStatus: ["#FFF6D9", "#E2BA52"],
      noti: ["#FFF0F4", "#DC5075"],
    };
    for (const [index, [id, label]] of JOURNEY.lanes.entries()) {
      const top = laneTop + index * laneHeight;
      const height = id === "noti" ? notificationLaneHeight : laneHeight;
      lanes.set(id, index);
      const [fill, stroke] = lowerLaneColors[id] ?? [index % 2 ? "#F8FCFF" : "#F2F9FC", "#BCE3FF"];
      const lower = id in lowerLaneColors;
      box(label, x, top, gridWidth, height, fill, stroke, "SQUARE");
      const titleWidth = labelWidth - 34;
      if (id === "system") {
        box(label + " · หัวแถว", x + 10, top + 12, labelWidth - 20, height - 24, fill, stroke, "SQUARE");
      }
      const title = text(label, label, x + 17, laneY(index) - 35, id === "noti" ? 32 : 20,
        { width: titleWidth, strong: true, center: lower });
      if (lower) title.y = laneY(index) - title.height / 2;
    }

    const phaseNodes = JOURNEY.phases.map(([from, span, label], index) => {
      const left = columnLeft(from);
      if (index > 0) {
        const divider = box("เส้นแบ่งช่วง", left - phaseGap / 2 - 1, y + 204, 2,
          laneTop + (JOURNEY.lanes.length - 1) * laneHeight + notificationLaneHeight - (y + 204), "#BCE3FF");
        divider.strokes = [];
      }
      const header = box(label, left + 3, y + 204, span * columnWidth - 6, 78, "#DCCCFF", "#874FFF");
      text(label, label, left + 20, y + 226, 24, { width: span * columnWidth - 40, strong: true });
      return [header];
    });

    const positions = new Map();
    for (const cell of cells.values()) {
      cell.sort((a, b) => a.slot - b.slot);
      let top = laneY(lanes.get(cell[0].lane)) - cellHeight(cell) / 2;
      for (const { id, height } of cell) {
        positions.set(id, top + height / 2);
        top += height + nodeGap;
      }
    }

    const nodes = new Map();
    const nodeKinds = new Map();
    for (const [id, column, lane, kind, label] of JOURNEY.nodes) {
      const [geometry, , , fill, stroke] = palette[kind];
      const { width, height, textWidth, fontSize, strong } = cardSizes.get(id);
      const node = shape(id, "", columnX(column), positions.get(id), {
        shape: lane in lowerLaneColors && geometry !== "ELLIPSE" ? "SQUARE" : geometry,
        w: width, h: height, fill, stroke,
      });
      const body = text(id + " · ข้อความ", label, node.x + (width - textWidth) / 2, node.y, fontSize,
        { width: textWidth, strong, center: true });
      body.y = node.y + (height - body.height) / 2;
      nodes.set(id, node);
      phaseNodes[phaseAt(column)].push(node);
      nodeKinds.set(id, kind);
    }

    const notificationLaneTop = laneTop + lanes.get("noti") * laneHeight;
    const notificationGroups = new Map(JOURNEY.notificationGroups);
    for (const [column, entries] of notificationsByColumn) {
      const label = notificationGroups.get(column);
      const left = columnLeft(column) + 18;
      const heading = text(label, label, left, notificationLaneTop + 27, 16,
        { width: notificationWidth, strong: true, center: true });
      phaseNodes[phaseAt(column)].push(heading);
      const [, , , fill, stroke] = palette.notice;
      for (const { reference, message, detail, titleHeight, messageHeight, height, offset } of entries) {
        const top = notificationLaneTop + notificationTop + offset;
        const card = box(reference, left, top, notificationWidth, height, fill, stroke, "SQUARE");
        phaseNodes[phaseAt(column)].push(card);
        text(reference, reference, left + cardPadding, top + cardPadding, 15,
          { width: notificationTextWidth, strong: true, center: true });
        const messageTop = top + cardPadding + titleHeight + 10;
        text(reference + " · ข้อความแจ้งเตือน", message, left + cardPadding, messageTop, 15,
          { width: notificationTextWidth, strong: true, center: true });
        text(reference + " · ผู้รับและปลายทาง", detail, left + cardPadding, messageTop + messageHeight + 10, 14,
          { width: notificationTextWidth, center: true });
      }
    }

    // magnets ระบุใน journey.json ต่อเส้น เพื่อไม่ให้เส้นออก/เข้าจุดเดียวกันจนทับกัน
    for (const [from, to, label = "", kind = "main", magnets, lineType] of JOURNEY.links) {
      const first = nodes.get(from);
      const last = nodes.get(to);
      const line = figma.createConnector();
      created.push(line);
      line.name = label || `${from} → ${to}`;
      // ทุกเส้นหักมุม · เส้นปฏิเสธ/ย้อนกลับเป็นเส้นประ (ตั้งด้านล่าง)
      line.connectorLineType = lineType === "curved" ? "CURVED" : lineType === "straight" ? "STRAIGHT" : "ELBOWED";
      const vertical = Math.abs(first.x + first.width / 2 - last.x - last.width / 2) < 10;
      const down = first.y < last.y;
      const [startMagnet, endMagnet] = magnets ?? (vertical ? (down ? ["BOTTOM", "TOP"] : ["TOP", "BOTTOM"]) : ["RIGHT", "LEFT"]);
      // magnet เป็นชื่อด้าน หรือ [x, y] สัดส่วนบนกล่อง (0–1) สำหรับจุดที่ไม่ใช่กึ่งกลางด้าน
      // FigJam: เส้นตรง (STRAIGHT) ใช้ magnet ได้แค่ CENTER/NONE → แปลงชื่อด้านเป็นตำแหน่งบนขอบกล่องแทน
      const side = { LEFT: [0, .5], RIGHT: [1, .5], TOP: [.5, 0], BOTTOM: [.5, 1] };
      const endpoint = (node, magnet) => {
        const at = line.connectorLineType === "STRAIGHT" && side[magnet] ? side[magnet] : magnet;
        return Array.isArray(at)
          ? { endpointNodeId: node.id, position: { x: at[0] * node.width, y: at[1] * node.height } }
          : { endpointNodeId: node.id, magnet: at };
      };
      line.connectorStart = endpoint(first, startMagnet);
      line.connectorEnd = endpoint(last, endMagnet);
      line.connectorEndStrokeCap = "ARROW_LINES";
      const origin = nodeKinds.get(from);
      const color = kind === "return" || origin === "decision" ? palette.decision[4]
        : origin === "display" ? palette.display[4] : palette.action[4];
      line.strokes = [solid(color)];
      line.strokeWeight = strokeWidth;
      if (kind === "return") line.dashPattern = [10, 8];
      if (label) {
        line.text.fontName = faceFor(label);
        line.text.fontSize = 15;
        line.text.characters = label;
        line.text.fills = [black];
      }
    }
    page.selection = created;
    figma.viewport.scrollAndZoomIntoView(created);
    latestBoard = { page, all: created, phases: phaseNodes };
    figma.ui.postMessage({ ok: true, message: "วาง User Journey ตั้งแต่ Start ถึง End แล้ว", phases: JOURNEY.phases.map(([, , label]) => label) });
  } catch (error) {
    for (const node of created.reverse()) node.remove();
    figma.ui.postMessage({ ok: false, message: `วางบอร์ดไม่สำเร็จ · ${error.message || error}` });
  } finally {
    busy = false;
  }
};
