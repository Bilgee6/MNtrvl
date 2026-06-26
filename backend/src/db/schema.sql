-- Mon_travel өгөгдлийн сангийн бүтэц
-- Энэ файлыг seed.js автоматаар ажиллуулна

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'traveler', -- traveler | guide | admin
  country VARCHAR(80),
  avatar_url TEXT,
  -- Гайдын профайл талбарууд
  languages VARCHAR(200),       -- ярьдаг хэлнүүд (ж: Англи, Орос, Хятад)
  experience_years INTEGER,     -- туршлага (жил)
  phone VARCHAR(40),
  bio TEXT,                     -- танилцуулга / CV
  rating NUMERIC(2,1) DEFAULT 5.0,  -- үнэлгээ (од)
  created_at TIMESTAMP DEFAULT NOW()
);

-- Аялах газрууд
CREATE TABLE IF NOT EXISTS destinations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  name_en VARCHAR(160),
  name_ko VARCHAR(160),
  region VARCHAR(120),         -- Khangai, Gobi, Khovsgol gm
  category VARCHAR(80),        -- nature | culture | history | adventure
  short_desc TEXT,
  short_desc_en TEXT,
  short_desc_ko TEXT,
  description TEXT,
  description_en TEXT,
  description_ko TEXT,
  image_url TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  best_season VARCHAR(80),
  avg_price INTEGER,           -- нэг хүний дундаж үнэ (₮)
  rating NUMERIC(2,1) DEFAULT 4.5,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Аяллын багц / тур
CREATE TABLE IF NOT EXISTS tours (
  id SERIAL PRIMARY KEY,
  destination_id INTEGER REFERENCES destinations(id) ON DELETE CASCADE,
  guide_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  days INTEGER DEFAULT 1,
  price INTEGER NOT NULL,
  max_people INTEGER DEFAULT 10,
  includes TEXT,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Бронь / захиалга
CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  tour_id INTEGER REFERENCES tours(id) ON DELETE CASCADE,
  people INTEGER DEFAULT 1,
  start_date DATE,
  status VARCHAR(20) DEFAULT 'pending', -- pending | confirmed | cancelled
  total_price INTEGER,
  note TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- AI чатботын ярианы түүх
CREATE TABLE IF NOT EXISTS chat_messages (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL, -- user | assistant
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Аяллын зар (гайд/компани оруулдаг)
CREATE TABLE IF NOT EXISTS listings (
  id SERIAL PRIMARY KEY,
  owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  trip_type VARCHAR(40),          -- horse | desert_car | camp | hiking | cultural | other
  description TEXT,
  price INTEGER,
  days INTEGER DEFAULT 1,
  cover_image TEXT,
  status VARCHAR(20) DEFAULT 'active', -- active | hidden (админ нуудаг)
  created_at TIMESTAMP DEFAULT NOW()
);

-- Зар доторх маршрутын цэгүүд (газрын зураг дээр)
CREATE TABLE IF NOT EXISTS listing_stops (
  id SERIAL PRIMARY KEY,
  listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
  name VARCHAR(160) NOT NULL,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  stop_order INTEGER NOT NULL,
  note TEXT
);

-- Зар доторх байгалийн зургууд (галерей)
CREATE TABLE IF NOT EXISTS listing_images (
  id SERIAL PRIMARY KEY,
  listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption VARCHAR(200)
);
