"use strict";
// ShipSense • 15/05/2018 • Dữ liệu rút gọn từ Olist, CC BY-NC-SA 4.0.
// https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce
// Quy trình, ghi chú và kết luận chỉ là ví dụ. Không thu thập hoặc gửi dữ liệu.
const navy = "#102841", ink = "#142b45", muted = "#52677d", white = "#ffffff";
const border = "#dce5ed", bg = "#f3f6fa", sea = "#00766d", pale = "#e3f6f2";
const amber = "#9e5008", red = "#b43125", mint = "#67e3c6";
const steps = [
    "01 · Ca kiểm tra 10%", "02 · Chọn 5%", "03 · Chọn 20%",
    "04 · Đã kiểm tra", "05 · Thiếu lý do", "06 · Đã nhập lý do",
    "07 · Chuyển thành công", "08 · Bàn giao", "09 · Nhập kết luận",
    "10 · Đã xử lý", "11 · Đối chiếu lịch sử", "12 · Chưa có bàn giao"
];
const targetFrames = [];
const links = [];
const regular = { family: "Inter", style: "Regular" };
const bold = { family: "Inter", style: "Semi Bold" };
function tint(c) {
    if (!c)
        return [];
    const rgb = parseInt(c.slice(1), 16);
    return [{ type: "SOLID", color: { r: (rgb >>> 16) / 255, g: (rgb >>> 8 & 255) / 255, b: (rgb & 255) / 255 } }];
}
function mount(parent, node, name, x, y) {
    parent.appendChild(node);
    node.name = name;
    node.x = x;
    node.y = y;
    return node;
}
function surface(node, w, h, fill, r, stroke) {
    node.resize(w, h);
    node.fills = tint(fill);
    node.strokes = tint(stroke);
    node.strokeAlign = "INSIDE";
    node.cornerRadius = r;
    return node;
}
function group(parent, name, x, y, w, h, fill = "", r = 0, stroke = "") {
    const node = surface(mount(parent, figma.createFrame(), name, x, y), w, h, fill, r, stroke);
    node.clipsContent = false;
    return node;
}
function rect(parent, name, x, y, w, h, fill, r = 0) {
    return surface(mount(parent, figma.createRectangle(), name, x, y), w, h, fill, r, "");
}
function text(parent, value, x, y, size = 14, color = ink, emphasis = false) {
    const node = mount(parent, figma.createText(), value, x, y);
    node.fontName = emphasis ? bold : regular;
    node.fontSize = size;
    node.lineHeight = { value: Math.round(size * 1.35), unit: "PIXELS" };
    node.textAutoResize = "WIDTH_AND_HEIGHT";
    node.fills = tint(color);
    node.characters = value;
    return node;
}
function action(node, target) {
    links.push({ node, target });
    return node;
}
function control(parent, value, x, y, w, h, variant, target) {
    const solid = variant === "solid", nav = variant === "nav", faint = variant === "soft";
    const box = group(parent, "Nút / " + value, x, y, w, h, solid ? sea : nav ? "" : faint ? pale : white, 8, solid || nav || faint ? "" : border);
    const t = text(box, value, 0, 0, 14, solid || nav ? white : faint ? sea : ink, true);
    t.x = Math.round((w - t.width) / 2);
    t.y = Math.round((h - t.height) / 2);
    return action(box, target);
}
function label(parent, value, x, y, w, style) {
    const a = style === "warn", g = style === "ok";
    const node = group(parent, "Trạng thái / " + value, x, y, w, 28, a ? "#fff0d9" : g ? pale : "#edf2f7", 14);
    const t = text(node, value, 0, 6, 12, a ? amber : g ? sea : muted, true);
    t.x = Math.round((w - t.width) / 2);
}
function top(f, step, area, quota) {
    const strip = group(f, "Điều hướng", 0, 0, 1440, 72, navy);
    const logo = figma.createNodeFromSvg('<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M16 3 3 10v12l13 7 13-7V10ZM3 10l13 7 13-7M16 17v12M10 6l13 7v6" stroke="#67e3c6" fill="none" stroke-width="2.5" stroke-linejoin="round"/></svg>');
    mount(strip, logo, "Dấu hiệu bưu kiện", 44, 20);
    text(strip, "ShipSense", 86, 19, 25, white, true);
    const pending = step >= 7 && step <= 9;
    const navTargets = [step === 4 ? 4 : pending ? 7 : 1, step === 10 ? 10 : step === 9 ? 9 : pending ? 8 : 12, 11];
    ["Ca kiểm tra", "Bàn giao" + (pending ? "  •  1" : ""), "Đối chiếu lịch sử"].forEach((name, i) => {
        const x = [278, 431, 588][i], w = [128, 132, 176][i];
        const nav = control(strip, name, x, 0, w, 72, "nav", navTargets[i]);
        if (i === area) {
            nav.children[0].fills = tint(mint);
            rect(nav, "Đang chọn", 0, 68, w, 4, mint, 2);
        }
    });
    text(strip, "MÔ PHỎNG", 1126, 27, 13, mint, true);
    control(strip, "Bắt đầu lại", 1248, 14, 144, 44, "soft", 1);
    text(f, ["Ca kiểm tra", "Bàn giao trưởng ca", "Đối chiếu lịch sử"][area], 44, 95, 31, ink, true);
    text(f, ["Ưu tiên đơn theo năng lực của ca trực.", "Trưởng ca đọc lý do và ghi kết luận cho từng đơn.", "Kết quả thực tế chỉ dùng để đối chiếu sau khi chấm điểm."][area], 44, 144, 15, muted);
    if (area !== 1) {
        const date = group(f, "Ngày đặt mẫu", 1038, 108, 150, 44, white, 8, border);
        text(date, "15/05/2018", 31, 12, 15, ink, true);
        if (area === 0) {
            const picker = group(f, "Tỷ lệ kiểm tra", 1204, 108, 192, 44, white, 8, border);
            [5, 10, 20].forEach((rate, index) => control(picker, rate + "%", 4 + 62 * index, 4, 60, 36, rate === quota ? "solid" : "soft", [2, 1, 3][index]));
        }
        else
            text(f, "Kiểm tra 10% mỗi ngày", 1212, 119, 15, sea, true);
    }
    text(f, "Olist  /  Brazil  /  Quý II 2018     •     Dữ liệu rút gọn theo CC BY-NC-SA 4.0", 44, 900, 13, muted);
    text(f, "ShipSense     /     Kịch bản mô phỏng", 1154, 900, 13, muted);
}
function totals(f, quota, step, past = false) {
    const checked = step === 4 || step === 7;
    const k = quota === 5 ? 17 : quota === 20 ? 69 : 34;
    const data = past ? [["Đơn trễ trong ngày", "38 / 348"], ["Phát hiện", "9 / 34"], ["Recall trong ngày", "23,68%"], ["Precision trong ngày", "26,47%"]] :
        [["Đơn trong ngày", "348"], ["Ưu tiên kiểm tra", String(k)], ["Đã ghi nhận", (checked ? "1" : "0") + " / " + k], ["Chờ trưởng ca", step === 7 ? "1" : "0"]];
    data.forEach(([name, value], i) => {
        const frame = group(f, "Chỉ số / " + name, 44 + 342 * i, 190, 326, 88, white, 12, border);
        const c = ["#345ec6", "#6d48b8", sea, amber][i];
        rect(frame, "Vạch nhấn", 20, 22, 5, 44, c, 2);
        text(frame, name, 42, 13, 14, muted);
        text(frame, value, 42, 34, 28, ink, true);
    });
}
const orders = [
    ["51A204A8", "SP → MA", "04/06", "17,45"], ["60FEDD48", "PR → AL", "13/06", "17,37"],
    ["16B2FEA1", "SP → BA", "05/06", "15,50"], ["B9C11245", "CE → MA", "11/06", "13,69"],
    ["FAF8AFBA", "SP → RJ", "01/06", "13,50"], ["AD90C16E", "SP → BA", "08/06", "13,44"],
    ["B275756D", "SP → PE", "08/06", "13,43"], ["12D833B5", "SP → RJ", "04/06", "13,38"]
];
function shift(f, step, quota) {
    const k = quota === 5 ? 17 : quota === 20 ? 69 : 34;
    totals(f, quota, step);
    const done = step === 4, pending = step === 7, fail = step === 5, ready = step === 6;
    const state = pending ? "Chuyển trưởng ca" : done ? "Đã kiểm tra" : "Đợi kiểm tra";
    const style = pending ? "warn" : done ? "ok" : "";
    const list = group(f, "Danh sách trong ca", 44, 300, 864, 574, white, 14, border);
    text(list, "Danh sách ưu tiên", 22, 19, 20, ink, true);
    label(list, String(k), 216, 19, 40, "ok");
    text(list, "8 đơn đầu danh sách", 675, 25, 13, muted);
    rect(list, "Dòng tiêu đề", 1, 66, 862, 42, "#f6f8fb");
    const xx = [22, 102, 255, 404, 541, 670];
    ["Hạng", "Mã đơn", "Tuyến", "Hạn giao", "Điểm ↓", "Trạng thái"].forEach((v, i) => text(list, v, xx[i], 79, 13, muted, true));
    orders.forEach((cols, i) => {
        const row = group(list, "Đơn / " + cols[0], 1, 108 + i * 50, 862, 50, i === 0 ? "#ebf8f5" : white);
        if (!i)
            rect(row, "Đang chọn", 0, 0, 4, 50, sea);
        [String(i + 1), ...cols].forEach((v, j) => text(row, v, xx[j] - 1, 16, 14, (!i && j < 2) ? sea : ink, j === 1 || j === 4));
        label(row, i ? "Đợi kiểm tra" : state, xx[5] - 1, 11, 150, i ? "" : style);
        rect(row, "Đường kẻ", 0, 49, 862, 1, border);
    });
    text(list, "1–8 trong " + k + " đơn", 22, 530, 14, muted);
    if (pending)
        control(list, "Xem bàn giao", 673, 520, 169, 40, "solid", 8);
    const card = group(f, "Chi tiết / 51A204A8", 928, 300, 468, 574, white, 14, border);
    text(card, "Chi tiết đơn", 22, 19, 20, ink, true);
    label(card, state, 291, 19, 155, style);
    rect(card, "Đường kẻ", 0, 66, 468, 1, border);
    text(card, "#51A204A8", 22, 84, 18, ink, true);
    text(card, "18:46  ·  15/05/2018", 294, 89, 14, muted);
    const route = group(card, "Tuyến giao", 22, 127, 424, 80, pale, 10);
    text(route, "SP", 18, 11, 22, sea, true);
    text(route, "São Paulo", 18, 43, 14, sea);
    text(route, "→", 195, 18, 28, sea);
    text(route, "MA", 370, 11, 22, sea, true);
    text(route, "Maranhão", 332, 43, 14, sea);
    [["Điểm rủi ro", "17,45 / 100"], ["Hạn giao", "04/06/2018"], ["Mặt hàng và phí", "1  ·  R$ 50,85"], ["Dự phòng", "0 ngày"]].forEach(([key, v], i) => {
        text(card, key, 22, 225 + 31 * i, 15, muted);
        const t = text(card, v, 0, 225 + 31 * i, 15, i === 3 ? amber : ink, true);
        t.x = 446 - t.width;
    });
    text(card, "20 ngày đến hạn trừ 20 ngày giao trung vị", 22, 352, 14, sea);
    rect(card, "Phân cách", 22, 388, 424, 1, border);
    text(card, pending ? "Lý do đã chuyển" : done ? "Kết quả kiểm tra" : "Ghi chú kiểm tra", 22, 403, 14, ink, true);
    if (done || pending) {
        text(card, pending ? "Tuyến SP → MA không còn ngày dự phòng." : "Đã ghi nhận kiểm tra, không có ghi chú.", 22, 438, 15, muted);
        control(card, pending ? "Mở sổ bàn giao" : "Đối chiếu lịch sử", 22, 504, 424, 46, "solid", pending ? 8 : 11);
    }
    else {
        const field = group(card, "Nhập lý do mẫu", 22, 430, 424, 48, white, 8, fail ? red : border);
        text(field, ready ? "Tuyến SP → MA không còn ngày dự phòng." : "Chạm để điền lý do mẫu", 13, 14, 14, ready ? ink : muted);
        action(field, 6);
        if (fail)
            text(card, "Hãy nhập lý do chuyển trưởng ca.", 22, 481, 13, red, true);
        control(card, "Đã kiểm tra", 22, 509, 180, 44, "solid", 4);
        control(card, "Chuyển trưởng ca", 215, 509, 231, 44, ready ? "solid" : "outline", ready ? 7 : 5);
    }
}
function lead(f, step) {
    const done = step === 10, ready = step === 9;
    if (step === 12) {
        const empty = group(f, "Bàn giao trống", 44, 189, 1352, 492, white, 16, border);
        text(empty, "Chưa có đơn bàn giao", 546, 146, 24, ink, true);
        text(empty, "Nhân viên cần chọn đơn và nhập lý do chuyển trong Ca kiểm tra.", 440, 206, 16, muted);
        control(empty, "Về ca kiểm tra", 561, 265, 230, 48, "solid", 1);
        return;
    }
    const list = group(f, "Đơn bàn giao", 44, 190, 704, 286, white, 14, border);
    text(list, "Đơn bàn giao", 22, 20, 20, ink, true);
    label(list, "1", 186, 20, 36, "ok");
    rect(list, "Dòng tiêu đề", 1, 69, 702, 46, "#f6f8fb");
    const cols = [22, 164, 280, 413, 521];
    ["Mã đơn", "Ngày đặt", "Tuyến", "Hạn giao", "Trạng thái"].forEach((v, i) => text(list, v, cols[i], 83, 13, muted, true));
    const row = group(list, "51A204A8", 1, 115, 702, 60, pale);
    rect(row, "Đang chọn", 0, 0, 4, 60, sea);
    ["51A204A8", "15/05", "SP → MA", "04/06"].forEach((v, i) => text(row, v, cols[i], 20, 15, i ? ink : sea, !i));
    label(row, done ? "Đã xử lý" : "Chuyển trưởng ca", 518, 16, 155, done ? "ok" : "warn");
    text(list, done ? "Không còn đơn chờ xử lý." : "1 đơn chờ kết luận của trưởng ca.", 22, 201, 15, ink, true);
    text(list, "Đơn đã chuyển vẫn hiển thị khi ca trực đổi tỷ lệ kiểm tra.", 22, 238, 14, muted);
    const box = group(f, "Xử lý bàn giao", 768, 190, 628, 557, white, 14, border);
    text(box, "Chi tiết bàn giao", 26, 19, 20, ink, true);
    label(box, done ? "Đã xử lý" : "Chuyển trưởng ca", 442, 19, 156, done ? "ok" : "warn");
    rect(box, "Đường kẻ", 0, 70, 628, 1, border);
    text(box, "#51A204A8", 26, 96, 20, ink, true);
    text(box, "São Paulo → Maranhão     •     Hạn 04/06/2018", 26, 135, 15, muted);
    const memo = group(box, "Lý do chuyển", 26, 184, 576, 102, pale, 10);
    text(memo, "NHÂN VIÊN   /   LÝ DO CHUYỂN", 18, 17, 13, sea, true);
    text(memo, "Tuyến SP → MA không còn ngày dự phòng.", 18, 49, 16, ink, true);
    text(box, "Kết luận của trưởng ca", 26, 317, 15, ink, true);
    const field = group(box, "Kết luận", 26, 356, 576, 71, done ? pale : white, 9, done ? pale : border);
    text(field, done || ready ? "Đã rà soát tuyến và ghi nhận để theo dõi." : "Chạm để điền kết luận mẫu", 15, 24, 15, ready || done ? ink : muted);
    if (!done)
        action(field, 9);
    if (done)
        text(box, "Đã lưu kết luận cùng lý do ban đầu.", 26, 437, 14, sea, true);
    control(box, done ? "Xem đối chiếu lịch sử" : ready ? "Xác nhận đã xử lý" : "Điền kết luận mẫu", 26, 480, 576, 48, "solid", done ? 11 : ready ? 10 : 9);
    text(f, "Lý do và kết luận là nội dung diễn tập. Kết quả giao hàng không thay đổi theo thao tác.", 44, 795, 15, muted);
}
function historyView(f) {
    totals(f, 10, 11, true);
    const scope = group(f, "Đối chiếu quý II", 44, 300, 1352, 346, white, 14, border);
    text(scope, "Hiệu quả xếp hạng", 22, 19, 20, ink, true);
    text(scope, "Quý II/2018 có 820 đơn trễ trong 19.643 đơn đủ điều kiện. Mỗi phương án sử dụng 1.925 lượt kiểm tra.", 22, 60, 15, muted);
    rect(scope, "Dòng tiêu đề", 1, 100, 1350, 44, "#f6f8fb");
    const widths = [22, 346, 560, 972, 1160];
    ["Phương án", "Ca trễ ngày 15/05", "Ca trễ tìm thấy cả quý", "Recall quý", "Precision quý"].forEach((h, i) => text(scope, h, widths[i], 114, 13, muted, true));
    [["ShipSense", "9", "250", "30,49%", "12,99%"], ["Gần hạn nhất", "3", "63", "7,68%", "3,27%"], ["Ngẫu nhiên (kỳ vọng)", "3,7", "80,5", "9,82%", "4,18%"]].forEach((contents, i) => {
        const row = group(scope, "Phương án / " + contents[0], 1, 144 + i * 60, 1350, 60);
        contents.forEach((value, j) => text(row, value, widths[j] + (j === 2 ? 254 : 0), 20, 15, i === 0 ? sea : ink, i === 0));
        rect(row, "Số ca phát hiện", 560, 23, [228, 57.46, 73.42][i], 14, i ? muted : sea, 5);
        rect(row, "Đường kẻ", 0, 59, 1350, 1, border);
    });
    const one = group(f, "Đơn đối chiếu", 44, 668, 1352, 184, white, 14, border);
    text(one, "Đơn 51A204A8", 22, 18, 20, ink, true);
    label(one, "Đúng hạn", 207, 18, 108, "ok");
    text(one, "Hẹn giao 04/06/2018. Khách nhận ngày 04/06/2018.", 22, 62, 16, ink);
    text(one, "Đơn đứng đầu danh sách vẫn có thể giao đúng hạn. Điểm rủi ro chỉ dùng để xếp hạng.", 22, 101, 15, muted);
    text(one, "Dữ liệu lịch sử chưa cho biết việc kiểm tra đã ngăn được bao nhiêu ca trễ.", 22, 133, 15, muted);
    control(one, "Thử lại kịch bản", 1112, 66, 215, 48, "solid", 1);
}
async function generate() {
    if (figma.editorType !== "figma")
        throw Error("Mở một tệp Figma Design.");
    await Promise.all([figma.loadFontAsync(regular), figma.loadFontAsync(bold)]);
    const page = figma.currentPage;
    const offset = page.children.reduce((right, node) => Math.max(right, node.x + node.width + 160), 0);
    for (let i = 0; i < steps.length; i++) {
        const frame = surface(figma.createFrame(), 1440, 940, bg, 0, "");
        frame.name = "ShipSense / " + steps[i];
        frame.x = offset + (i % 3) * 1590;
        frame.y = Math.floor(i / 3) * 1090;
        targetFrames.push(frame);
        const step = i + 1, quota = step === 2 ? 5 : step === 3 ? 20 : 10;
        const area = step === 11 ? 2 : step > 7 ? 1 : 0;
        top(frame, step, area, quota);
        if (area === 2)
            historyView(frame);
        else if (area === 1)
            lead(frame, step);
        else
            shift(frame, step, quota);
    }
    let missing = 0;
    for (const { node, target } of links) {
        const dest = targetFrames[target - 1];
        // Không tạo đường dẫn trỏ ngược chính màn hình đang mở.
        let parent = node.parent;
        while (parent && parent !== dest)
            parent = parent.parent;
        if (parent === dest)
            continue;
        try {
            await node.setReactionsAsync([{ trigger: { type: "ON_CLICK" }, actions: [{
                            type: "NODE", destinationId: dest.id, navigation: "NAVIGATE", transition: null
                        }] }]);
        }
        catch (e) {
            console.error(e);
            missing++;
        }
    }
    const start = targetFrames[0];
    try {
        page.flowStartingPoints = [...page.flowStartingPoints, { nodeId: start.id, name: "ShipSense · Ưu tiên kiểm tra" }];
    }
    catch (e) {
        console.error(e);
        missing++;
    }
    page.selection = [start];
    figma.viewport.scrollAndZoomIntoView([start]);
    figma.closePlugin(missing ?
        "Đã tạo 12 màn hình. Có " + missing + " liên kết hoặc điểm bắt đầu cần kiểm tra trong Prototype." :
        "Đã tạo ShipSense. Dùng Present từ màn hình 01.");
}
generate().catch(error => { console.error(error); figma.closePlugin("Không tạo đủ màn hình. Hãy kiểm tra tệp Design và phông Inter. " + String(error)); });
