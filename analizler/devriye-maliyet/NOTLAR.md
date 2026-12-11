# Çevre devriyesi: kaç drone, ne maliyet? (30 sn ziyaret hedefi)

**Soru:** En son çizilen alanda çevre devriyesi yapılırken, rotadaki her noktanın üzerinden 30 saniyede bir drone geçmesi için kaç drone gerekir? Hangi sayı maliyet açısından en uygundur?

**Kısa cevap:** Ortalama 30 sn hedefi için en ucuz seçenek **8 adet Kompakt kameralı quad**: ortalama ziyaret aralığı 28 sn, günlük işletme maliyeti **8.476 TL** (ayda yaklaşık 254 bin TL). "Geçişlerin %95'i 30 sn içinde" şartı **24 drone** (25.433 TL/gün) ister. "Hiçbir geçiş 30 sn'yi aşmasın" şartı bu modelle 32 droneda bile sağlanmaz; nedeni batarya değişimlerindeki boşluklardır.

## Yöntem

- **Alan ve ayarlar:** Uygulamada kayıtlı son plan ([alan.json](alan.json)): "Ataköy - Hava Harp Okulu" alanı (9 köşe), 4 sabit şarj ve kalkış istasyonu, rüzgâr 5 m/s (30°), engeller, maliyet ayarları (elektrik 3,2 TL/kWh, şarj verimi %85, batarya 9.500 TL / 300 döngü).
- **Görev:** Çevre devriyesi, 24 saat sürekli gözlem. Devriye halkası 2,9 km, uçuş irtifası 120 m.
- **Filo:** Her denemede tek tip drone kullanıldı. Dronlar 4 istasyona sırayla dağıtıldı. Denenen sayılar 2 ile 32 arasıdır.
- **Ziyaret ölçümü:** Halka üzerine eşit aralıklı 120 kontrol noktası konuldu. Bir drone bir noktanın 30 m yakınından geçtiğinde nokta "ziyaret edilmiş" sayıldı. Dronların zaman çizelgesi saniye saniye izlendi ve her noktada iki geçiş arasındaki süre ölçüldü. İlk 30 dakika (kurulum) dışarıda bırakıldı.
- **Maliyet:** Uygulamanın günlük işletme maliyeti kullanıldı: elektrik ve batarya aşınması. Drone satın alma, personel, bakım ve istasyon yatırımı dahil değildir.

Betik: [ziyaret-maliyet.js](ziyaret-maliyet.js). Ham sonuçlar: [sonuclar/](sonuclar/).

```powershell
node analizler/devriye-maliyet/ziyaret-maliyet.js kompakt 0 2,3,4,5,6,7,8,9,10,11,12,14,16,18,20,24,28,32
```

## Sonuçlar

### Kompakt kameralı quad, tek irtifa

"Havada" aynı anda devriyede olan ortalama drone sayısıdır. "%95 aralık", geçişlerin %95'inin bu süre içinde olduğunu gösterir.

| Drone | Havada | Ort. aralık | Medyan | %95 aralık | En uzun | 30 sn içindeki geçişler | Günlük maliyet | Batarya döngüsü/gün |
|---|---|---|---|---|---|---|---|---|
| 2 | 1,6 | 112 sn | 106 sn | 174 sn | 791 sn | %0,4 | 2.119 TL | 66 |
| 4 | 3,2 | 56 sn | 46 sn | 138 sn | 520 sn | %35 | 4.240 TL | 133 |
| 6 | 4,8 | 37 sn | 30 sn | 102 sn | 389 sn | %50 | 6.359 TL | 199 |
| 7 | 5,7 | 32 sn | 23 sn | 93 sn | 410 sn | %59 | 7.419 TL | 232 |
| **8** | **6,4** | **28 sn** | **22 sn** | **73 sn** | **400 sn** | **%64** | **8.476 TL** | **265** |
| 10 | 8,1 | 22 sn | 17 sn | 62 sn | 379 sn | %74 | 10.597 TL | 332 |
| 12 | 9,7 | 19 sn | 13 sn | 50 sn | 369 sn | %79 | 12.718 TL | 398 |
| 16 | 12,9 | 14 sn | 10 sn | 40 sn | 318 sn | %89 | 16.956 TL | 531 |
| 20 | 16,1 | 11 sn | 8 sn | 36 sn | 280 sn | %93 | 21.194 TL | 664 |
| 24 | 19,4 | 9 sn | 6 sn | 30 sn | 232 sn | %96 | 25.433 TL | 796 |
| 32 | 25,9 | 7 sn | 4 sn | 24 sn | 200 sn | %97 | 33.915 TL | 1.062 |

