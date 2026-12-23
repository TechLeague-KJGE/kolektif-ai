"""Evaluasi sederhana dengan tujuh hari terakhir sebagai data uji."""
from pathlib import Path
import pandas as pd
from sklearn.metrics import mean_absolute_error

path = Path(__file__).resolve().parents[1] / "data/sample/prices.csv"
prices = pd.read_csv(path, parse_dates=["date"]).sort_values("date").price
train, test = prices[:-7], prices[-7:]
for name, forecast in {"Harga terakhir": [train.iloc[-1]]*7,
                       "Musiman": train.iloc[-7:]}.items():
    print(name, "MAE (Rp/kg)", round(mean_absolute_error(test, forecast), 2))
