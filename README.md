# RIFT//PACT

Kosmik arenada sağqalma oyunu. Oyun faylları brauzerdə işləyir.

## Açılış

ZIP arxivini tam çıxar və `start-game.bat` faylını aç. Alternativ olaraq `index.html` faylını brauzerdə aç.

Əsas ekranda çətinliyi seç və **OYNA** düyməsini bas.

## Çətinlik və hədiyyələr

Asan ×0.8, Orta ×1, Çətin ×1.6, Ekstrem ×2.5 kristal mükafatı verir. Düşmənlərin canı, sürəti və zərəri də seçilən çətinliyə görə dəyişir. Günlük hədiyyənin miqdarı alarkən seçilmiş çətinliyə əsaslanır. Hər gün bir dəfə alınır.

## İdarəetmə

- Kompüterdə WASD və ya oxlarla hərəkət et. Space ilə DASH, Q ilə RİFT, P və ya Esc ilə fasilə.
- Telefonda ekranda basıb sürüşdür. DASH və RİFT düymələri sağ altdadır.
- Atəş avtomatikdir. RİFT aktivləşdiyi yerdə gecikmiş partlayış yaradır.

⚙ düyməsində idarəetmə izahı, dil, səs və oyun rejimi var. Ekspedisiya 9 mərhələdən ibarətdir. Sonsuz rejimdə mümkün qədər uzun müddət sağ qal.

## Mağaza

Oyun zamanı kristal qazan. Mağazada gəmi, silah və daimi gücləndirmə al. Aldığın gəmi və silah avtomatik seçilir. Sahib olduğun gəmi və silahı yenidən seçə bilərsən.

Nəticələr brauzerin yerli yaddaşında saxlanılır. Brauzer məlumatlarını təmizləmək nəticələri silə bilər.

## GitHub Pages

GitHub Pages üçün `index.html`, `css`, `js`, `icons`, `manifest.webmanifest` və `service-worker.js` fayllarını qovluq quruluşunu saxlayaraq repozitoriyanın əsas qovluğuna yüklə. Settings → Pages → Deploy from a branch → main → /(root) → Save seç. Yayım bitəndən sonra Pages bölməsindəki ünvanı paylaş.

## Android və iPhone

HTTPS ünvanını telefonda aç. Android-də Chrome menyusundan tətbiqi quraşdır və ya ana ekrana əlavə et. iPhone-da Safari-də Paylaş → Ana ekrana əlavə et seç. İlk açılışda internet lazımdır. Fayllar yadda saxlandıqdan sonra oflayn açılış mümkündür. Brauzer yaddaşı təmizlənərsə yenidən internetlə açmaq lazımdır.

## Android

`mobile` qovluğunda .NET MAUI layihəsi var. Hazır APK daxil deyil. Veb fayllarını dəyişəndən sonra `mobile/sync-assets.ps1` ilə resursları yenilə və layihəni yenidən yığ.
