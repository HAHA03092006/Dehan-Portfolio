"""Build a GitHub Pages demo from the same data contract as Streamlit."""
import argparse
import json
from pathlib import Path
from shutil import copyfile
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from ui.queue import DEFAULT, load_sources
from ui.review import BUDGETS, FIELDS, prioritize


def make_data():
    orders, shared = load_sources()
    orders['order_id'] = orders.order_id.str[:12]
    if not orders.order_id.is_unique:
        raise ValueError('Có mã đơn trùng sau khi rút gọn.')
    fields = ['risk_rank', *FIELDS]
    days = {}
    for day, group in orders.groupby('purchase_date'):
        ranked = prioritize(group, max(BUDGETS))
        days[day] = [list(row) for row in ranked[fields].itertuples(index=False, name=None)]
    return dict(initial=DEFAULT, fields=fields, shared=shared, days=days)


def build(out):
    data = make_data()
    out.mkdir(parents=True, exist_ok=True)
    (out / 'assets').mkdir(exist_ok=True)
    for src in ('web/index.html', 'web/browser.js', 'ui/style.css', 'ui/console.js',
                'ui/logo.svg', 'vietnam/NOTICE.txt', 'vietnam/LICENSE-XE-DU.txt'):
        copyfile(ROOT / src, out / Path(src).name)
    # Copy only the selected public assets. Never package local DBs, original
    # data, access credentials, personal notes or the models themselves.
    for name in ['OFL.txt', 'inter-latin-wght-normal.woff2', 'inter-vietnamese-wght-normal.woff2']:
        copyfile(ROOT / 'ui/assets' / name, out / 'assets' / name)
    fonts = (ROOT / 'ui/shell.css').read_text(encoding='utf-8').split('[data-testid')[0]
    for language in ('vietnamese', 'latin'):
        fonts = fonts.replace('data:font/woff2;base64,INTER_' + language,
                              './assets/inter-' + language + '-wght-normal.woff2')
    (out / 'site.css').write_text(fonts + (ROOT / 'web/site.css').read_text(encoding='utf-8'),
                                   encoding='utf-8')
    (out / 'orders.json').write_text(
        json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(',', ':')), encoding='utf-8')
    print(f"{out} • {len(data['days'])} ngày • {sum(map(len, data['days'].values()))} đơn ưu tiên")


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--out', type=Path, default=ROOT / 'dist' / 'shipsense-uth')
    build(cli.parse_args().out.resolve())
