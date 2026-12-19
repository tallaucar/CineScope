"""CineScope analizini tekrarla ve tarayıcı için yerel veri dosyasını oluştur."""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import confusion_matrix, mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import KFold, StratifiedKFold, cross_val_predict
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

URL = "https://raw.githubusercontent.com/rfordatascience/tidytuesday/main/data/2019/2019-01-08/IMDb_Economist_tv_ratings.csv"


def prepare(source):
    raw = pd.read_csv(source)
    frame = raw.drop_duplicates()
    print("Ham kayıt, tekil kayıt, dizi sayısı", len(raw), len(frame), frame.titleId.nunique())
    # Aynı kimlik ve sezon numaralı farklı kayıtları tahmine katma.
    return frame.drop_duplicates(["titleId", "seasonNumber"], keep=False)


def evaluate(frame):
    wide = frame.pivot(index="titleId", columns="seasonNumber", values="av_rating")
    complete = wide[[1, 2, 3]].dropna()
    x, y = complete[[1, 2]], complete[3]
    print("İlk üç sezonu olan dizi sayısı", len(y))
    folds = KFold(n_splits=5, shuffle=True, random_state=42)
    forest = RandomForestRegressor(n_estimators=300, min_samples_leaf=5, random_state=42)
    predictions = {
        "İkinci sezon": x[2],
        "Doğrusal regresyon": cross_val_predict(LinearRegression(), x, y, cv=folds),
        "Random Forest": cross_val_predict(forest, x, y, cv=folds),
    }
    for name, pred in predictions.items():
        print(name, "MAE %.4f  RMSE %.4f  R² %.4f  ±0,5 içinde %d" % (
            mean_absolute_error(y, pred), np.sqrt(mean_squared_error(y, pred)),
            r2_score(y, pred), (abs(y - pred) <= 0.5).sum()))
    target = (y < x[2]).astype(int)
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    model = make_pipeline(StandardScaler(), LogisticRegression())
    result = cross_val_predict(model, x, target, cv=cv)
    print("Düşüş tahmini, satırlar gerçek sınıf, sütunlar tahmin")
    print(confusion_matrix(target, result))
    print("Doğru sayısı", (target == result).sum(), "Çoğunluk kuralı", target.value_counts().max())


def export_web(frame):
    rows = []
    for (key, title), group in frame.sort_values("seasonNumber").groupby(["titleId", "title"]):
        if len(group) < 2:
            continue
        genres = sorted(set(",".join(group.genres).split(",")))
        scores = dict(zip(group.seasonNumber, group.av_rating))
        rows.append([title, ",".join(genres), scores, key])
    output = Path(__file__).with_name("data.js")
    output.write_text("const shows=" + json.dumps(rows, ensure_ascii=False), encoding="utf-8")
    print(len(rows), "dizi hazır. index.html dosyasını açabilirsiniz.")


if __name__ == "__main__":
    data = prepare(sys.argv[1] if len(sys.argv) > 1 else URL)
    evaluate(data)
    export_web(data)
