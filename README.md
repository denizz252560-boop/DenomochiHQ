# DenoMochi Stats

Brawl Stars oyuncu profili ve son savaş verilerini gösteren başlangıç projesi.

## Gerekenler
- Node.js 18 veya üzeri
- Supercell'in resmi Brawl Stars API anahtarı

## Kurulum
1. Bu klasörde terminal aç.
2. `npm install` çalıştır.
3. `.env.example` dosyasını `.env` olarak kopyala.
4. `.env` içindeki `BRAWL_STARS_API_TOKEN` satırına API anahtarını ekle.
5. `npm start` çalıştır.
6. Tarayıcıda `http://localhost:3000` adresini aç.

## API anahtarı
Resmi portal: https://developer.brawlstars.com/
API anahtarları IP adresine bağlanabilir. Portalda sunucunun IP adresi için izin tanımlanması gerekebilir. API anahtarını asla `public` klasörüne, HTML/JS dosyalarına veya herkese açık depoya koyma. Anahtarını kimseyle paylaşma.

## Neler çalışıyor?
- Oyuncu etiketiyle profil sorgulama
- Toplam kupa ve en yüksek kupa
- 3v3 ve solo galibiyet sayıları
- Savaşçıların kupa/güç listesi, arama ve sıralama
- Hesap deneyim seviyesi
- API'nin sunduğu son savaş kayıtları
- Hesap açılış tarihi ve mücevher değeri için şeffaf veri notları

## Sınırlar
Supercell API, gerçek hesap açılış tarihini, hesapta bulunan mücevher miktarını, geçmişte harcanan mücevheri veya resmî hesap değerini sunmaz. İlk görülme tarihi ancak ayrı bir takip sistemi hesabı daha önce kaydetmişse gösterilebilir; bu hesap açılış tarihi değildir. Mücevher karşılığı ancak varsayımları açıkça belirtilen yaklaşık koleksiyon maliyeti olarak sunulabilir. API ayrıca geçmişteki tüm maçları ve oyuncunun her zaman dilimindeki kupa grafiğini sunmaz. Bu tür geçmiş grafikler için ileride kendi veritabanımızda düzenli snapshot/battle log kaydı tutmamız gerekir.

Bu proje bağımsız bir hayran projesidir; Supercell tarafından desteklenmez veya onaylanmaz.
