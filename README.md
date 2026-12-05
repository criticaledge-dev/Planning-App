# PlanZen

PlanZen, ödevlerini, sınavlarını, quizlerini ve kısa yapılacaklar listeni tek yerde tutan Türkçe bir okul ajandasıdır. Expo ile iOS, Android ve web için hazırlanmıştır.

- **Ajanda** tüm tarihli kayıtları sıralar ve geçmiş açık kayıtları işaretler.
- **Takvim** hafta ve ay görünümlerinde günlere göre kayıtları gösterir. İstediğin günü seçip doğrudan kayıt ekleyebilirsin.
- **Listem** tarihsiz hızlı görev eklemeyi ve açık ya da tamamlanan görevleri filtrelemeyi sağlar. İstersen bir göreve sonradan tarih ve ders etiketi ekleyebilirsin.
- **Dersler** renkli etiketleri ve ders açıklamalarını saklar. Ajandayı derse göre filtreleyebilirsin.

İlk açılışta örnek kayıtlar gösterilir. **Örnek verileri kaldır** seçeneğiyle kendi kayıtlarını saklayarak örnekleri temizleyebilirsin. Veriler cihazda veya tarayıcıda yerel olarak tutulur. Mobil uygulama internet bağlantısı olmadan kullanılabilir. Cihazlar arası eşitleme yoktur.

## Çalıştırma

Node.js 22.13 veya üzerini kullan.

```sh
npm ci
npm start
```

Expo geliştirme ekranındaki QR kodu, SDK 56'yı destekleyen Expo Go ile açabilirsin. Yerel mobil derleme için Android Studio veya macOS üzerinde Xcode kurulu bir makinede aşağıdaki komutlardan birini çalıştır.

```sh
npm run android
npm run ios
```

## Web ve doğrulama

```sh
npm run web
npm run typecheck
npm run build:web
```

Web derlemesi `dist/` klasörüne yazılır.
