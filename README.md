# Worklane

Worklane, ekip içi işbirliğini ve üretkenliği artırmak için tasarlanmış kapsamlı bir proje ve görev yönetim uygulamasıdır. Projelerin yönetimi, görev takibi ve ilerleme durumunun izlenmesi için güvenli ve sezgisel bir arayüz sunar.

## Özellikler

- **Proje Yönetimi**: Projeleri kolayca oluşturun, güncelleyin ve kaldırın.
- **Görev Takibi**: Görev atamaları yapın, son teslim tarihlerini belirleyin ve durum güncellemelerini yönetin (Yapılacak, Devam Ediyor, Tamamlandı).
- **Güvenli Kimlik Doğrulama**: JSON Web Token (JWT) kullanan sağlam kullanıcı doğrulama sistemi.
- **Yetkilendirme Kontrolü**: Kullanıcıların yalnızca yetkili oldukları verilere erişmesini sağlayan rol tabanlı erişim kontrolü.
- **Güvenlik Protokolleri**: Şifre hashleme (bcrypt), hız sınırlaması (rate limiting) ve IDOR zafiyetlerine karşı koruma.
- **Duyarlı Tasarım**: Çeşitli ekran boyutları için optimize edilmiş modern kullanıcı arayüzü.

## Ekran Görüntüsü

![](/client/assets/Ekran%20Resmi%202026-02-09%2016.44.14.png)
![](/client/assets/Ekran%20Resmi%202026-02-09%2016.44.25.png)
![](/client/assets/Ekran%20Resmi%202026-02-09%2016.44.53.png)
![](/client/assets/Ekran%20Resmi%202026-02-09%2016.45.04.png)
![](/client/assets/Ekran%20Resmi%202026-02-09%2016.47.10.png)

## Teknoloji Yığını

### Backend (Sunucu Tarafı)

- **Çalışma Ortamı**: Node.js
- **Çatı (Framework)**: Express.js
- **Veri Depolama**: Yerel JSON tabanlı depolama servisi
- **Güvenlik**: Helmet, Rate Limit, Bcryptjs, JsonWebToken

### Frontend (İstemci Tarafı)

- **Çatı (Framework)**: React.js
- **Derleme Aracı**: Vite
- **Stil**: Tailwind CSS
- **Durum Yönetimi**: React Context API

## Kurulum Rehberi

Projeyi yerel ortamınızda çalıştırmak için aşağıdaki adımları izleyin.

### Gereksinimler

Aşağıdaki yazılımların kurulu olduğundan emin olun:

- Node.js (Sürüm 14 veya üzeri)
- npm (Node Paket Yöneticisi)

### Backend Kurulumu

1. Sunucu dizinine gidin:

   ```bash
   cd server
   ```

2. Bağımlılıkları yükleyin:

   ```bash
   npm install
   ```

3. Ortam yapılandırmasını oluşturun:
   `server` dizini içinde `.env` adında bir dosya oluşturun ve aşağıdakileri ekleyin:

   ```env
   PORT=4000
   JWT_SECRET=guvenli_gizli_anahtariniz_buraya
   ```

4. Sunucuyu başlatın:
   ```bash
   npm run dev
   ```

### Frontend Kurulumu

1. Yeni bir terminal açın ve istemci dizinine gidin:

   ```bash
   cd client
   ```

2. Bağımlılıkları yükleyin:

   ```bash
   npm install
   ```

3. Uygulamayı başlatın:

   ```bash
   npm run dev
   ```

4. Uygulamaya `http://localhost:5173` adresinden erişebilirsiniz.

## Kullanım ve Giriş Bilgileri

Sistem, ilk erişim için varsayılan bir yönetici hesabı içerir.

**Varsayılan Yönetici Bilgileri:**

- **E-posta**: `admin@test.com`
- **Şifre**: `admin123`

_Not: Dağıtımdan hemen sonra bu bilgilerin değiştirilmesi önerilir._

## API Erişimi

Backend API `http://localhost:4000/api` adresinde çalışmaktadır.

### Önemli Uç Noktalar (Endpoints)

- `POST /auth/login`: Kullanıcı girişi.
- `GET /projects`: Proje listesini getirir.
- `POST /projects`: Yeni proje oluşturur.
- `GET /projects/:id/tasks`: Belirli bir projenin görevlerini getirir.

## Güvenlik Önlemleri

Bu uygulama katı güvenlik standartlarına uyar:

- **Şifre Şifreleme**: Tüm şifreler saklanmadan önce bcrypt ile hashlenir.
- **Durumsuz Kimlik Doğrulama**: Güvenli ve durumsuz oturum yönetimi için JWT kullanılır.
- **Hız Sınırlaması (Rate Limiting)**: API'leri kaba kuvvet saldırılarına ve kötüye kullanıma karşı korur.
- **Girdi Doğrulama**: Veri bütünlüğünü sağlamak için girdiler doğrulanır.

## Lisans

Bu proje tescilli bir yazılımdır. İzinsiz kopyalanması veya dağıtılması yasaktır.
