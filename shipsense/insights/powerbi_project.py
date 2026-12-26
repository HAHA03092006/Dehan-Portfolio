"""Tạo Power BI Project từ bảng tổng hợp. Không cần dịch vụ hoặc đường dẫn máy."""
import base64
import json
from pathlib import Path
from hashlib import sha1

BASE = Path(__file__).resolve().parent
PB = BASE / "powerbi"
REP = PB / "ShipSense.Report"
SEM = PB / "ShipSense.SemanticModel"
DEF = REP / "definition"
SCHEMA = "https://developer.microsoft.com/json-schemas/fabric/"
DEFINITION = "item/report/definition/"
NAVY = "#102841"
TEAL = "#00766D"
PALE = "#F1F6F8"
WHITE = "#FFFFFF"

# Cột người dùng được phép kéo thả. Những cột cộng nhiều kịch bản sẽ đếm trùng nên ẩn.
KEYS = {"Mức kiểm tra":"rate", "Dành trước":"share", "Bang":"state"}
SUMS = {
    "Đơn":"orders", "Trễ":"late", "Lượt":"checked", "Phát hiện":"hits",
    "Giữ chỗ":"reserved", "Gần hạn":"near_hits", "Ngẫu nhiên":"random_hits"
}
TABLE = "ShipSense"


def emit(path, obj, schema=None):
    path.parent.mkdir(parents=True, exist_ok=True)
    if schema:
        obj = {"$schema": SCHEMA + schema + "/schema.json", **obj}
    path.write_text(json.dumps(obj, indent=2, ensure_ascii=False)+"\n", encoding="utf-8")


def measure(name, expr, fmt="#,0"):
    return {"name": name, "expression": expr, "formatString": fmt, "displayFolder": "Chỉ số"}


def semantic():
    cols = []
    for label, key in [*KEYS.items(), *((c, c) for c in SUMS.values()), ("near_checked","near_checked")]:
        column = {"name":label, "sourceColumn":key, "summarizeBy":"none",
                  "dataType":"string" if key=="state" else "double" if key=="random_hits" else "int64"}
        if key in ("rate","share"):
            column["formatString"] = '0"%"'
        if label not in KEYS:
            column["isHidden"] = True
        cols.append(column)
    measures = []
    for display, col in SUMS.items():
        expr = ("VAR _rate = SELECTEDVALUE('ShipSense'[Mức kiểm tra], 10)\n"
                "VAR _share = SELECTEDVALUE('ShipSense'[Dành trước], 0)\n"
                f"RETURN CALCULATE(SUM('ShipSense'[{col}]), 'ShipSense'[Mức kiểm tra] = _rate, "
                "'ShipSense'[Dành trước] = _share)")
        measures.append(measure(display, expr, "#,0.0" if display == "Ngẫu nhiên" else "#,0"))
    measures.extend([
        measure("Recall", "DIVIDE([Phát hiện], [Trễ])", "0.00%"),
        measure("Precision", "DIVIDE([Phát hiện], [Lượt])", "0.00%"),
        measure("Recall gần hạn", "DIVIDE([Gần hạn], [Trễ])", "0.00%"),
        measure("Thuần điểm", "CALCULATE([Phát hiện], 'ShipSense'[Dành trước] = 0)"),
        measure("So với thuần điểm", "[Phát hiện] - [Thuần điểm]", "+#,0;-#,0;0"),
        measure("So với gần hạn", "[Phát hiện] - [Gần hạn]", "+#,0;-#,0;0"),
        measure("Bỏ sót", "[Trễ] - [Phát hiện]"),
        measure("Cảnh báo sai", "[Lượt] - [Phát hiện]"),
    ])
    payload = base64.b64encode((BASE / "data/states.csv").read_bytes()).decode()
    types = ", ".join('{"'+c["sourceColumn"]+'", ' +
                      {"string":"type text", "int64":"Int64.Type","double":"type number"}[c["dataType"]]+"}"
                      for c in cols)
    query = [
        "let",
        '    Contents = Binary.FromText("'+payload+'", BinaryEncoding.Base64),',
        '    Source = Csv.Document(Contents, [Delimiter=",", Encoding=65001, QuoteStyle=QuoteStyle.Csv]),',
        '    Headers = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),',
        '    Typed = Table.TransformColumnTypes(Headers, {' + types + '}, "en-US")',
        "in",
        "    Typed",
    ]
    table = {"name":TABLE, "columns":cols, "measures":measures, "partitions":[
        {"name": TABLE, "mode":"import", "source":{"type":"m", "expression":query}}]}
    model = {"name":TABLE, "compatibilityLevel":1601, "model":{
        "culture":"vi-VN", "sourceQueryCulture":"en-US", "defaultPowerBIDataSourceVersion":"powerBI_V3",
        "tables":[table], "annotations":[{"name":"PBI_QueryOrder", "value":'["ShipSense"]'}]
    }}
    emit(SEM / "model.bim", model)
    emit(SEM / "definition.pbism", {"version":"1.0", "settings":{"qnaEnabled":False}},
         "item/semanticModel/definitionProperties/1.0.0")


