# MN Travel — Монголд ирэх аялагчдын платформ

Монголд ирэх гадаад аялагчдын ажлыг хөнгөвчилж, цаг хэмнэх вэб платформ.
Login эхэлдэг, эрх бүр өөрийн дэлгэцтэй.

## Бүтэц
- backend/ — Node.js + Express + PostgreSQL API
- web/ — React + Vite вэб (Fraunces + Manrope фонт, animation-тай)

## Эрхүүд
- Аялагч (traveler) → нүүр, газрууд, бронь, AI зөвлөх
- Гайд (guide) → зөвхөн өөрийн профайл/CV (засаж болно)
- Админ (admin) → зөвхөн хяналтын самбар (статистик)

## Тест эрхүүд (нууц үг бүгд: password123)
- traveler@mn.mn (аялагч)
- guide@mn.mn (гайд)
- admin@mn.mn (админ)

## Суулгах (дэлгэрэнгүй INSTALL.txt-ээс үзнэ үү)
1. DB үүсгэх: CREATE DATABASE mn_travel;
2. backend: cp .env.example .env && npm install && npm run seed && npm run dev
3. web: npm install && npm run dev (ӨӨР терминалд)
