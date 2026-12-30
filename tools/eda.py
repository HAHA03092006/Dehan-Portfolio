"""Tạo thống kê và biểu đồ từ dữ liệu của từng thí nghiệm."""
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.ticker import FuncFormatter

root = Path(__file__).resolve().parents[1]
out, figures = root / "outputs", root / "figures"
figures.mkdir(exist_ok=True)
ink, teal, muted, clay = "#142F45", "#00796e", "#7594A4", "#BE512F"
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 11, "text.color": ink,
    "axes.edgecolor": "white", "axes.labelcolor": ink, "xtick.color": ink,
    "ytick.color": ink, "axes.spines.top": False, "axes.spines.right": False,
    "axes.spines.left":False, "axes.spines.bottom":False,
    "xtick.major.size": 0, "ytick.major.size": 0, "axes.axisbelow": True})
def save(fig, name):
    fig.savefig(figures / f"{name}.png", dpi=240, bbox_inches="tight",
                pad_inches=0.1, facecolor="white")
    plt.close(fig)

def pct(x, _=None):
    return f"{100*x:.1f}%".replace(".", ",")

def summarize(frame, key):
    return (frame.groupby(key, observed=True).late
            .agg(n_orders="size", n_late="sum", late_rate="mean").reset_index())

def olist():
    df = pd.read_csv(out / "features.csv.gz")
    df["month"] = df.purchase_date.str[:7]
    monthly = summarize(df, "month")
    monthly.to_csv(out / "eda_monthly.csv", index=False)
    s = df[df.split == "test"].copy()
    s["slack_bin"] = pd.cut(s.slack_days, [-np.inf,0,3,7,14,np.inf], right=True,
                            labels=["≤ 0","(0, 3]","(3, 7]","(7, 14]","> 14"])
    sub = summarize(s, "slack_bin")
    sub.to_csv(out / "eda_slack.csv", index=False)
    s["route"] = s.origin_state + " → " + s.destination_state
    (summarize(s, "route").sort_values("n_orders", ascending=False)
     .to_csv(out / "eda_routes.csv", index=False))
    print(sub)
    fig, ax = plt.subplots(figsize=(8.7, 2.65))
    bars = ax.bar(sub.slack_bin.astype(str), sub.late_rate, width=.65, color=[clay]+[teal]*4)
    ax.set_ylim(0,sub.late_rate.max()*1.25)
    ax.yaxis.set_major_formatter(FuncFormatter(pct))
    ax.grid(axis="y",color="#E0E8EB",ls="-")
    ax.bar_label(bars,labels=[pct(x) for x in sub.late_rate],padding=4,weight="bold")
    ax.set_xlabel("Số ngày dự phòng",labelpad=8)
    save(fig,"01_du_phong")
    pol = pd.read_csv(out / "policy_metrics.csv").query("split=='test'")
    fig, ax = plt.subplots(figsize=(8.6,3.0))
    for j,(k,lab,c) in enumerate([("due","Gần hạn",muted),("random","Ngẫu nhiên (kỳ vọng)",ink),
                                 ("risk","ShipSense",teal)]):
        values = pol[pol.policy == k].sort_values("budget").n_found
        bars = ax.bar(np.arange(3)+(j-1)*.245,values,.215,label=lab,color=c)
        ax.bar_label(bars,labels=[(f"{v:.1f}" if k=="random" else str(int(v))).replace(".",",")
                                   for v in values],padding=4,weight="bold",fontsize=10.5)
    ax.set_xticks(range(3),["Kiểm tra 5%","Kiểm tra 10%","Kiểm tra 20%"])
    ax.set_ylim(0,435)
    ax.grid(axis="y",color="#E0E8EB")
    ax.legend(loc="upper left",frameon=False,fontsize=10.5)
    ax.set_ylabel("Số đơn trễ tìm được")
    save(fig,"02_chinh_sach")
    orders = pd.read_csv(out / "scored_orders.csv")
    orders["decile"] = ((10*orders.risk_rank-1)//orders.groupby("purchase_date").late.transform("size"))+1
    (orders.groupby("decile").agg(n_orders=("late","size"),late_rate=("late","mean"),
        mean_score=("risk_score","mean")).to_csv(out/"eda_deciles.csv"))
    d = pd.read_csv(out / "daily_metrics.csv").query("split=='test' and budget==10")
    fig,ax=plt.subplots(figsize=(8.7,2.9))
    for k,label,c in [("risk","ShipSense",teal),("random","Ngẫu nhiên (kỳ vọng)",ink),("due","Gần hạn",clay)]:
        v=d[k].cumsum().to_numpy()
        ax.plot(np.arange(len(d)),v,lw=2.5,c=c,label=label,ls="--" if k=="random" else "-")
        ax.text(len(v)+1,v[-1],(f"{v[-1]:.1f}" if k=="random" else str(int(v[-1]))).replace(".",","),color=c,va="center",weight="bold")
    ax.set_xlim(0,len(d)+9)
    ticks=[0,14,30,44,61,75,90]
    ax.set_xticks(ticks,[pd.Timestamp(d.iloc[i].purchase_date).strftime("%d/%m") for i in ticks])
    ax.grid(axis="y",color="#E0E8EB")
    ax.legend(frameon=False,fontsize=10.5)
    ax.set_ylabel("Số đơn trễ lũy kế")
    save(fig,"03_luy_ke")

if __name__ == "__main__":
    olist()
