import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import { pool } from "./pool.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function run() {
  console.log("📦 Schema үүсгэж байна...");
  const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  await pool.query(schema);

  // Хуучин өгөгдлийг цэвэрлэх (давтахаас сэргийлж)
  await pool.query(
    "TRUNCATE bookings, tours, destinations, chat_messages, users RESTART IDENTITY CASCADE",
  );

  console.log("👤 Хэрэглэгчид нэмж байна...");
  const hash = await bcrypt.hash("password123", 10);
  const usersRes = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, country, languages, experience_years, phone, bio, rating, avatar_url) VALUES
      ('John Traveler', 'traveler@mn.mn', $1, 'traveler', 'USA', NULL, NULL, NULL, NULL, 5.0, NULL),
      ('Bataa Guide', 'guide@mn.mn', $1, 'guide', 'Mongolia', 'Англи, Орос, Хятад', 8, '+976 9911 2233', 'Монголын байгаль, түүх, нүүдэлчдийн соёлд дуртай туршлагатай гайд. Говь, Хөвсгөл, Алтайн чиглэлээр 8 жил аялагч хүлээн авч байна.', 4.8, 'https://i.pravatar.cc/300?img=12'),
      ('Nomad Trails LLC', 'company@mn.mn', $1, 'company', 'Mongolia', 'Англи, Солонгос', 12, '+976 7755 8899', 'Монгол даяар аялал зохион байгуулдаг туршлагатай компани. Морин аялал, говийн машинт аялал, амралтын баазын үйлчилгээ.', 4.9, 'https://i.pravatar.cc/300?img=33'),
      ('Admin', 'admin@mn.mn', $1, 'admin', 'Mongolia', NULL, NULL, NULL, NULL, 5.0, NULL)
     RETURNING id`,
    [hash],
  );
  const guideId = usersRes.rows[1].id;
  const companyId = usersRes.rows[2].id;

  console.log("🏔️  Аялах газрууд нэмж байна...");
  const dests = [
    {
      name: "Хөвсгөл нуур",
      name_en: "Lake Khövsgöl",
      name_ko: "흡스골 호수",
      region: "Khövsgöl",
      category: "nature",
      short_desc: "Монголын цэнхэр сувд — тунгалаг ус, нарс шилмүүст ой.",
      short_desc_en: "Mongolia's blue pearl — crystal water and pine forests.",
      short_desc_ko: "몽골의 푸른 진주 — 맑은 물과 소나무 숲.",
      description:
        "Монгол орны хамгийн гүн нуур Хөвсгөл нь 262м гүнтэй, 136км урт, 36км өргөн бөгөөд УБ хотоос 800км зайд Хөвсгөл аймагт байдаг. Дэлхийн цэнгэг усны 0.4%-ийг агуулдаг.",
      description_en:
        "Lake Khövsgöl, Mongolia's deepest lake, is 262m deep, 136km long and 36km wide, located 800km from Ulaanbaatar in Khövsgöl province. It holds 0.4% of the world's fresh water.",
      description_ko:
        "몽골에서 가장 깊은 흡스골 호수는 깊이 262m, 길이 136km, 너비 36km이며 울란바토르에서 800km 떨어진 흡스골 아이막에 있습니다. 전 세계 담수의 0.4%를 담고 있습니다.",
      image_url: "/places/khuvsgul.jpg",
      lat: 51.0353,
      lng: 100.4806,
      best_season: "6-9 сар",
      avg_price: 450000,
      rating: 4.9,
    },
    {
      name: "Говь — Хонгорын элс",
      name_en: "Khongor Sand Dunes",
      name_ko: "홍고린 엘스 사막",
      region: "Gobi",
      category: "adventure",
      short_desc: "Дуулах элс, тэмээний аялал, говийн нар жаргал.",
      short_desc_en: "Singing dunes, camel rides, and Gobi sunsets.",
      short_desc_ko: "노래하는 모래언덕, 낙타 여행, 고비의 일몰.",
      description:
        "Хонгорын элс нь 180 км үргэлжилсэн, 300 метр өндөр элсэн манхан. 'Дуулах элс' хэмээн алдартай. Тэмээгээр аялах, элсэн манхан өгсөх адал явдал хүлээж байна.",
      description_en:
        "The Khongor dunes stretch 180km and rise up to 300m high, famous as the 'Singing Dunes'. Camel rides and dune climbing await.",
      description_ko:
        "홍고린 엘스 모래언덕은 180km에 걸쳐 있고 높이 300m까지 솟아 있으며 '노래하는 모래언덕'으로 유명합니다. 낙타 여행과 모래언덕 등반이 기다립니다.",
      image_url:
        "https://images.unsplash.com/photo-1547234935-80c7145ec969?w=1200",
      lat: 43.7833,
      lng: 102.25,
      best_season: "5-9 сар",
      avg_price: 520000,
      rating: 4.8,
    },
    {
      name: "Тэрэлж",
      name_en: "Terelj National Park",
      name_ko: "테렐지 국립공원",
      region: "Töv",
      category: "nature",
      short_desc: "Хотоос ойрхон — гайхамшигт хад, гэр баазууд.",
      short_desc_en: "Close to the city — stunning rocks and ger camps.",
      short_desc_ko: "도시 근처 — 멋진 바위와 게르 캠프.",
      description:
        "Горхи-Тэрэлжийн байгалийн цогцолборт газар нь Улаанбаатараас ердөө 70 км зайтай. Мэлхий хад, морь унах, гэрт хоноглох боломжтой хамгийн ойр зугаалгын газар.",
      description_en:
        "Gorkhi-Terelj National Park is just 70km from Ulaanbaatar. Turtle Rock, horseback riding, and overnight stays in gers make it the closest getaway.",
      description_ko:
        "고르히-테렐지 국립공원은 울란바토르에서 단 70km 거리입니다. 거북바위, 승마, 게르 숙박이 가능한 가장 가까운 휴양지입니다.",
      image_url:
        "https://images.unsplash.com/photo-1583308148228-7c87f7a6e84e?w=1200",
      lat: 47.9167,
      lng: 107.4167,
      best_season: "5-10 сар",
      avg_price: 180000,
      rating: 4.6,
    },
    {
      name: "Орхон хөндий",
      name_en: "Orkhon Valley",
      name_ko: "오르콘 계곡",
      region: "Övörkhangai",
      category: "history",
      short_desc: "Орхоны хөндийд түүх, хүрхрээ, нүүдэлчдийн соёл.",
      short_desc_en:
        "History, waterfalls, and nomadic culture in the Orkhon Valley.",
      short_desc_ko: "오르콘 계곡의 역사, 폭포, 유목 문화.",
      description:
        "Орхон хөндий нь ЮНЕСКО-н дэлхийн өвд бүртгэгдсэн бөгөөд түүх, хүрхрээ, оргилуун байгалийн дурсгалуудыг агуулсан газар юм.",
      description_en:
        "The Orkhon Valley is a UNESCO site with history, waterfalls, and nomadic cultural landmarks.",
      description_ko:
        "오르콘 계곡은 역사, 폭포, 유목 문화 명소가 있는 유네스코 세계유산입니다.",
      image_url:
        "https://images.unsplash.com/photo-1503398898366-bf657da26a18?w=1200",
      lat: 47.3167,
      lng: 100.0667,
      best_season: "5-9 сар",
      avg_price: 380000,
      rating: 4.7,
    },
    {
      name: "Алтай Таван Богд",
      name_en: "Altai Tavan Bogd",
      name_ko: "알타이 타반 보그드",
      region: "Bayan-Ölgii",
      category: "adventure",
      short_desc: "Мөнх цаст оргил, бүргэдчид, казах соёл.",
      short_desc_en: "Snow-capped peaks, eagle hunters, Kazakh culture.",
      short_desc_ko: "만년설 봉우리, 독수리 사냥꾼, 카자흐 문화.",
      description:
        "Монголын хамгийн өндөр оргил Хүйтэн (4374м). Цаст уулс, мөстлөг, бүргэдээр ан хийдэг казах нүүдэлчдийн өвөрмөц соёлтой танилц.",
      description_en:
        "Mongolia's highest peak, Khüiten (4374m). Discover snowy mountains, glaciers, and the unique culture of Kazakh nomads who hunt with eagles.",
      description_ko:
        "몽골 최고봉 후이텐(4374m). 눈 덮인 산, 빙하, 독수리로 사냥하는 카자흐 유목민의 독특한 문화를 만나보세요.",
      image_url:
        "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200",
      lat: 49.1,
      lng: 87.8167,
      best_season: "6-9 сар",
      avg_price: 680000,
      rating: 4.9,
    },
    {
      name: "Хүйсийн 8 нуур",
      name_en: "Naiman Nuur (Eight Lakes)",
      name_ko: "나이만 노르 (여덟 호수)",
      region: "Övörkhangai",
      category: "nature",
      short_desc: "Галт уулын гаралтай байгалийн ховор тогтоц.",
      short_desc_en: "A rare volcanic natural formation of eight lakes.",
      short_desc_ko: "화산에서 형성된 희귀한 자연 — 여덟 개의 호수.",
      description:
        "Галт уулын гаралтай байгалийн ховор тогтоц бүхий Хүйсийн 8 нуур нь УБ хотоос 540км зайд Өвөрхангай аймагт байдаг. Морин аялалаар очдог үзэсгэлэнт нууруудын цогцолбор.",
      description_en:
        "Naiman Nuur, a rare volcanic formation of eight lakes, lies 540km from Ulaanbaatar in Övörkhangai province. A scenic cluster of lakes reached by horseback.",
      description_ko:
        "화산에서 형성된 희귀한 여덟 호수 나이만 노르는 울란바토르에서 540km 떨어진 우부르항가이 아이막에 있습니다. 말을 타고 가는 아름다운 호수 군락입니다.",
      image_url: "/places/khuisiin8.jpg",
      lat: 46.4,
      lng: 101.5,
      best_season: "6-9 сар",
      avg_price: 490000,
      rating: 4.8,
    },
    {
      name: "Увс нуур",
      name_en: "Uvs Lake",
      name_ko: "우브스 호수",
      region: "Uvs",
      category: "nature",
      short_desc: "Монголын хамгийн том нуур — давслаг ус.",
      short_desc_en: "Mongolia's largest lake — salt water.",
      short_desc_ko: "몽골에서 가장 큰 호수 — 소금물.",
      description:
        "Увс нуур нь 3,350 км² талбайтай Монголын хамгийн том нуур. УБ хотоос 1360км зайд Увс аймагт байдаг. ЮНЕСКО-гийн дэлхийн өвд бүртгэгдсэн.",
      description_en:
        "Uvs Lake, covering 3,350 km², is Mongolia's largest lake, located 1360km from Ulaanbaatar in Uvs province. A UNESCO World Heritage Site.",
      description_ko:
        "면적 3,350km²의 우브스 호수는 몽골에서 가장 큰 호수로 울란바토르에서 1360km 떨어진 우브스 아이막에 있습니다. 유네스코 세계유산입니다.",
      image_url: "/places/uvs.jpg",
      lat: 50.3333,
      lng: 92.75,
      best_season: "6-9 сар",
      avg_price: 620000,
      rating: 4.6,
    },
    {
      name: "Улаан цутгалан",
      name_en: "Ulaan Tsutgalan Waterfall",
      name_ko: "울란 추트갈란 폭포",
      region: "Övörkhangai",
      category: "nature",
      short_desc: "Орхоны хөндийн 20м өндөр хүрхрээ.",
      short_desc_en: "A 20m waterfall in the Orkhon Valley.",
      short_desc_ko: "오르콘 계곡의 20m 폭포.",
      description:
        "Орхоны хөндийн соёлын дурсгалт газар Улаан цутгалан нь 20-30 мянган жилийн өмнө галт уулын дэлбэрэлтээс үүссэн. УБ хотоос 520км зайд Өвөрхангай аймагт байдаг.",
      description_en:
        "Ulaan Tsutgalan, a cultural landmark of the Orkhon Valley, was formed by volcanic eruption 20,000-30,000 years ago. Located 520km from Ulaanbaatar in Övörkhangai.",
      description_ko:
        "오르콘 계곡의 문화 명소인 울란 추트갈란은 2~3만 년 전 화산 폭발로 형성되었습니다. 울란바토르에서 520km 떨어진 우부르항가이에 있습니다.",
      image_url:
        "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1200",
      lat: 46.7919,
      lng: 101.9575,
      best_season: "6-9 сар",
      avg_price: 380000,
      rating: 4.7,
    },
    {
      name: "Цагаан суварга",
      name_en: "Tsagaan Suvarga",
      name_ko: "차강 소바르가",
      region: "Dundgovi",
      category: "adventure",
      short_desc: "Эртний тэнгисийн ёроолын өвөрмөц хадан цохио.",
      short_desc_en: "Unique cliffs from an ancient sea floor.",
      short_desc_ko: "고대 바다 바닥에서 형성된 독특한 절벽.",
      description:
        "Эртний тэнгисийн ёроолын тунадас хаднаас бүрдсэн энэхүү өвөрмөц хадан цохио нь 30-50м орчим өндөр, 400 гаруй метр урт. УБ хотоос 450км зайд Дундговь аймагт байдаг.",
      description_en:
        "These unique cliffs formed from ancient sea-floor sediment are about 30-50m high and over 400m long. Located 450km from Ulaanbaatar in Dundgovi province.",
      description_ko:
        "고대 바다 바닥 퇴적물로 형성된 이 독특한 절벽은 높이 약 30~50m, 길이 400m 이상입니다. 울란바토르에서 450km 떨어진 둔드고비 아이막에 있습니다.",
      image_url:
        "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200",
      lat: 44.6,
      lng: 105.75,
      best_season: "5-9 сар",
      avg_price: 420000,
      rating: 4.7,
    },
    {
      name: "Сайханы хөтөл",
      name_en: "Saikhan Pass",
      name_ko: "사이항 고개",
      region: "Selenge",
      category: "nature",
      short_desc: "Сэлэнгэ, Орхон голын бэлчир дээрээс харагдах газар.",
      short_desc_en: "Overlook of the Selenge and Orkhon river confluence.",
      short_desc_ko: "셀렝게강과 오르콘강 합류점을 내려다보는 곳.",
      description:
        "Сэлэнгэ, Орхон голын бэлчир уулзварыг дээрээс нь тольдон харах боломжтой энэхүү газар нь УБ хотоос 360км зайд Сэлэнгэ аймагт байдаг.",
      description_en:
        "This spot offers a top-down view of the confluence of the Selenge and Orkhon rivers, located 360km from Ulaanbaatar in Selenge province.",
      description_ko:
        "셀렝게강과 오르콘강이 합류하는 지점을 위에서 내려다볼 수 있는 이곳은 울란바토르에서 360km 떨어진 셀렝게 아이막에 있습니다.",
      image_url: "/places/saikhanikhutul.jpg",
      lat: 49.05,
      lng: 105.95,
      best_season: "6-9 сар",
      avg_price: 280000,
      rating: 4.5,
    },
    {
      name: "Хар зүрхний хөх нуур",
      name_en: "Khar Zürkhnii Khökh Nuur",
      name_ko: "하르 주르흐니 후흐 노르",
      region: "Khentii",
      category: "history",
      short_desc: "Монголын нууц товчоонд дурдагддаг түүхт газар.",
      short_desc_en:
        "A historic site mentioned in the Secret History of the Mongols.",
      short_desc_ko: "몽골비사에 언급된 역사적 장소.",
      description:
        "Монголын нууц товчоонд дурдагддаг түүх, байгалийн уялдаа шингээсэн гайхамшигт газар. УБ хотоос 220км зайд Хэнтий аймагт байдаг. Чингис хаан хаан ширээнд заларсан газар хэмээдэг.",
      description_en:
        "A wonderful place blending history and nature, mentioned in the Secret History of the Mongols. Located 220km from Ulaanbaatar in Khentii province. Said to be where Genghis Khan was enthroned.",
      description_ko:
        "몽골비사에 언급된 역사와 자연이 어우러진 멋진 곳. 울란바토르에서 220km 떨어진 헨티 아이막에 있습니다. 칭기즈 칸이 즉위한 곳으로 전해집니다.",
      image_url:
        "https://images.unsplash.com/photo-1518398046578-8cca57782e17?w=1200",
      lat: 48.0,
      lng: 109.5,
      best_season: "6-9 сар",
      avg_price: 260000,
      rating: 4.6,
    },
  ];

  const destIds = [];
  for (const d of dests) {
    const r = await pool.query(
      `INSERT INTO destinations (name, name_en, name_ko, region, category, short_desc, short_desc_en, short_desc_ko, description, description_en, description_ko, image_url, lat, lng, best_season, avg_price, rating)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) RETURNING id`,
      [
        d.name,
        d.name_en,
        d.name_ko || null,
        d.region,
        d.category,
        d.short_desc,
        d.short_desc_en || null,
        d.short_desc_ko || null,
        d.description,
        d.description_en || null,
        d.description_ko || null,
        d.image_url,
        d.lat,
        d.lng,
        d.best_season,
        d.avg_price,
        d.rating,
      ],
    );
    destIds.push(r.rows[0].id);
  }

  console.log("🎒 Аяллын багцууд нэмж байна...");
  const tours = [
    {
      di: 0,
      title: "Хөвсгөл 3 хоног — Завь & Морь",
      days: 3,
      price: 450000,
      includes: "Унаа, хоол, гэрийн байр, гайд",
    },
    {
      di: 1,
      title: "Говь 5 хоног — Элс & Тэмээ",
      days: 5,
      price: 850000,
      includes: "Унаа, хоол, гэр баазын байр, тэмээний аялал",
    },
    {
      di: 2,
      title: "Тэрэлж 1 өдрийн аялал",
      days: 1,
      price: 180000,
      includes: "Унаа, өдрийн хоол, морь унах",
    },
    {
      di: 3,
      title: "Орхон хөндий 2 хоног",
      days: 2,
      price: 420000,
      includes: "Унаа, хоол, майхан, хүрхрээний аялал",
    },
    {
      di: 4,
      title: "Хархорум түүхэн аялал",
      days: 2,
      price: 350000,
      includes: "Унаа, хоол, музейн билет, гайд",
    },
    {
      di: 5,
      title: "Алтай Таван Богд 7 хоног",
      days: 7,
      price: 1450000,
      includes: "Унаа, хоол, майхан, бүргэдчинтэй уулзалт",
    },
    {
      di: 6,
      title: "Хүйсийн 8 нуур — Морин аялал 4 хоног",
      days: 4,
      price: 560000,
      includes: "Морь, хөтөч, хоол, майхан",
    },
    {
      di: 7,
      title: "Увс нуур 5 хоног",
      days: 5,
      price: 720000,
      includes: "Унаа, хоол, гэр байр, гайд",
    },
    {
      di: 8,
      title: "Цагаан суварга 3 хоног",
      days: 3,
      price: 480000,
      includes: "Унаа, хоол, гэр баазын байр",
    },
    {
      di: 9,
      title: "Сайханы хөтөл 2 хоног",
      days: 2,
      price: 320000,
      includes: "Унаа, хоол, майхан",
    },
    {
      di: 10,
      title: "Хар зүрхний хөх нуур — Түүхэн аялал 2 хоног",
      days: 2,
      price: 300000,
      includes: "Унаа, хоол, гайд, музей",
    },
  ];
  for (const t of tours) {
    await pool.query(
      `INSERT INTO tours (destination_id, guide_id, title, days, price, includes, image_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        destIds[t.di],
        guideId,
        t.title,
        t.days,
        t.price,
        t.includes,
        dests[t.di].image_url,
      ],
    );
  }

  // === Жишээ аяллын зарууд (маршрут + зурагтай) ===
  console.log("📣 Аяллын зар нэмж байна...");
  const listings = [
    {
      owner: companyId,
      title: "Говийн домог — Машинт 6 хоног",
      trip_type: "desert_car",
      description:
        "Хонгорын элс, Цагаан суварга, Ялын ам — говийн гайхамшгийг машинаар туулах адал явдалт аялал. Тэмээ унаж, элсэн манханд нар жаргалыг үзнэ.",
      price: 890000,
      days: 6,
      cover_image:
        "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=900",
      stops: [
        { name: "Улаанбаатар", lat: 47.9187, lng: 106.9176, note: "Эхлэл цэг" },
        { name: "Цагаан суварга", lat: 44.6, lng: 105.75, note: "Хадан цохио" },
        { name: "Ялын ам", lat: 43.4833, lng: 104.0667, note: "Мөсөн хавцал" },
        {
          name: "Хонгорын элс",
          lat: 43.7833,
          lng: 102.25,
          note: "Дуулах элс — төгсгөл",
        },
      ],
      images: [
        {
          image_url:
            "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=900",
          caption: "Цагаан суварга",
        },
        {
          image_url:
            "https://images.unsplash.com/photo-1547234935-80c7145ec969?w=900",
          caption: "Хонгорын элс",
        },
      ],
    },
    {
      owner: guideId,
      title: "Хүйсийн 8 нуур — Морин аялал 4 хоног",
      trip_type: "horse",
      description:
        "Өвөрхангайн уулсаар морь унаж, галт уулын гаралтай 8 нуурыг тойрох жинхэнэ нүүдэлчдийн аялал. Майханд хоноглож, одтой тэнгэрийг ширтэнэ.",
      price: 560000,
      days: 4,
      cover_image: "/places/khuisiin8.jpg",
      stops: [
        { name: "Хархорин", lat: 47.1967, lng: 102.8425, note: "Цуглах цэг" },
        {
          name: "Хүйсийн 8 нуур",
          lat: 46.4,
          lng: 101.5,
          note: "Морин аяллын эхлэл",
        },
        { name: "Орхон хүрхрээ", lat: 46.7919, lng: 101.9575, note: "Төгсгөл" },
      ],
      images: [
        { image_url: "/places/khuisiin8.jpg", caption: "Хүйсийн 8 нуур" },
      ],
    },
    {
      owner: companyId,
      title: "Хөвсгөл амралтын баазын 5 хоног",
      trip_type: "camp",
      description:
        "Хөвсгөл нуурын эрэг дээрх тохилог гэр баазад амарч, завиар зугаалж, цаатан айлд зочлох тайван аялал. Гэр бүлд тохиромжтой.",
      price: 720000,
      days: 5,
      cover_image: "/places/khuvsgul.jpg",
      stops: [
        {
          name: "Мөрөн хот",
          lat: 49.6342,
          lng: 100.1625,
          note: "Нисэх онгоцны буудал",
        },
        {
          name: "Хөвсгөл нуур — гэр бааз",
          lat: 51.0353,
          lng: 100.4806,
          note: "Амралтын бааз",
        },
      ],
      images: [{ image_url: "/places/khuvsgul.jpg", caption: "Хөвсгөл нуур" }],
    },
  ];

  for (const L of listings) {
    const lr = await pool.query(
      `INSERT INTO listings (owner_id, title, trip_type, description, price, days, cover_image)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
      [
        L.owner,
        L.title,
        L.trip_type,
        L.description,
        L.price,
        L.days,
        L.cover_image,
      ],
    );
    const lid = lr.rows[0].id;
    for (let i = 0; i < L.stops.length; i++) {
      const s = L.stops[i];
      await pool.query(
        `INSERT INTO listing_stops (listing_id, name, lat, lng, stop_order, note)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [lid, s.name, s.lat, s.lng, i + 1, s.note],
      );
    }
    for (const im of L.images) {
      await pool.query(
        "INSERT INTO listing_images (listing_id, image_url, caption) VALUES ($1,$2,$3)",
        [lid, im.image_url, im.caption],
      );
    }
  }

  console.log("✅ Seed дууслаа!");
  console.log("\n   Тест эрхүүд (нууц үг бүгд: password123):");
  console.log("   traveler@mn.mn  (аялагч)");
  console.log("   guide@mn.mn     (гайд)");
  console.log("   company@mn.mn   (компани)");
  console.log("   admin@mn.mn     (админ)\n");
  await pool.end();
}

run().catch((e) => {
  console.error("❌ Seed алдаа:", e);
  process.exit(1);
});
