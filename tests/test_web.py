"""Verify that the public demo reproduces the source without private reviews."""
import json
from pathlib import Path
import pandas as pd
from tools.build_pages import build

ROOT = Path(__file__).resolve().parents[1]


def test_public_assets(tmp_path):
    build(tmp_path)
    data = json.loads((tmp_path / 'orders.json').read_text(encoding='utf-8'))
    assert data['initial'] == '2018-05-15'
    assert len(data['days']) == 92
    assert not {'status', 'note', 'saved_utc', 'late', 'delivered_date', 'due_rank'} & set(data['fields'])
    assert not list(tmp_path.rglob('*.sqlite*'))
    idx = data['fields'].index('order_id')
    ids = set()
    for source in ('scored_orders.csv', 'demo_2017-03-20.csv'):
        full = pd.read_csv(ROOT / 'outputs' / source)
        for date, group in full.groupby('purchase_date'):
            day = data['days'][date]
            assert data['shared']['calendar'][date] == len(group)
            assert len(day) == len(group) * 20 // 100
            ranked = group.sort_values('risk_rank').order_id.str[:12].tolist()
            for quota in [5, 10, 20]:
                k = len(group) * quota // 100
                assert [row[idx] for row in day[:k]] == ranked[:k]
            ids.update(row[idx] for row in day)
    assert len(ids) == 3911
    for asset in ['logo.svg', 'index.html', 'site.css', 'style.css', 'console.js',
                  'browser.js', 'assets/OFL.txt', 'NOTICE.txt', 'LICENSE-XE-DU.txt']:
        assert (tmp_path / asset).is_file()
