#!/usr/bin/env python3
# 从用户上传的租房 Excel 提取房源，清洗为系统可用的 CSV / JSON。
# 用法: python3 scripts/import_listings.py <输入.xlsx> [输出目录]
import sys, json, csv, datetime, os
import openpyxl

SRC = sys.argv[1] if len(sys.argv) > 1 else ""
OUT_DIR = sys.argv[2] if len(sys.argv) > 2 else "docs/imported"

# 列顺序（来自原表第 6 行表头）
COLS = ["编号", "地区", "地址/大厦", "楼层/单位", "房型", "月租(HK$)", "价格段", "原价(HK$)",
        "佣金", "面积", "电梯", "配套", "交通/周边", "亮点", "适合人群", "图片", "视频",
        "来源", "收录日期", "是否已租出", "状态/备注"]

def clean(v):
    if v is None:
        return ""
    if isinstance(v, datetime.datetime):
        return v.strftime("%Y-%m-%d")
    return str(v).strip()

def to_int(v):
    s = clean(v).replace(",", "")
    if not s:
        return None
    try:
        return int(float(s))
    except ValueError:
        return None

def main():
    wb = openpyxl.load_workbook(SRC, read_only=True, data_only=True)
    ws = wb["租房信息"]
    rows = list(ws.iter_rows(values_only=True))
    wb.close()

    header_idx = next(i for i, r in enumerate(rows) if clean(r[0]) == "编号")
    records, gaps = [], []

    for r in rows[header_idx + 1:]:
        if not clean(r[0]).isdigit():
            continue  # 分区标题行 / 空行
        rec = {
            "property_id": "r" + clean(r[0]),
            "district": clean(r[1]),
            "building": clean(r[2]),
            "unit": clean(r[3]),
            "room_type": clean(r[4]),
            "price": to_int(r[5]),
            "price_band": clean(r[6]),
            "original_price": to_int(r[7]),
            "commission": clean(r[8]),
            "area_sqft": to_int(r[9]),
            "elevator": clean(r[10]),
            "amenities": clean(r[11]),
            "transport": clean(r[12]),
            "highlights": clean(r[13]),
            "target": clean(r[14]),
            "source": clean(r[17]),
            "listed_at": clean(r[18]),
            "status": "reserved" if clean(r[19]) == "已预订" else ("active" if clean(r[19]) == "未租出" else "unknown"),
            "note": clean(r[20]),
        }
        if rec["area_sqft"] is None:
            gaps.append(f"{rec['property_id']} 缺面积")
        if rec["price"] is None:
            gaps.append(f"{rec['property_id']} 缺租金")
        if not rec["elevator"]:
            gaps.append(f"{rec['property_id']} 电梯信息缺失")
        records.append(rec)

    os.makedirs(OUT_DIR, exist_ok=True)
    csv_path = os.path.join(OUT_DIR, "real-listings-cleaned.csv")
    json_path = os.path.join(OUT_DIR, "real-listings-cleaned.json")

    with open(csv_path, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=list(records[0].keys()))
        w.writeheader()
        w.writerows(records)

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(records, f, ensure_ascii=False, indent=2)

    active = sum(1 for x in records if x["status"] == "active")
    reserved = sum(1 for x in records if x["status"] == "reserved")
    print(f"共提取 {len(records)} 条：在盘 {active}，已预订 {reserved}")
    print(f"CSV: {csv_path}\nJSON: {json_path}")
    if gaps:
        print("缺失/异常项：")
        for g in gaps:
            print(" -", g)

if __name__ == "__main__":
    main()