def literal(val):
    if type(val) is bool:
        v = str(val).lower()
    elif type(val) is int:
        v = str(val)+"D"
    else:
        v = "'" + val.replace("'", "''") + "'"
    return {"expr":{"Literal":{"Value":v}}}


def fill(color):
    return {"solid":{"color":literal(color)}}


def props(**kwargs):
    return [{"properties":kwargs}]


def field(name):
    kind = "Column" if name in KEYS else "Measure"
    return {kind:{"Expression":{"SourceRef":{"Entity":TABLE}}, "Property":name}}


def projection(name):
    return {"field":field(name), "queryRef":f"{TABLE}.{name}", "nativeQueryRef":name}


def identity(text):
    return sha1(text.encode()).hexdigest()[:20]


class Page:
    def __init__(self, label, title, description, footer):
        self.id = identity(label)
        self.folder = DEF / "pages" / self.id
        self.counter = 0
        emit(self.folder / "page.json", {
            "name":self.id, "displayName":label, "displayOption":"FitToPage",
            "height":820, "width":1440,
            "objects":{"background":props(color=fill(PALE), transparency=literal(0))}},
            DEFINITION + "page/2.0.0")
        self.text((0,0,1440,78), "  ShipSense     /     " + title, NAVY, WHITE, "23pt")
        self.text((24,88,1392,46), description, PALE, NAVY, "13pt")
        self.text((24,772,1392,40), footer, PALE, "#445E70", "11pt")

    def visual(self, rect, visual):
        self.counter += 1
        name = identity(self.id + "/" + str(self.counter))
        x,y,w,h = rect
        pos = {"x":x,"y":y,"width":w,"height":h,"z":self.counter,"tabOrder":self.counter}
        emit(self.folder / "visuals" / name / "visual.json",
             {"name":name,"position":pos,"visual":visual}, DEFINITION + "visualContainer/2.1.0")

    def text(self, rect, text, bg, fg, size):
        paragraph = {"textRuns":[{"value":text,"textStyle":{
            "fontFamily":"Segoe UI","fontSize":size,"color":fg}}]}
        self.visual(rect, {
            "visualType":"textbox",
            "objects":{"general":props(paragraphs=[paragraph])},
            "visualContainerObjects":{"background":props(show=literal(True),color=fill(bg),transparency=literal(0))}
        })

    def add(self, rect, kind, title, fields, sort=None, ascending=False):
        container = {
            "title":props(show=literal(True), text=literal(title), fontColor=fill(NAVY),
                          fontSize=literal(13), bold=literal(True)),
            "background":props(show=literal(True), color=fill(WHITE), transparency=literal(0)),
            "border":props(show=literal(True), color=fill("#DCE7EC"), radius=literal(8)),
        }
        query = {"queryState":{role:{"projections":[projection(v) for v in names]}
                               for role, names in fields.items()}}
        if sort:
            query["sortDefinition"] = {"sort":[{"field":field(sort),
                                                "direction":"Ascending" if ascending else "Descending"}]}
        obj = {}
        if kind == "card":
            obj = {"labels":props(color=fill(TEAL),fontSize=literal(26),labelDisplayUnits=literal(0)),
                   "categoryLabels":props(show=literal(False))}
        elif kind == "slicer":
            obj = {"data":props(mode=literal("Dropdown")),
                   "header":props(show=literal(False)),
                   "selection":props(singleSelect=literal(True))}
        elif kind == "tableEx":
            obj = {"columnHeaders":props(fontColor=fill(WHITE),backColor=fill(NAVY),fontSize=literal(11)),
                   "values":props(fontColorPrimary=fill(NAVY),fontSize=literal(11)),
                   "grid":props(rowPadding=literal(4)), "total":props(totals=literal(False))}
        elif kind == "clusteredColumnChart":
            obj = {"legend":props(show=literal(True),position=literal("Top")),
                   "valueAxis":props(showAxisTitle=literal(False)),
                   "categoryAxis":props(showAxisTitle=literal(False))}
        self.visual(rect, {"visualType":kind, "visualContainerObjects":container, "objects":obj,
                           "query":query, "drillFilterOtherVisuals":True})


