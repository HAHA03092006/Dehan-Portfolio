"""ShipSense console. Run with python -m streamlit run app.py."""
import base64
import os
from pathlib import Path
import sqlite3

import streamlit as st

from ui.queue import DEFAULT, DEMO, OUT, ROOT, apply_action, load_sources, payload
from ui.review import ReviewChanged

DB = Path(os.environ.get("SHIPSENSE_DB", ROOT / "runtime/reviews.sqlite3"))
UI = ROOT / "ui"
st.set_page_config(page_title="ShipSense · Kiểm tra đơn hàng", page_icon="📦", layout="wide")


def body_style():
    css = (UI / "shell.css").read_text(encoding="utf-8")
    for charset in ("vietnamese", "latin"):
        data = (UI / f"assets/inter-{charset}-wght-normal.woff2").read_bytes()
        css = css.replace(f"INTER_{charset}", base64.b64encode(data).decode())
    return css


def receive():
    state = st.session_state
    event = state.console.get("event")
    if not isinstance(event, dict):
        return
    try:
        state.day, state.message = apply_action(event, sources()[0], DB, state.get("day", DEFAULT))
    except (ValueError, ReviewChanged, OSError, sqlite3.Error) as error:
        state.problem = str(error)


@st.cache_resource(show_spinner=False)
def _cached_sources(revisions):
    # Streamlit uses the file timestamps as the cache key after a model rebuild.
    return load_sources()


def sources():
    inputs = (
        OUT / "scored_orders.csv", OUT / f"demo_{DEMO}.csv", OUT / "policy_metrics.csv",
        OUT / "daily_metrics.csv", ROOT / "vietnam/ranking.csv", ROOT / "vietnam/metrics.csv",
        ROOT / "vietnam/rolling.csv", UI / "assets/brazil.json",
    )
    return _cached_sources(tuple(file.stat().st_mtime_ns for file in inputs))


st.html(f"<style>{body_style()}</style>")
try:
    orders, shared = sources()
    data = payload(orders, shared, st.session_state.get("day", DEFAULT), DB)
    data["message"] = st.session_state.pop("message", "")
    data["problem"] = st.session_state.pop("problem", "")
    component = st.components.v2.component(
        "shipsense_console",
        html='<div id="shipsense" lang="vi"></div>',
        css=(UI / "style.css").read_text(encoding="utf-8"),
        js=(UI / "console.js").read_text(encoding="utf-8"),
    )
    component(data=data, key="console", on_event_change=receive, width="stretch")
except (OSError, KeyError, ValueError, sqlite3.Error) as exc:
    st.error(f"Không đọc được dữ liệu ShipSense. Kiểm tra quyền truy cập và các tệp trong README. {exc}")
