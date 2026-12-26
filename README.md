# Nefesini Tut

Tarayıcıda oynanan dinozor oyunu. **[Oyna](https://ataberkuygur.github.io/nefesini-tut/)**

![Nefesini Tut](kapak.jpg)

Beş işaret fişeğini topla, ışığa ulaş. O seni görür ve duyar. Seni koklarken nefesini tut.

- Bilgisayarda, klavye ve fareyle oynanır. Telefonda video açılır.
- Güçlü bir ekran kartıyla en iyi görünür. Yetişemezse çözünürlük düşer, orman hafifler.
- Yaklaşık 18 MB iner. İlk açılışta ekran kartı için hazırlık yapar, yarım dakika kadar sürebilir; sonrakiler hızlıdır.

| Tuş | İş |
|---|---|
| WASD, fare | yürü, bak |
| Shift | koş |
| C | çömel |
| Boşluk | zıpla; çömelince nefesini tut |
| E | fişeği al |
| Sol tık, G | taş at, dikkatini dağıt |
| Esc, P / M | duraklat / sesi kapat |

Oyunu Claude Opus 5.6 yazdı, modelleri ve görüntüyü GPT-6.3 Astra geliştirdi. [three.js](https://threejs.org) (MIT) kullanır. Hazır model yok: dinozor, orman ve oyundaki sesler kodla üretildi.

## Kendi bilgisayarında aç

```
python -m http.server 8000
```

Sonra `http://localhost:8000` adresini aç.
