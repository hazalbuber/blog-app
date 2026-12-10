# Blog App

Kullanıcıların blog yazısı paylaşabildiği, yazılara yorum yapıp beğeni bırakabildiği full-stack bir blog uygulaması.
Backend,**Nucleus Platformu** (`nucleus-core-ts`) üzerinde sıfırdan geliştirilmiştir.

## Teknoloji Yığını

| Katman         | Teknoloji                                      |
| -------------- | ---------------------------------------------- |
| Backend        | Bun, Nucleus (`nucleus-core-ts`), Drizzle ORM  |
| Frontend       | Next.js 16, React 19, Tailwind CSS 4, Recharts |
| Veri tabanı    | PostgreSQL 17                                  |
| Cache / oturum | Redis 7 (session, refresh token, rate limit)   |
| Altyapı        | Docker, Docker Compose, Makefile               |
| Kod kalitesi   | Biome (lint + format), TypeScript              |

## Gereksinimler

- [Docker](https://www.docker.com/) ve Docker Compose
- `make`



`backend/.env` dosyasındaki `JWT_*` ve `GODMIN_*` değerlerini kendi değerlerinizle değiştirin
(her secret için örnek: `openssl rand -base64 48`).

Servisler ayağa kalktıktan sonra:

| Servis                       | Adres                      |
| ---------------------------- | -------------------------- |
| Frontend                     | http://localhost:3000      |
| Backend API                  | http://localhost:4000      |
| API dokümantasyonu (Swagger) | http://localhost:4000/docs |

> Uygulamayı denemek için önce `/register` sayfasından bir hesap oluşturun.



## Ortam Değişkenleri

`backend/.env` (şablon: `backend/.env.example`):

| Değişken                          | Açıklama                                                                                                        |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                    | PostgreSQL bağlantı adresi                                                                                      |
| `REDIS_HOST`, `REDIS_PORT`        | Redis bağlantısı                                                                                                |
| `JWT_ACCESS_SECRET`               | Access token imzalama anahtarı                                                                                  |
| `JWT_REFRESH_SECRET`              | Refresh token imzalama anahtarı                                                                                 |
| `JWT_SESSION_SECRET`              | Nucleus açılışta zorunlu tutuyor; session token Redis'te tutulan opak bir id olduğu için pratikte kullanılmıyor |
| `GODMIN_EMAIL`, `GODMIN_PASSWORD` | İlk açılışta oluşturulan süper admin hesabı (sadece yönetim amaçlı)                                             |
| `PORT`                            | API portu (varsayılan `4000`)                                                                                   |

`frontend/.env` (şablon: `frontend/.env.example`):

| Değişken       | Açıklama       |
| -------------- | -------------- |
| `API_BASE_URL` | Backend adresi |

Docker ile çalışırken veri tabanı, Redis ve API adresleri `docker-compose.yml` içinde servis adlarına göre ayarlanır.
`.env` dosyaları git'e eklenmez, repoda yalnızca `.env.example` şablonları bulunur.

## Make Komutları

| Komut                | Açıklama                                                                            |
| -------------------- | ----------------------------------------------------------------------------------- |
| `make` / `make help` | Tüm komutları listeler                                                              |
| `make dev`           | Geliştirme ortamını hot reload ile başlatır                                         |
| `make prod`          | Production imajlarını build edip arka planda başlatır                               |
| `make build`         | Sadece production imajlarını build eder                                             |
| `make down`          | Container'ları durdurur (veriler korunur)                                           |
| `make logs`          | Tüm servislerin loglarını takip eder                                                |
| `make ps`            | Çalışan servisleri gösterir                                                         |
| `make clean`         | Container'ları **ve volume'ları** siler (veri tabanı ve yüklenen dosyalar kaybolur) |
| `make test`          | Backend ve frontend için lint + typecheck çalıştırır                                |

## Özellikler

- **Kimlik doğrulama:** Kayıt, giriş, çıkış; access + refresh token, Redis'te tutulan oturumlar, "beni hatırla"
- **Yetkilendirme:** Rol ve claim tabanlı. Kullanıcı yalnızca kendi yazısını, yorumunu ve beğenisini düzenleyip silebilir
- **Blog yazıları:** Oluşturma, düzenleme, silme, listeleme; slug ile detay sayfası; kapak görseli yükleme
- **Yorumlar:** Yazı detay sayfasında yorum ekleme ve kendi yorumunu silme
- **Beğeniler:** Like / unlike (aynı kullanıcı bir yazıyı yalnızca bir kez beğenebilir)
- **Profil:** Profil bilgilerini düzenleme, şifre değiştirme, kullanıcının yazıları
- **Ek sayfalar:** En çok beğenilenler, önerilen yazılar, kendi yazılarını yönetme (Stories), son günlerdeki beğeni istatistikleri (Stats)
- **Güvenlik ve doğrulama:** Alan bazlı validation ve sanitize (trim, slugify), şifre politikası, rate limit, dosya tipi ve boyut kısıtı (JPEG/PNG/WebP, en fazla 5 MB)

## Proje Yapısı

```
blog-app/
├── backend/
│   ├── src/
│   │   ├── config.json        # Nucleus yapılandırması: entity'ler, auth, yetkiler, storage
│   │   ├── index.ts           # Sunucu giriş noktası
│   │   └── drizzle/           # config.json'dan üretilir (git'e eklenmez)
│   ├── uploads/               # Yüklenen dosyalar (lokal storage)
│   └── Dockerfile
├── frontend/
│   ├── app/
│   │   ├── _components/       # Ortak bileşenler (Header, PostForm, SideBar...)
│   │   ├── posts/[slug]/      # Yazı detayı, yorumlar, beğeni butonu
│   │   ├── new-post/          # Yeni yazı
│   │   ├── edit-post/[id]/    # Yazı düzenleme
│   │   ├── login/, register/  # Kimlik doğrulama sayfaları
│   │   ├── profile/           # Profil
│   │   ├── stories/           # Kullanıcının kendi yazıları
│   │   └── stats/             # Beğeni istatistikleri
│   ├── lib/api/               # Nucleus client: config'den üretilen tipli endpoint'ler
│   ├── scripts/sync-config.ts # Backend config'ini frontend'e kopyalar
│   └── Dockerfile
├── docker-compose.yml         # Production benzeri ortam
├── docker-compose.dev.yml     # Geliştirme (hot reload) eklemeleri
└── Makefile
```

Backend `config.json` değiştiğinde frontend tiplerini güncellemek için:

```bash
cd frontend && bun run sync-config
```

## Veri Tabanı Modeli

`users`, `profiles`, `files` ve rol/claim tabloları Nucleus tarafından sağlanır.
`posts`, `comments` ve `likes` tabloları `backend/src/config.json` içinde tanımlanmıştır.
Tüm tablolarda Nucleus'un temel kolonları (`id`, oluşturma ve güncelleme zamanları vb.) bulunur.

```mermaid
erDiagram
    users ||--o{ posts : "yazar"
    users ||--o{ comments : "yazar"
    users ||--o{ likes : "beğenir"
    posts ||--o{ comments : "içerir"
    posts ||--o{ likes : "alır"
    files |o--o{ posts : "kapak görseli"

    posts {
        uuid id PK
        varchar title "3-200 karakter"
        text content "1-20000 karakter"
        varchar slug UK
        uuid user_id FK
        uuid cover_image FK "nullable"
    }
    comments {
        uuid id PK
        text content "1-1000 karakter"
        uuid user_id FK
        uuid post_id FK
    }
    likes {
        uuid id PK
        uuid user_id FK
        uuid post_id FK
    }
```

- Kullanıcı ya da yazı silindiğinde ilgili yazı, yorum ve beğeniler de silinir (`ON DELETE CASCADE`).
- Kapak görseli silinirse yazı kalır, `cover_image` alanı `NULL` olur.
- `likes` tablosunda `(post_id, user_id)` üzerinde unique index vardır; bir kullanıcı bir yazıyı en fazla bir kez beğenebilir.
- `posts.user_id`, `comments.post_id` ve `comments.user_id` üzerinde index vardır.

## API Özeti

Endpoint'ler Nucleus tarafından `config.json` dosyasından otomatik üretilir.
Tüm endpoint'lerin path, parametre ve response detayları için: **http://localhost:4000/docs**

| Kaynak   | İzin verilen işlemler                                  | Herkese açık                   | Giriş gerekli                               |
| -------- | ------------------------------------------------------ | ------------------------------ | ------------------------------------------- |
| Auth     | register, login, refresh, logout, me, şifre değiştirme | register, login, refresh       | logout, me, şifre değiştirme                |
| Posts    | GET, POST, PATCH, DELETE                               | GET                            | POST, PATCH, DELETE (yalnızca kendi yazısı) |
| Comments | GET, POST, DELETE                                      | GET                            | POST, DELETE (yalnızca kendi yorumu)        |
| Likes    | GET, POST, DELETE                                      | GET                            | POST, DELETE (yalnızca kendi beğenisi)      |
| Profiles | GET, PATCH                                             | –                              | GET, PATCH (yalnızca kendi profili)         |
| Files    | GET, POST (upload)                                     | `GET /cdn/:id` (görsel sunumu) | GET, POST (yalnızca kendi yüklediği)        |

Yetkiler, `blog-user` rolüne atanan claim'ler ve `user_id=self:id` scope'u ile sınırlandırılır.
Böylece "sadece kendi kaydını değiştirebilir" kuralı her endpoint'te ayrı kod yazmadan backend tarafında uygulanır.

## Nucleus Kullanımı

<!-- Bu bölümü kendi deneyimine göre doldur. Örnek başlıklar: -->

**Nucleus'u nasıl kullandım**

- ...

**Karşılaştığım sorunlar ve çözümlerim**

- ...

**Kararım ve nedeni**

- ...
