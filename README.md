# CineScope · Bir diziye başlamaya değer mi?

**Talha Uçar · Aktüerya Bilimleri · Python ve Veri Bilimi**

Bir dizinin ortalama puanı yüksek olsa bile sezonları arasında büyük farklar olabilir. CineScope, izleyicinin bu farklara ne kadar önem verdiğini seçmesine olanak tanır. Projenin ikinci sorusu, ilk iki sezonun puanlarından üçüncü sezonu ne kadar iyi tahmin edebileceğimizdir.

## Dizi önerisi

![Gizem türündeki ilk beş öneri](kisisel_oneriler.png)

Uygulama 417 diziyi tür, ortalama puan ve sezon sayısına göre filtreler. İzleyici daha önce izlediği dizileri listeden çıkarabilir. Her diziye tıklayarak sezon puanlarını ve hesaplamayı görebilir.

**Öneri puanı = sezon ortalaması − istikrar katsayısı × sezon puanlarının standart sapması**

Her sezona eşit ağırlık verilir. Standart sapma gözlenen sezonların tamamı üzerinden hesaplanır. Yükselişler de düşüşler gibi dalgalanmayı artırır. Bu sıralama kişisel beğeni olasılığını ölçmez.

**Deneme** · Gizem türünü, en az 3 sezonu ve 8,0 ortalamayı seçin. Sherlock ile Lost izlenmiş sayılsın. Katsayı 0 iken Homicide ikinci sıradadır. Katsayı 1 olduğunda daha istikrarlı olan How to Get Away with Murder ikinci sıraya geçer.

## Üçüncü sezon tahmini

876 dizinin 2.266 sezon kaydından birebir tekrarlanan bir satır çıkarıldı. Aynı dizi ve sezon numarasına ait belirsiz eşleşmeler model ve öneri verilerinden ayrıldı. İlk üç sezonu bulunan 277 dizide her satır bir diziyi temsil ediyor. İlk iki sezonun puanları girdi, üçüncü sezon puanı hedef olarak kullanıldı.

![Tahmin yöntemleri](model_karsilastirma.png)

| Yöntem | MAE | RMSE | R² | ±0,5 puan içinde |
|---|---:|---:|---:|---:|
| İkinci sezon puanını kullanma | 0,2248 | 0,3507 | 0,6812 | 253/277 |
| Doğrusal regresyon | 0,2350 | 0,3583 | 0,6671 | 250/277 |
| Random Forest | 0,2682 | 0,4015 | 0,5820 | 245/277 |

İki regresyon modeli aynı beş katlı çapraz doğrulama gruplarında sınandı. İkinci sezon puanını aynen kullanmak bu örneklemde en düşük ortalama mutlak hatayı verdi.

**Puan düşüşü** · Lojistik regresyon, üçüncü sezonun ikinci sezondan daha düşük puan alıp almayacağını 139 dizide doğru sınıflandırdı. Her dizi için düşüş olmayacağını varsaymak 140 doğru sonuç verirdi. Bu nedenle öneri sıralamasına yön tahminini eklemedim.

## Yerel çalıştırma

Python 3.11 veya 3.12 ile proje klasöründe bir terminal açın. İlk çalıştırmada veri kaynağına erişmek için internet gerekir.

```bash
python -m pip install -r requirements.txt
python analiz.py
```

İndirilmiş kaynak dosyanız varsa ikinci komut yerine `python analiz.py imdb.csv` kullanabilirsiniz. Analiz, sonuçları terminale yazdırır ve aynı klasörde `data.js` dosyasını oluşturur. Ardından `index.html` dosyasını tarayıcıda açın. Filtreleme ve sıralama tarayıcıda JavaScript ile çalışır. Sayfa yenilendiğinde seçimler başlangıç örneğine döner.

## Kaynak ve sınırlar

[The Economist ve IMDb verileri · TidyTuesday, 8 Ocak 2019](https://github.com/rfordatascience/tidytuesday/tree/main/data/2019/2019-01-08)

1990–2018 arşivi dram etiketi taşıyan seçili yapımları içerir. Bazı dizilerin sonraki sezonları arşivde yer almaz. Çapraz doğrulama diziler arasında yapıldı. Gelecek yıllardaki performans ve kullanıcı memnuniyeti ayrıca ölçülmelidir.

Proje kapsamında kod, arayüz ve yazılı anlatım hazırlanırken yapay zekâ desteği alındı.
