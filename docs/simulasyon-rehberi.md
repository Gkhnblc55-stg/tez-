# Nöbetçi Simülasyonunu Anlamak İçin Rehber

Bu rehber, uygulamadaki 7/24 güvenlik devriyesi ve dış drone saldırısı simülasyonunu anlamak için gereken bilgileri bir araya getirir. Önce kullanılan endüstri mühendisliği yöntemlerini, sonra her birini anlamak için gereken ön bilgiyi, en son simülasyonun adım adım nasıl işlediğini ve sonuçların nasıl okunacağını anlatır.

Lisans tezi için model sade tutulmuştur: drone arıza modeli (üstel dağılım), düzeltici bakım (tamir istasyonu, kurtarma aracı), kullanılabilirlik analizi ve çevre devriyesindeki oransal geri beslemeli hız kontrolü uygulamadan çıkarılmıştır. Performans göstergelerinin tamamı korunmuştur.

Matematiksel modellerin tam yazımı (karar değişkenleri, amaç fonksiyonu, kısıtlar) için: [yoneylem-modelleri.md](yoneylem-modelleri.md).

## İçindekiler
1. [Büyük resim: simülasyon ne yapıyor?](#1-büyük-resim-simülasyon-ne-yapıyor)
2. [Kullanılan endüstri mühendisliği yöntemleri](#2-kullanılan-endüstri-mühendisliği-yöntemleri)
3. [Bilinmesi gereken ön bilgiler](#3-bilinmesi-gereken-ön-bilgiler)
4. [Simülasyon adım adım nasıl işliyor?](#4-simülasyon-adım-adım-nasıl-işliyor)
5. [Sonuçları okuma: ölçütler sözlüğü](#5-sonuçları-okuma-ölçütler-sözlüğü)
6. [Parametreler ve beklenen etkileri](#6-parametreler-ve-beklenen-etkileri)
7. [Kendiniz deneyerek öğrenin: 8 deney](#7-kendiniz-deneyerek-öğrenin-8-deney)
8. [Varsayımlar ve sınırlar](#8-varsayımlar-ve-sınırlar)
9. [Kod haritası](#9-kod-haritası)
10. [Okuma listesi](#10-okuma-listesi)

---

## 1. Büyük resim: simülasyon ne yapıyor?

Uygulama üç soruyu birlikte yanıtlar:

1. **Nereye kurayım?** Şarj ve kalkış istasyonları, sensörler ve karıştırıcılar nereye konmalı? *(tesis yerleşimi)*
2. **Nasıl işleteyim?** Hangi drone ne zaman kalkar, ne zaman devreder, batarya ve şarj sırası nasıl yönetilir? *(çizelgeleme ve atama)*
3. **Ne kadar güvenliyim?** Batarya ve şarj kısıtları altında devriye kesintisiz sürüyor mu, dış saldırılar durduruluyor mu? *(benzetim ve performans ölçümü)*

```mermaid
flowchart TB
  G[Girdiler: alan sınırı, filo, rüzgâr,<br/>sensör ve emniyet stoğu sayısı] --> Y[Yerleşim<br/>p-medyan, kapsama]
  Y --> B[Benzetim<br/>24 saat, 10 sn adım,<br/>belirlenimci]
  B --> K{Karşılaştırma<br/>sözlükbilimsel seçim}
  K -->|en güvenli düzen| S[Seçilen plan]
  S --> D[Saldırı benzetimi<br/>tespit, sınıflandırma, önleme]
  D --> R[Sonuçlar ve öneriler<br/>kapsama, takip oranı, emniyet stoğu sayısı]
```

Uygulama bir **karar destek sistemidir**: en iyi düzeni kesin olarak ispatlamaz. Aday düzenleri üretir, her birini 24 saat benzetir ve güvenliği en yüksek olanı seçer. Devriye benzetimi belirlenimcidir (aynı girdi her zaman aynı sonucu verir); rastgelelik yalnız dış saldırı benzetiminde vardır.

---

## 2. Kullanılan endüstri mühendisliği yöntemleri

| # | Yöntem | Uygulamada nerede | İlgili ders veya konu |
|---|---|---|---|
| 1 | **Ayrık olay ve sabit adımlı benzetim** | 24 saatlik devriye (10 s adım), saldırı (1 s adım) | Benzetim (Simülasyon) |
| 2 | **Monte Carlo yöntemi** | Her saldırı türü 20 denemeyle | Benzetim, Olasılık |
| 3 | **Tesis yerleşimi: p-medyan** | Şarj ve kalkış istasyonlarının yeri | Tesis Planlama, Yöneylem Araştırması |
| 4 | **En büyük kapsama yerleşimi** | Radar, RF, kamera, akustik sensör ve karıştırıcı yerleri | Tesis Planlama (kapsama modelleri) |
| 5 | **Kapasite planlama ve görev oranı** | Kaç drone gerekir; batarya ve şarj darboğazı | Üretim Planlama, Kapasite Planlama |
| 6 | **Kuyruk (sıra) sistemi** | Şarj yuvalarında ilk gelen ilk çıkar sırası | Kuyruk Teorisi |
| 7 | **Yedek parça ve emniyet stoğu mantığı** | Hazır yedek drone ve yedek bataryalar | Envanter (Stok) Yönetimi |
| 8 | **Rotalama: GSP, en yakın komşu ve 2-opt** | Alan tarama ve noktasal kontrol turları | Araç Rotalama, Kombinatoryal Optimizasyon |
| 9 | **Kapsama yol planlaması** | Biçerdöver (gidiş geliş) şeritleri, iç içe devriye halkaları | Rotalama, Robotik yol planlama |
| 10 | **Çizelgeleme ve dağıtım kuralları** | Görev devri (sıcak devir), en acil tehdide en yakın devriye dronunu atama, boşalan yere stok drone | Çizelgeleme |
| 11 | **Atama problemi** | Drone ile arsa/kalkış noktası, drone ile istasyon eşleştirme | Yöneylem Araştırması |
| 12 | **Çok amaçlı karar verme** | Sözlükbilimsel seçim (güvenlik önce); enerji ve süre dengesi | Çok Kriterli Karar Verme |
| 13 | **Sezgisel yöntemler** | Açgözlü seçim, takas iyileştirmesi, yerel arama | Sezgisel Optimizasyon |
| 14 | **Performans göstergeleri** | Kapsama, tam kapsama, en uzun boşluk, yedek bulunurluğu, müdahale süresi, sızma oranı | İstatistik, Performans Ölçümü |
| 15 | **Şans kısıtlı karar** | "Takibe ayrılan dronların en az %95'inin yerine geçecek en az emniyet stoğu" | Stokastik Programlama |
| 16 | **Duyarlılık analizi** | Emniyet stoğu sayısına göre yerine geçme oranı ve devriye boşluğu tablosu | Yöneylem Araştırması |

---

## 3. Bilinmesi gereken ön bilgiler

Her başlıkta önce kavram, sonra **uygulamadaki karşılığı** verilmiştir.

### 3.1 Olasılık ve istatistik

| Kavram | Kısa açıklama | Uygulamadaki karşılığı |
|---|---|---|
| Rastgele değişken | Değeri şansa bağlı büyüklük | Tespit olup olmadığı, saldırı yönü |
| **Bernoulli denemesi** | Olur ya da olmaz, olasılığı $p$ | Her saniye bir sensörün tehdidi görmesi; karıştırmanın başarısı ($p^{jam}=0{,}7$) |
| Düzgün dağılım $U(a,b)$ | Aralıktaki her değer eşit olası | Tehdit irtifası (ör. 60-110 m), hızı, geliş yönü |
| Ortalama ve oran | Toplam / sayı; bir durumun zaman içindeki payı | Ortalama müdahale süresi, kapsama oranı |
| Göreli sıklık | Olay sayısı / deneme sayısı | Tespit oranı, sızma oranı |

### 3.2 Benzetim (simülasyon)

| Kavram | Açıklama | Uygulamadaki karşılığı |
|---|---|---|
| **Durum değişkeni** | Sistemin o anki resmi | Her dronun durumu, bataryası, konumu; şarj yuvalarının boşalma anları |
| **Olay** | Durumu değiştiren an | Kalkış, varış, iniş, şarj bitişi, tespit, takibin başlaması |
| **Sabit zaman adımı** | Saat eşit aralıklarla ilerler | Devriyede 10 s, saldırıda 1 s |
| **Isınma süresi** | Başlangıçtaki boş sistem dönemi; ölçüme katılmaz | İlk kalkışlar tamamlanana kadar (en çok 30 dk) |
| **Deneme (koşu, replikasyon)** | Aynı modelin farklı rastgele sayılarla tekrarı | Devriye benzetimi belirlenimci olduğu için düzen başına 1 koşu; saldırı türü başına 20 deneme |
| **Tohum (seed)** | Rastgele sayı üretecinin başlangıcı; aynı tohum aynı sonucu verir | Dış tehdit ayarlarındaki tohum (yalnız saldırı benzetiminde) |
| **Ortak rastgele sayılar** | Karşılaştırılan seçenekleri aynı senaryolarla denemek | Saldırı benzetiminde her emniyet stoğu sayısı aynı tehdit tohumlarıyla denenir; fark şanstan değil düzenden gelir |
| Doğrulama ve geçerleme | Model doğru mu kodlandı, gerçeği yansıtıyor mu? | 57 otomatik test (`npm test`); gerçek veriyle geçerleme kullanıcıya bırakılmıştır |

### 3.3 Yedeklilik

| Kavram | Açıklama | Uygulamadaki karşılığı |
|---|---|---|
| **Yedeklilik** | Yedek birim, hizmetin kesilmemesini sağlar | "Her an hazır yedek" sayısı; 4 ve üzeri dronede en az 2 istasyon kuralı |
| Emniyet stoğu | Talep dalgalanmasına karşı tutulan fazla | Hazır yedek drone ve yedek bataryalar |

Uygulamada bir dronun etkin kapasitesi doğrudan görev oranıdır: $\kappa=\delta$ (arıza ve tamir modellenmez).

### 3.4 Kapasite, darboğaz ve kuyruk

- **Görev oranı (duty):** Bir dronun zamanının ne kadarını devriyede geçirdiği. Örneğin 30 dk uçup 20 dk istasyonda geçiren drone için $\delta=30/50=0{,}6$.
- **Darboğaz:** Bataryanın şarj süresi uçuş süresinden uzunsa, yedek batarya sayısı az olduğunda drone bataryayı beklemek zorunda kalır. Formül: $\pi=\max\big(c,\ (c+0{,}85\,t^{ch})/b\big)$.
- **Kuyruk:** Her istasyonda $c$ şarj yuvası vardır. Boşalan bataryalar ilk gelen ilk çıkar sırasıyla şarja girer. Yuvalar doluysa bekleme oluşur. Bu, çok sunuculu bir kuyruk sistemidir.
- **Kapasite planlama:** $k$ yuvayı sürekli doldurmak için gereken drone sayısı: $N=\lceil 1{,}1\,k/\bar\kappa\rceil+r$.

### 3.5 Tesis yerleşimi

| Model | Soru | Uygulamada |
|---|---|---|
| **p-medyan** | $p$ tesis açılacak; talep noktalarına toplam (ortalama) uzaklık en az olsun | Şarj istasyonları; talep = devriye rotası üzerindeki 120 nokta |
| **p-merkez** | En uzak talep noktasının uzaklığı en az olsun | Yalnız kısıt olarak kullanılır: en uzak nokta, en kısa menzilin dörtte birini geçmesin |
| **En büyük kapsama (MCLP)** | Sınırlı sayıda tesisle olabildiğince çok talebi kapsa | Sensörler; talep = 36 yön × 3 tehdit profili |

**Aday nokta ve talep noktası:** Sürekli bir alanda sonsuz seçenek vardır. Uygulama alanı bir ızgaraya böler (aday noktalar) ve rotayı eşit aralıklı noktalarla temsil eder (talep noktaları). Böylece problem ayrık hale gelir.

### 3.6 Rotalama

| Kavram | Açıklama | Uygulamada |
|---|---|---|
| **Gezgin satıcı problemi (GSP)** | Tüm noktaları bir kez ziyaret edip başa dönen en kısa tur | Noktasal kontrol (ilgi noktaları), şerit sırası |
| **En yakın komşu** | Her adımda en yakın ziyaret edilmemiş noktaya git | Başlangıç turu |
| **2-opt** | İki kenarı çaprazlamadan kurtararak turu kısalt | Tur iyileştirme |
| **Kapsama yol planlaması** | Bir alanı tamamen tarayan yol | Biçerdöver (gidiş geliş) şeritleri; şerit yönü rüzgâr ve dönüş sayısına göre seçilir |
| İç içe halka rotası | Sınırdan içeri kamera izi genişliğinde halkalar | 7/24 devriye rotası |
| **Tekrar ziyaret süresi** | Bir noktanın iki görülmesi arası süre | $L/(k\,v)$; rota uzunluğu / (drone sayısı × hız) |

### 3.7 Çizelgeleme ve atama

- **Dağıtım kuralı (dispatching rule):** Her an basit bir kurala göre karar verilir. Uygulamada iki kural vardır:
  - **Görev devri:** Görevdeki dronun ayrılmaya kalan süresi, en yakın hazır yedeğin varış süresi + devir payını (3 dk) geçmeyecek duruma gelince yedek kalkar. Böylece yuva boş kalmaz (sıcak devir).
  - **Takip ataması:** Tespit edilen tehditler hedefe kalan süreye göre sıralanır; her birine en yakın boştaki devriye dronu atanır ve tehdit bitene kadar onu bırakmaz. Boşalan devriye yerine emniyet stoğu drone gönderilir. Bu, çizelgelemedeki **en erken bitiş tarihi (EDD)** kuralının karşılığıdır.
- **Atama problemi:** Her işe bir kaynak. Uygulamada drone ile arsa ve kalkış noktası (alan tarama), drone ile istasyon (devriye), devriye dronu ile tehdit ve stok dron ile boşalan devriye yeri (savunma) atamaları vardır.

### 3.8 Çok amaçlı karar verme

| Yöntem | Açıklama | Uygulamada |
|---|---|---|
| **Sözlükbilimsel (öncelik sıralı)** | Önce 1. amaç; eşitse 2. amaç... | İstasyon sayısı seçimi: (1) kapsama, (2) hazır yedek, (3) enerji, (4) istasyon sayısı |
| **Ağırlıklı geometrik ortalama** | $E^{1-\lambda}\,T^{\lambda}$; logaritmada $(1-\lambda)\ln E+\lambda\ln T$ | Alan taramada enerji ile süre dengesi; "Öncelik" sürgüsü $\lambda$'yı belirler |
| Ceza yöntemi | Kısıt ihlaline amaçta ceza | Sürekli gözlemde tekrar aralığı aşılırsa ceza |
| Pareto (baskın olmayan) çözüm | Bir amacı kötüleştirmeden diğeri iyileşemiyorsa | Emniyet stoğu sayısı ve devriye boşluğu tablosu bir Pareto eğrisi gibi okunur |

Logaritma kullanılmasının nedeni, Wh ile saniyenin farklı birimler olmasıdır. Logaritmada yüzde değişimler karşılaştırılır, birim sorun olmaz.

### 3.9 Sezgisel (heuristic) yöntemler

- **Açgözlü (greedy):** Her adımda o an en iyi görüneni seç. Hızlıdır, en iyiyi garanti etmez.
- **Takas iyileştirmesi (Teitz-Bart):** Seçili bir tesisi seçilmemiş biriyle değiştir; iyileşiyorsa kabul et.
- **Alt modülerlik:** "Azalan getiri" özelliği. İkinci radar, birincinin kapsadığı yönleri tekrar kapsadığı için daha az katkı verir. Bu özellik varsa açgözlü seçim en iyinin en az yaklaşık %63'ünü garanti eder.

### 3.10 Mühendislik ön bilgileri (endüstri mühendisliği dışı ama gerekli)

| Kavram | Neden gerekli | Uygulamada |
|---|---|---|
| Hava yoğunluğu (ISA) | Güç ihtiyacı yoğunluğa bağlı | Sıcaklık ve rakımdan hesaplanır |
| Hız-güç eğrisi | Çok rotorlu dronda çok yavaş ve çok hızlı uçmak pahalıdır | **En uzun menzil hızı** ve **en uzun havada kalma hızı** bu eğriden bulunur |
| Rüzgâr ve yer hızı | Karşı rüzgâr yer hızını düşürür, enerjiyi artırır | Her yön için yer hızı hesaplanır; rüzgâr irtifayla artar (kesme üssü) |
| GSD (yer örnekleme aralığı) | Görüntüde 1 pikselin yerdeki karşılığı | İstenen GSD'den uçuş irtifası bulunur |
| Kamera izi | Kameranın yerde gördüğü genişlik | Şerit aralığı ve devriye halkaları buna göre |
| Sensör menzili | Radar alçak irtifada kör noktalara düşer; RF dedektör otonom dronu duymaz | Etkin menzil irtifaya ve otonomluğa göre küçülür |
| Öncül takip (lead pursuit) | Hedefin olacağı yere yönelmek | Takibe ayrılan devriye dronu, tehdide yetişeceği kesişme noktasını ikinci derece denklemle bulur |

---

## 4. Simülasyon adım adım nasıl işliyor?

### 4.1 7/24 devriye: bir dronun yaşam döngüsü

```mermaid
stateDiagram-v2
  [*] --> Hazir: istasyonda, şarjlı
  Hazir --> Yolda: kalkış (boş yuva veya sıcak devir)
  Yolda --> Gorevde: yuvaya vardı
  Gorevde --> Donus: batarya rezerve yaklaştı / devredildi
  Donus --> Sarj: istasyona indi, batarya değişti
  Sarj --> Hazir: şarjlı batarya hazır
```

Her 10 saniyelik adımda sırasıyla şunlar olur:

1. **Hareket ve enerji:** Her drone durumuna göre ilerler, bataryası düşer.
2. **Dağıtım:** Her devriye yuvası kontrol edilir. Yuva boşsa en hızlı yetişecek hazır drone hemen kalkar. Yuva doluysa ve görevdeki dronun kalan süresi azaldıysa yedek, devri tam zamanında yapacak şekilde kalkar.
3. **Ölçüm:** Dolu yuva sayısı, hazır yedek sayısı ve boşluk süreleri kaydedilir.

Bu 24 saatlik koşu her istasyon düzeni için bir kez yapılır (rastgelelik olmadığı için tekrar gerekmez). Sonra en güvenli düzen seçilir.

### 4.2 Çevre devriyesi

Dronelar halka üzerinde aynı yönde ve ortak sabit hızla (filonun en yavaşının seyir hızı) döner; hız kontrolü yapılmaz. Batarya değişiminden dönen drone, o anda halkadaki en büyük boşluğun ortasına katılır. Aralık düzgünlüğü, anlık görüş ve en uzun bekleme, dağıtmadan uçan filoyla karşılaştırmalı raporlanır.

### 4.3 Dış saldırı: bir tehdidin zaman çizgisi

```mermaid
flowchart LR
  A[Doğma<br/>alandan ~2,5 km uzakta] --> B[İlk tespit<br/>herhangi bir sensör]
  B --> C[Doğrulama<br/>2 sensör, 3 radar izi<br/>veya RF/EO/devriye]
  C --> D[Sınıflandırma<br/>görsel/RF imza<br/>veya sınır ihlali]
  D --> E[Karar süresi<br/>varsayılan 15 sn]
  B --> T[En yakın devriye dronu ayrılır<br/>yetişir, 30 m arkadan izler;<br/>yerine stok drone geçer]
  E --> F[Önleme<br/>RF karıştırıcı]
  F --> G{Sonuç}
  G -->|karıştırıldı| H[Etkisiz]
  G -->|hedefe ulaştı| I[Sızma]
```

- **Erken uyarı süresi:** İlk tespit anında tehdidin hedefe kalan süresi. Bu süre, doğrulama + sınıflandırma + karar süresinden kısaysa tehdit karıştırılamadan sızar. Takip eden devriye dronu tehdidi durdurmaz; sızan tehdidin de konumunu sonuna kadar bildirir.
- **Doygunluk:** Sürü saldırısında devriyedeki drone sayısı ve radar iz kapasitesi yetmeyebilir; her devriye dronu yalnız bir tehdidi izler.
- **Yem taktiği:** Devriye dronları yem dronlara bağlanınca asıl tehdit takipsiz kalabilir.
- **Ortak kaynak:** Siz birden çok saldırı gönderdiğinizde hepsi aynı sensörleri, devriye dronlarını ve emniyet stoğunu paylaşır. Dönüp hazırlanan stok drone (120 s) sonraki saldırıya hazır değildir.

---

## 5. Sonuçları okuma: ölçütler sözlüğü

### 7/24 devriye

| Ölçüt | Anlamı | İyi değer |
|---|---|---|
| **Kapsama** | Devriye yuvalarının ortalama doluluk oranı | %99 ve üstü |
| Tam kapsama | Tüm yuvaların aynı anda dolu olduğu zaman payı | Yüksek |
| En uzun boşluk | Bir yuvanın kesintisiz boş kaldığı en uzun süre | Kısa |
| **Hazır yedek bulunurluğu** | İstenen sayıda yedeğin hazır olduğu zaman payı | Yüksek |
| Boşluk sayısı | Bir yuvanın boş kaldığı olay sayısı | 0 |
| Ortalama müdahale süresi | Yuvanın zorunlu boş kalmasından yeniden dolmasına kadar geçen süre | Kısa |
| Görev devri sayısı | Sıcak devirlerin sayısı | Bilgi amaçlı |
| Tekrar ziyaret süresi | Rotadaki bir noktanın iki görülmesi arası | Kısa |
| Günlük maliyet | Elektrik veya yakıt + batarya aşınması | Düşük |

### Dış saldırı

| Ölçüt | Anlamı | İyi değer |
|---|---|---|
| **Tespit oranı** | Tespit edilen tehditlerin payı | %100'e yakın |
| Tespit mesafesi | İlk tespitte tehdidin hedefe uzaklığı | Uzun |
| **Erken uyarı** | İlk tespitte hedefe kalan uçuş süresi | Uzun |
| **Takip oranı** | Devriye dronunun yetişip izlediği tehdit payı | %95 ve üstü |
| **Yerine geçme oranı** | Takibe ayrılan dronların yerine stok drone geçen payı | %95 ve üstü |
| Temas payı | İzleme süresinin takip mesafesinde (60 m içinde) geçen kısmı | Yüksek |
| Etkisizleştirme oranı | RF karıştırmayla durdurulan tehdit payı | Yüksek |
| **Sızma oranı** | Korunan noktaya ulaşan tehdit payı | %5'in altı |
| Asıl tehdit sızması (yem) | Yem senaryosunda asıl dronun sızma payı | Düşük |
| Devriye boşluğu | Takibe ayrılan dronun yeri boş kaldığı süre (stok drone gelene kadar) | Kısa |
| Kör sektörler (kutup grafiği) | İçe çöken yönler geç fark edilir | Dairesel, dolgun şekil |
| Stok duyarlılığı | Emniyet stoğu sayısına göre yerine geçme oranı; yeşil çubuk %95 ve üstü | Önerilen sayı |

---

## 6. Parametreler ve beklenen etkileri

| Parametre | Artırınca beklenen etki |
|---|---|
| Aynı anda devriyedeki drone | Kapsama sıklığı artar; gereken filo ve maliyet büyür |
| Her an hazır yedek | Geç devirlere karşı dayanıklılık artar; daha çok drone gerekir |
| İstasyon başına şarj yuvası | Şarj kuyruğu kısalır; istasyon sayısı azalabilir |
| Azami istasyon sayısı | Rotaya erişim kısalır; yatırım artar |
| Görev devri payı | Devirde boşluk riski azalır; dronlar daha erken döner, enerji artar |
| Benzetim süresi | Daha uzun dönem gözlenir; sonuç belirlenimci olduğu için değişkenlik yoktur |
| Sensör sayısı | Tespit mesafesi ve erken uyarı artar; kör sektör daralır |
| Emniyet stoğu drone | Yerine geçme oranı artar, devriye boşluğu azalır; takip oranını ve sızmayı değiştirmez |
| Takip ve geçiş hızı | Hızlı tehditlerde temas payı artar; stok dron boşalan yere daha çabuk varır |
| Karar süresi | Uzadıkça sızma artar |
| Otonom tehdit payı | RF dedektör ve karıştırıcı işe yaramaz; sızma artar |
| Radar iz kapasitesi | Sürü saldırısında tespit iyileşir |

---

## 7. Kendiniz deneyerek öğrenin: 8 deney

Her deneyde tek bir parametreyi değiştirin, diğerlerini varsayılanda bırakın. Sonuçları bir tabloya yazın. Bu, endüstri mühendisliğindeki **deney tasarımının** en basit biçimidir.

| # | Deney | Ne gözleyeceksiniz |
|---|---|---|
| 1 | **Yedeği 1'den 0'a indirin** | Hazır yedek bulunurluğu ve gereken drone sayısı değişir: yedek, emniyet stoğudur |
| 2 | **Aynı anda devriyedeki drone sayısını 2'den 3'e çıkarın** | Tekrar ziyaret süresi kısalır; filo yetmezse kapsama düşer, en uzun boşluk uzar |
| 3 | **Şarj yuvasını 3'ten 1'e indirin** | Şarj kuyruğu darboğaz olur; istasyon sayısı artar |
| 4 | **Saldırı tohumunu değiştirin** | Aynı savunma farklı saldırı senaryolarında farklı sonuç verir; neden çok deneme gerektiğini görürsünüz |
| 5 | **Emniyet stoğunu 0, 1, 3 yapın** | 0'da her takipte devriye boşluğu oluşur; stok arttıkça boşluk azalır, takip oranı ve sızma değişmez |
| 6 | **Karar süresini 15'ten 60 saniyeye çıkarın** | Erken uyarı yetmez, sızma artar; insan karar süresinin etkisi |
| 7 | **Otonom tehdit payını %100 yapın** | RF dedektör ve karıştırıcı etkisizleşir; kutup grafiğindeki kırmızı çizgi |
| 8 | **Saldırı planlayıcıyla aynı anda 3 yönden sürü gönderin** | Devriye dronları ve stok paylaşıldığı için bazı tehditler takipsiz, bazı devriye yerleri boş kalır; tek saldırıyla karşılaştırın |
| 9 | **Karma saldırıyı (drone, tekne, insan) çevre devriyesinde oynatın** | Her devriye dronu yalnız bir tehdide bağlanır, yerine stok drone geçer; tekne ve insan izlenir ama karıştırıcı onları durduramaz, sızma oranı yüksek kalır |

---

## 8. Varsayımlar ve sınırlar

Simülasyonu yorumlarken şu basitleştirmeleri bilmek gerekir:

- **Düzlem dünya:** Alan küçük olduğu için yeryüzü düz kabul edilir; arazi engebesi tek bir pay ile temsil edilir.
- **Sabit rüzgâr:** Benzetim boyunca rüzgâr hızı ve yönü değişmez; hamle (gust) yoktur.
- **Batarya modeli:** Kullanılabilir enerji sabit kabul edilir; sıcaklık ve yaşlanma etkisi yoktur.
- **Arıza ve bakım yok:** Dronlar arızalanmaz, tamir ve kurtarma süreci modellenmez; filo kapasitesi yalnız batarya, şarj ve görev oranıyla belirlenir. Gerçek işletmede arızalar kapsamayı düşürebilir.
- **Sabit devriye hızı:** Çevre devriyesinde hız kontrolü yoktur; aralıklar yalnız en büyük boşluğa katılma kuralıyla düzenlenir.
- **Sensör modeli kabadır:** Menziller ve olasılıklar yaklaşık varsayılan değerlerdir; gerçek ürün verisiyle değiştirilmelidir.
- **Tehdit davranışı basittir:** Saldırgan dronlar düz uçar, kendisini takip eden dronundan kaçış manevrası yapmaz.
- **Sezgisel çözüm:** Yerleşim ve atama sezgisel yöntemlerle bulunur; en iyi çözüm garanti edilmez.
- **Deneme sayısı sınırlıdır:** Saldırı benzetiminde 20 deneme hızlı sonuç verir ama güven aralığı geniştir. Tez için deneme sayısını artırmak önerilir.
- **Hukuki not:** RF karıştırma ve fiziksel önleme yalnız yetkili birimlerce kullanılabilir; benzetim planlama ve eğitim amaçlıdır.

---

## 9. Kod haritası

Tüm hesap `uygulama/index.html` içindeki `<script id="motor">` bölümündedir.

| İşlev | Ne yapar | Yöntem |
|---|---|---|
| `airDensity`, `power`, `characteristicSpeeds` | Hava yoğunluğu, güç, en uygun hızlar | Uçuş fiziği |
| `groundSpeed` | Rüzgâr altında yer hızı | Vektör geometrisi |
| `lanesInBand`, `splitBands` | Biçerdöver şeritleri, alanı dronlar arasında bölme | Kapsama yol planlaması |
| `tour` | En yakın komşu + 2-opt | GSP sezgiseli |
| `flyPath` | Uçuş zaman çizelgesi, sorti bölme, batarya değişimi, şarj sırası | Benzetim, kuyruk |
| `selectFleet`, `evalPair` | Drone, arsa ve kalkış noktası seçimi | Atama, çok amaçlı karar |
| `perimeterPatrol` | Çevre devriyesi, ortak sabit hız, en büyük boşluğa katılma | Benzetim, dağıtım kuralı |
| `patrolRoute` | İç içe halka devriye rotası | Kapsama yol planlaması |
| `pMedian` | Şarj istasyonu yerleşimi | p-medyan, açgözlü + takas |
| `runSecurity` | 24 saatlik devriye benzetimi | Benzetim, kuyruk, dağıtım kuralı |
| `planSecurity` | Düzenleri üretir, her birini benzetir, en güvenliyi seçer | Sözlükbilimsel seçim, kapasite planlama |
| `planDefense`, `placeGreedy` | Sensör yerleşimi, kör sektör, duyarlılık | En büyük kapsama, şans kısıtı |
| `runSim`, `aimAt` | Saldırı benzetimi, devriye dronunun takibe ayrılması, stok dronun yerine geçmesi | Benzetim, EDD ataması |
| `simulateAttacks`, `randomAttack` | İsteğe bağlı ve rastgele saldırılar | Senaryo üretimi |

Testler: `testler/motor.test.js` (`npm test` ile çalışır).

---

## 10. Okuma listesi

**Benzetim**
- Law, A. M. *Simulation Modeling and Analysis.* McGraw-Hill. (deneme sayısı, ısınma süresi, ortak rastgele sayılar)
- Banks, J., Carson, J. S., Nelson, B. L., Nicol, D. M. *Discrete-Event System Simulation.* Pearson.

**Yöneylem araştırması ve optimizasyon**
- Taha, H. A. *Operations Research: An Introduction.* Pearson.
- Hillier, F. S., Lieberman, G. J. *Introduction to Operations Research.* McGraw-Hill.
- Winston, W. L. *Operations Research: Applications and Algorithms.* Cengage.

**Tesis yerleşimi ve rotalama**
- Daskin, M. S. *Network and Discrete Location: Models, Algorithms, and Applications.* Wiley. (p-medyan, kapsama modelleri)
- Toth, P., Vigo, D. (ed.) *Vehicle Routing: Problems, Methods, and Applications.* SIAM.
- Galceran, E., Carreras, M. (2013). A survey on coverage path planning for robotics. *Robotics and Autonomous Systems* 61(12), 1258-1276.

**Çok amaçlı karar**
- Ehrgott, M. *Multicriteria Optimization.* Springer. (sözlükbilimsel ve Pareto yaklaşımları)

**Uygulamaya özgü makaleler**
- Zeng, Y., Xu, J., Zhang, R. (2019). Energy minimization for wireless communication with rotary-wing UAV. *IEEE Transactions on Wireless Communications* 18(4), 2329-2345. (döner kanat güç modeli)
- Park, S. ve ark. (2021). Survey on Anti-Drone Systems: Components, Designs, and Challenges. *IEEE Access* 9, 42635-42659.

**Benzer Türk çalışmaları** (DergiPark)
- Bişkin, Tezcaner Öztürk, Tuncer Şakar (2023). İHA filosu için iki amaçlı rota planlama. *Gazi Üniv. Müh. Mim. Fak. Derg.* 38(4), doi:10.17341/gazimmfd.990791
- Ekiz Bozdemir, Fığlalı (2025). Ayrık alanlar için İHA kapsama yol planlaması. *Gazi Üniv. Müh. Mim. Fak. Derg.* 40(3), doi:10.17341/gazimmfd.1456025
- Ayvaz, Atay, Babaoğlu (2025). Çoklu İHA'larla kısıt tatmin problemi temelli çok amaçlı görev planlaması. *Gazi Üniv. Müh. Mim. Fak. Derg.* 40(3), doi:10.17341/gazimmfd.1517020
- Genç, Erciyes (2020). İHA tehditleri ve güvenlik yönetimi. *Türkiye İHA Dergisi* 2(2).