### Hafif devriye quad, tek irtifa

| Drone | Ort. aralık | %95 aralık | 30 sn içindeki geçişler | Günlük maliyet |
|---|---|---|---|---|
| 8 | 32 sn | 91 sn | %58 | 10.958 TL |
| 10 | 26 sn | 74 sn | %70 | 13.696 TL |
| 16 | 16 sn | 48 sn | %87 | 21.915 TL |
| 24 | 11 sn | 35 sn | %94 | 32.875 TL |

### Katmanlı irtifa açıkken (Kompakt)

| Drone | Hız | Ort. aralık | Günlük maliyet |
|---|---|---|---|
| 4 | 15,2 m/s | 64 sn | 3.909 TL |
| 6 | 11,8 m/s | 54 sn | 5.171 TL |
| 8 | 8,4 m/s | 58 sn | 6.780 TL |
| 10 | 16,7 m/s | 22 sn | 10.597 TL |

## Yorum

1. **Hedefe göre drone sayısı (Kompakt):**

   | Hedef | Drone | Günlük maliyet |
   |---|---|---|
   | Ortalama ziyaret aralığı ≤ 30 sn | 8 | 8.476 TL |
   | Geçişlerin %95'i ≤ 30 sn | 24 | 25.433 TL |
   | Hiçbir geçiş 30 sn'yi aşmasın | 32 ile bile sağlanmaz (en uzun boşluk 200 sn) | |

2. **Elle doğrulama:** Havada gereken drone ≈ halka uzunluğu / (hız × 30 sn) = 2.896 / (16,7 × 30) ≈ 5,8. Batarya değişimi yüzünden bir drone zamanının yaklaşık %80'inde havada: 5,8 / 0,8 ≈ 7,2, yani 8 drone. Benzetim ile hesap uyuşuyor.
3. **Kompakt daha ucuz:** Drone başına günde yaklaşık 1.060 TL; Hafif devriye quad'da yaklaşık 1.370 TL. Kompakt aynı hedefi daha az droneyla sağlar: 8'e karşı 10.
4. **Maliyetin yaklaşık %99'u batarya aşınmasıdır.** Bir şarj döngüsü 9.500 / 300 = 31,7 TL. 8 dronda elektrik günde yalnız yaklaşık 71 TL. Batarya fiyatı veya ömrü değişirse maliyet doğrudan onunla değişir.
5. **Katmanlı irtifa çevre devriyesinde zararlıdır.** 4-8 dronda alt katmandaki dronlar yavaşlar; 8 dronda ortalama aralık 28 sn yerine 58 sn olur. Tek halkada dronlar zaten yatayda aralıklı uçtuğu için bu modda kapatılması önerilir.
6. **Aralıklar düzensizdir.** Medyan ortalamadan kısadır, ama %95 değeri ve en uzun boşluk yüksektir. Boşluklar, batarya değişiminde drone halkadan çekilip yerine yenisi katılana kadar oluşur.
7. **Mevcut filo hedefi sağlamaz:** 4 Kartal (Kompakt) ve 2 Doğan (Hafif devriye) ile ortalama aralık yaklaşık 36-40 sn.

## Olası iyileştirme

Çevre devriyesine 7/24 güvenlikteki "sıcak devir" kuralı eklenebilir: yedek drone yanına varmadan değişecek drone halkadan çıkmaz. Bu, en uzun boşluğu ve %95 aralığını düşürür; %95 hedefi 24'ten daha az droneyla sağlanabilir. Uygulandığında bu analiz aynı betikle yeniden çalıştırılmalıdır.