def report():
    emit(PB / "ShipSense.pbip", {"version":"1.0", "artifacts":[{"report":{"path":REP.name}}],
                                "settings":{"enableAutoRecovery":True}}, "pbip/pbipProperties/1.0.0")
    emit(REP / "definition.pbir", {"version":"4.0",
         "datasetReference":{"byPath":{"path":"../"+SEM.name}}},"item/report/definitionProperties/2.0.0")
    emit(DEF / "version.json", {"version":"2.0.0"}, DEFINITION+"versionMetadata/1.0.0")
    theme = {"name":"ShipSense","dataColors":[TEAL,"#CF742D",NAVY,"#3B85B8","#7C6FC0"],
             "background":WHITE,"foreground":NAVY,"tableAccent":TEAL}
    emit(REP / "StaticResources/RegisteredResources/ShipSense.json",theme)
    emit(DEF / "report.json",{
        "themeCollection":{"customTheme":{"name":"ShipSense.json","reportVersionAtImport":"5.60",
                                         "type":"RegisteredResources"}},
        "resourcePackages":[{"name":"RegisteredResources","type":"RegisteredResources",
                             "items":[{"name":"ShipSense.json","path":"ShipSense.json","type":"CustomTheme"}]}]},
        DEFINITION+"report/2.1.0")
    p = Page("01   Năng lực kiểm tra", "Năng lực kiểm tra và số ca phát hiện",
        "Quý II/2018     ·     Mỗi cột là một mức kiểm tra theo ngày. Bảng bên phải cho biết hiệu quả khi dành trước một phần số lượt theo bang.",
        "Nguồn Olist, CC BY-NC-SA 4.0     ·     Mặc định 10% kiểm tra, 0% dành trước. Chọn một dòng để xem chỉ số. Kết quả hồi cứu, chưa đo tác động can thiệp.")
    for i, (name,title) in enumerate([("Lượt","Lượt kiểm tra"),("Phát hiện","Đơn trễ phát hiện"),
                                     ("Recall","Recall"),("Precision","Precision"),
                                     ("So với gần hạn","So với gần hạn")]):
        p.add((24+i*280,142,272,110),"card",title,{"Values":[name]})
    p.add((24,266,678,490),"clusteredColumnChart","Ca phát hiện theo mức kiểm tra",
          {"Category":["Mức kiểm tra"], "Y":["Phát hiện","Gần hạn","Ngẫu nhiên"]}, "Mức kiểm tra",True)
    p.add((718,266,698,490),"tableEx","Đánh đổi khi dành trước số lượt theo bang",
          {"Values":["Mức kiểm tra","Dành trước","Lượt","Phát hiện","Recall","Precision","Bỏ sót"]},
          "Mức kiểm tra",True)
    q = Page("02   Độ bao phủ", "Bang nhận nào đang bị bỏ sót?",
        "Chọn mức kiểm tra và tỷ lệ dành trước. Khi bộ lọc trống, chỉ số dùng 10% kiểm tra và 0% dành trước. Bấm một bang để lọc chéo.",
        "Quý II/2018     ·     Dành trước là kịch bản thăm dò. Recall trống khi không có đơn trễ. Cần đọc số ca thực tế cùng tỷ lệ.     ·     Olist, CC BY-NC-SA 4.0")
    for i, name in enumerate(("Mức kiểm tra","Dành trước")):
        q.add((24+i*280,142,272,110),"slicer",name,{"Values":[name]})
    for i,name in enumerate(("Giữ chỗ","Phát hiện","Bỏ sót")):
        q.add((584+i*280,142,272,110),"card",name,{"Values":[name]})
    q.add((24,266,678,490),"clusteredColumnChart","Ca trễ phát hiện theo bang nhận",
          {"Category":["Bang"],"Y":["Phát hiện","Gần hạn"]},"Phát hiện")
    q.add((718,266,698,490),"tableEx","Phân bổ và kết quả theo bang",
          {"Values":["Bang","Đơn","Trễ","Lượt","Phát hiện","Gần hạn","Recall","Recall gần hạn"]},"Đơn")
    emit(DEF / "pages/pages.json", {"pageOrder":[p.id,q.id],"activePageName":p.id},
         DEFINITION + "pagesMetadata/1.0.0")


if __name__ == "__main__":
    semantic()
    report()
