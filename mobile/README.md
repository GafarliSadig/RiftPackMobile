# RIFT//PACT Android app

Bu C#/.NET MAUI layihəsi oyunu Android tətbiqinin içində açır. HTML, CSS, JavaScript və SVG faylları APK-nın içinə yığılır; tətbiq işləyərkən web-sayta və ya oyun serverinə qoşulmur. Oyun yaddaşı Android cihazında qalır.

## APK yaratmaq

1. Visual Studio Installer-da **.NET MAUI** və **Android SDK setup** komponentlərini quraşdır.
2. Visual Studio-da `RiftPact.Mobile/RiftPact.Mobile.csproj` faylını aç.
3. Android emulator və ya USB ilə qoşulmuş telefon seç, sonra **Run** düyməsinə bas.
4. Quraşdırma faylı yaratmaq üçün `mobile` qovluğunda bu əmri işlət: `dotnet publish .\RiftPact.Mobile\RiftPact.Mobile.csproj -f net10.0-android -c Release -p:AndroidPackageFormat=apk`. Çıxan APK-nı telefona köçürüb quraşdır.

Bu qovluqda hazır imzalanmış APK yoxdur; APK Visual Studio-da bir dəfə yaradılır. Visual Studio-nun MAUI/Android komponentlərini quraşdırması üçün ilk quruluş zamanı SDK və build alətləri yüklənə bilər. APK yaradılıb telefona quraşdırıldıqdan sonra oyunun özü internetsiz işləyir.

## Oyun kodları

Android tətbiqinin native hissəsi C#-dır. Oyun mexanikası `../js/game.js`-də, dillər `../js/i18n.js`-də, gəmilər və silahlar `../js/ships.js`-də qalır. Android üçün işləyən kopyalar `RiftPact.Mobile/Resources/Raw/www` qovluğundadır. Web oyunun kodunu dəyişəndə həmin faylları da kopyalayıb MAUI layihəsini yenidən publish et.
