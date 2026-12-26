"""Kiểm tra cục bộ. Thêm --schemas để tải lược đồ JSON chính thức của Microsoft."""
from argparse import ArgumentParser
from base64 import b64decode
import csv
import json
from pathlib import Path
import re
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parent
PROJECT = ROOT / "powerbi"


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def verify_structure():
    shortcut = read(PROJECT / "ShipSense.pbip")
    report = PROJECT / shortcut["artifacts"][0]["report"]["path"]
    reference = read(report / "definition.pbir")["datasetReference"]["byPath"]["path"]
    semantic = (report / reference).resolve()
    assert semantic == PROJECT / "ShipSense.SemanticModel"
    assert read(semantic / "definition.pbism")["version"] == "1.0"
    model = read(semantic / "model.bim")["model"]
    table, = model["tables"]
    partition, = table["partitions"]
    assert partition["mode"] == "import" and partition["source"]["type"] == "m"
    source = "\n".join(partition["source"]["expression"])
    encoded, = re.findall(r'Binary.FromText\("([^"]+)"',source)
    path = ROOT / "data/states.csv"
    assert b64decode(encoded,validate=True) == path.read_bytes()
    with path.open(encoding="utf-8") as fp:
        reader = csv.DictReader(fp)
        assert set(reader.fieldnames) == {c["sourceColumn"] for c in table["columns"]}
        assert len({(r["rate"],r["share"],r["state"]) for r in reader}) == 324
    fields = {"Measure":{m["name"] for m in table["measures"]},
              "Column":{c["name"] for c in table["columns"]}}
    for m in table["measures"]:
        assert set(re.findall(r"\[([^\]]+)\]",m["expression"])) <= fields["Measure"] | fields["Column"]
    definition = report / "definition"
    theme = read(definition / "report.json")["resourcePackages"][0]
    assert (report / "StaticResources" / theme["name"] / theme["items"][0]["path"]).is_file()
    pages = read(definition / "pages/pages.json")
    assert pages["activePageName"] in pages["pageOrder"]
    visuals = []
    for key in pages["pageOrder"]:
        folder = definition / "pages" / key
        page = read(folder / "page.json")
        assert page["name"] == key
        occupied = []
        for path in sorted((folder / "visuals").glob("*/visual.json")):
            record = read(path)
            name = record["name"]
            assert path.parent.name == name and name not in visuals
            visuals.append(name)
            pos = record["position"]
            x,y,w,h = [pos[k] for k in ("x","y","width","height")]
            assert x>=0 and y>=0 and x+w<=page["width"] and y+h<=page["height"]
            for a,b,c,d in occupied:
                assert x+w<=a or a+c<=x or y+h<=b or b+d<=y
            occupied.append((x,y,w,h))
            for role in record["visual"].get("query",{}).get("queryState",{}).values():
                for p in role["projections"]:
                    kind, = p["field"]
                    field = p["field"][kind]
                    assert field["Property"] in fields[kind]
                    assert field["Expression"]["SourceRef"]["Entity"] == table["name"]
    assert len(visuals) == 20
    print(f'{len(pages["pageOrder"])} pages, {len(visuals)} visuals, {len(fields["Measure"])} measures, CSV matches.')


def verify_schemas():
    from urllib.request import urlopen
    from jsonschema import Draft7Validator
    from referencing import Registry
    from referencing.jsonschema import DRAFT7

    cache = {}
    def fetch(url):
        if url in cache:
            return
        if not url.startswith("https://developer.microsoft.com/json-schemas/fabric/"):
            raise ValueError("Only Microsoft Fabric JSON Schema URLs are accepted")
        with urlopen(url,timeout=25) as fp:
            schema = json.load(fp)
        cache[url] = schema
        for link in re.findall(r'"\$ref":\s*"([^"]+)"',json.dumps(schema)):
            if not link.startswith("#"):
                fetch(urljoin(url, link.split("#")[0]))

    docs = []
    for path in PROJECT.rglob("*"):
        if path.suffix not in (".json", ".pbip", ".pbism", ".pbir"):
            continue
        obj = read(path)
        if "$schema" in obj:
            fetch(obj["$schema"])
            docs.append((path, obj))
    registry = Registry().with_resources((k,DRAFT7.create_resource(s)) for k,s in cache.items())
    for path, doc in docs:
        validator = Draft7Validator(cache[doc["$schema"]],registry=registry)
        validator.validate(doc)
    assert len(docs) == 28
    print(f"Microsoft Fabric schemas OK: {len(docs)} files, {len(cache)} schema resources.")


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--schemas",action="store_true")
    verify_structure()
    if parser.parse_args().schemas:
        verify_schemas()
