"""Chạy bằng python -m streamlit run app.py từ thư mục ShipSense."""
import os
from pathlib import Path
import sqlite3

import streamlit as st

from shipsense.dashboard import Dashboard, View
from shipsense.reviews import InvalidReview

ROOT = Path(__file__).resolve().parent
DB = Path(os.environ.get("SHIPSENSE_DB", ROOT / "var" / "reviews.sqlite"))
ART = ROOT / "artifacts"

st.set_page_config(page_title="ShipSense · Điều phối kiểm tra", page_icon="📦", layout="wide")
st.html("""<style>
header[data-testid="stHeader"],[data-testid="stToolbar"],#MainMenu,footer {display:none!important}
.stMainBlockContainer {padding:0!important; max-width:100%!important}
</style>""")


@st.cache_resource
def load_data(prediction_time, metrics_time):
    return Dashboard(ART)


def ui(name):
    return (ROOT / "ui" / name).read_text(encoding="utf-8")


try:
    board = load_data(*[(ART / f).stat().st_mtime_ns for f in ("predictions.csv", "metrics.csv")])
except (OSError, ValueError, KeyError, IndexError):
    st.error("Không đọc được kết quả. Hãy chạy python -m shipsense.pipeline rồi tải lại trang.")
    st.stop()

state = st.session_state
if "view" not in state:
    state.view = View()


def handle_event():
    event = state.ship_ui.event
    view = state.view
    try:
        if event["type"] == "navigate":
            new_view = View(event["day"], event["rate"], event["page"])
            board.validate(new_view)
            state.view = new_view
        elif event["type"] == "save":
            board.save(view, DB, event["id"], event["action"], event["note"])
            state.success = "Đã lưu kết quả cho đơn " + event["id"][:8].upper() + "."
    except (InvalidReview, ValueError) as exc:
        state.error = str(exc)
    except (KeyError, TypeError):
        state.error = "Yêu cầu không hợp lệ. Vui lòng tải lại trang."
    except (sqlite3.Error, OSError):
        state.error = "Không thể lưu nhật ký. Hãy kiểm tra quyền ghi và thử lại."


screen = st.components.v2.component("shipsense", html='<div id="ship"></div>',
                                    css=ui("style.css"), js=ui("main.js"))
try:
    content = board.payload(state.view, DB)
except (sqlite3.Error, OSError):
    st.error("Không thể mở sổ kiểm tra. Kiểm tra quyền ghi thư mục var và trạng thái tệp SQLite.")
    st.stop()
content.update(success=state.pop("success", ""), error=state.pop("error", ""))
screen(data=content, key="ship_ui", on_event_change=handle_event)
