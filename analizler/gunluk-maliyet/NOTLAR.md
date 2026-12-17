# Bir günlük drone uçuş maliyeti (tek şarj istasyonu)

**Soru:** Güncel düzende (Ataköy - Hava Harp Okulu alanı, kalkış noktasının hemen yanında tek şarj istasyonu, 4 Kartal + 2 Doğan) dronları bir gün boyunca uçurmanın maliyeti nedir?

**Kısa cevap:**

| Görev | Uçan drone | Toplam uçuş | Uçulan yol | Günlük maliyet | Aylık | Yıllık |
|---|---|---|---|---|---|---|
| Çevre devriyesi (24 saat) | 4 Kartal | 84 saat | 4.395 km | **3.909 TL** | 117 bin TL | 1,43 milyon TL |
| 7/24 güvenlik | 4 Kartal + 2 Doğan | 48 saat | 1.976 km | **2.313 TL** | 69 bin TL | 844 bin TL |

Maliyetin **%99'u batarya aşınmasıdır**. Elektrik günde yalnız 22-33 TL tutar.

## Yöntem

- Uygulamanın hesap motoru, alan ve ayarlar [../devriye-maliyet/alan.json](../devriye-maliyet/alan.json) dosyasından, filo uygulamanın varsayılan filosundan alındı.
- Tek şarj istasyonu kalkış noktasının ("Ana kapı") 15 m doğusunda, 3 şarj yuvalı.
- Çevre devriyesi 24 saat sürekli gözlemle, uygulamanın otomatik drone seçimiyle planlandı. 7/24 güvenlik kendi 24 saatlik benzetimiyle hesaplandı.
- Her dronun havada kalma süresi ve uçtuğu yol zaman çizelgesinden ölçüldü.
- Maliyet:
  - **Elektrik** = harcanan enerji ÷ şarj verimi (%85) × 3,2 TL/kWh, yani kWh başına 3,76 TL.
  - **Batarya aşınması** = kullanılan batarya çevrimi × 9.500 TL ÷ 300 çevrim, yani çevrim başına 31,7 TL.
- Drone ve batarya satın alma, şarj istasyonu kurulumu, personel, bakım ve sigorta dahil değildir.

Betik: [gunluk-maliyet.js](gunluk-maliyet.js). Ham sonuç: [sonuclar/gunluk-maliyet.json](sonuclar/gunluk-maliyet.json).

```powershell
node analizler/gunluk-maliyet/gunluk-maliyet.js
```

## Çevre devriyesi, 24 saat

Otomatik seçim 4 Kartal'ı kullanır; Doğan'lar yedekte kalır. Ortalama ziyaret aralığı 62 sn.

| Drone | Uçuş | Yol | Enerji | Batarya çevrimi | Elektrik | Aşınma | Toplam |
|---|---|---|---|---|---|---|---|
| Kartal-1 | 21,1 sa | 1.104 km | 2,19 kWh | 30,6 | 8,2 TL | 970 TL | 978 TL |
| Kartal-2 | 21,1 sa | 1.101 km | 2,19 kWh | 30,6 | 8,2 TL | 970 TL | 978 TL |
| Kartal-3 | 21,0 sa | 1.096 km | 2,18 kWh | 30,6 | 8,2 TL | 968 TL | 976 TL |
| Kartal-4 | 21,0 sa | 1.095 km | 2,18 kWh | 30,6 | 8,2 TL | 969 TL | 977 TL |
| **Toplam** | **84,2 sa** | **4.395 km** | **8,74 kWh** | **122,4** | **32,9 TL** | **3.876 TL** | **3.909 TL** |

Birim maliyet: saatte 163 TL, uçuş saati başına 46 TL, km başına 0,89 TL.

## 7/24 güvenlik

6 dronun hepsi kullanılır: aynı anda 2 devriye + 1 yedek. Kapsama %93,1, ortalama tekrar 329 sn.

| Drone | Uçuş | Yol | Enerji | Batarya çevrimi | Elektrik | Aşınma | Toplam |
|---|---|---|---|---|---|---|---|
| Kartal-1 | 10,3 sa | 424 km | 0,95 kWh | 13,3 | 3,6 TL | 420 TL | 424 TL |
| Kartal-2 | 9,5 sa | 392 km | 0,88 kWh | 12,3 | 3,3 TL | 390 TL | 394 TL |
| Kartal-3 | 5,9 sa | 245 km | 0,55 kWh | 7,7 | 2,1 TL | 244 TL | 246 TL |
| Kartal-4 | 4,4 sa | 180 km | 0,41 kWh | 5,7 | 1,5 TL | 181 TL | 182 TL |
| Doğan-1 | 9,6 sa | 397 km | 1,65 kWh | 17,9 | 6,2 TL | 568 TL | 574 TL |
| Doğan-2 | 8,2 sa | 338 km | 1,41 kWh | 15,4 | 5,3 TL | 488 TL | 493 TL |
| **Toplam** | **48,0 sa** | **1.976 km** | **5,85 kWh** | **72,3** | **22,0 TL** | **2.291 TL** | **2.313 TL** |

Birim maliyet: saatte 96 TL, uçuş saati başına 48 TL, km başına 1,17 TL.

## Duyarlılık (TL/gün)

| Değişiklik | Çevre devriyesi | 7/24 güvenlik |
|---|---|---|
| Temel (9.500 TL, 300 çevrim) | 3.909 | 2.313 |
| Batarya ömrü 500 çevrim | 2.358 | 1.397 |
| Batarya ömrü 800 çevrim | 1.486 | 881 |
| Batarya fiyatı 7.000 TL | 2.889 | 1.710 |
| Batarya fiyatı 12.000 TL | 4.929 | 2.916 |
| Elektrik fiyatı 2 katı | 3.942 | 2.335 |

## Yorum

1. **Maliyeti batarya belirler.** Elektrik fiyatı iki katına çıksa günlük maliyet %1 artar. Batarya ömrünün 300'den 500 çevrime çıkması ise maliyeti %40 düşürür. Batarya seçimi ve bakımı (tam boşaltmama, uygun sıcaklıkta şarj) en etkili tasarruf yoludur.
2. **Çevre devriyesi daha pahalıdır.** Dört drone günün yaklaşık 21 saatinde havadadır; güvenlik modunda dronlar sırayla uçar ve toplam uçuş yarıya iner.
3. **Batarya yenileme sıklığı:** Çevre devriyesinde her Kartal günde 30,6 çevrim yapar. Üç bataryası olduğu için her batarya günde yaklaşık 10 çevrim yapar ve yaklaşık 29 günde ömrünü doldurur. Yani her ay yaklaşık 12 batarya yenilenir (yaklaşık 114 bin TL).
4. **Tek istasyonun şarj kapasitesi yetmez (çevre devriyesi):** Günde 122 şarj × 70 dk = 143 saat şarj gerekir; 3 yuva günde en çok 72 saat şarj yapabilir. Çevre devriyesi hesabı şarj yuvası sayısını hesaba katmadığı için bu plan tek istasyonla 24 saat sürdürülemez. En az 6 şarj yuvası gerekir. 7/24 güvenlik benzetimi yuvaları hesaba katar ve kapsamanın %93,1'e düşmesinin nedeni de budur.
5. **Kapsam dışı:** Drone satın alma, ilk batarya setleri, istasyon, personel ve bakım maliyetleri eklenirse gerçek işletme maliyeti daha yüksek olur.
