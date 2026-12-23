export type Locale = 'en' | 'uz' | 'ru';
export type CurrencyCode = 'UZS' | 'USD';

export interface Translations {
  common: {
    close: string;
    cancel: string;
    save: string;
    delete: string;
    edit: string;
    viewAll: string;
    addToBag: string;
    quickView: string;
    outOfStock: string;
    inStock: string;
    limitedStock: string;
    newTag: string;
    searchPlaceholder: string;
    allDepartments: string;
    resetFilters: string;
    free: string;
  };
  nav: {
    home: string;
    shop: string;
    categories: string;
    offers: string;
    admin: string;
    bag: string;
    favorites: string;
    account: string;
    concierge: string;
    searchHistory: string;
    popularSearches: string;
    clearHistory: string;
  };
  hero: {
    kicker: string;
    headlineLine1: string;
    headlineAccent: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    spotlightLabel: string;
  };
  home: {
    featuredKicker: string;
    featuredTitle: string;
    showcaseKicker: string;
    showcaseTitle: string;
    tabTrending: string;
    tabNew: string;
    tabBest: string;
    tabOffers: string;
    categoriesKicker: string;
    categoriesTitle: string;
    recommendedKicker: string;
    recommendedTitle: string;
    recentlyViewedTitle: string;
    reviewsKicker: string;
    reviewsTitle: string;
    storyKicker: string;
    storyTitle: string;
    storyBody: string;
    storyCta: string;
    trust1Title: string;
    trust1Desc: string;
    trust2Title: string;
    trust2Desc: string;
    trust3Title: string;
    trust3Desc: string;
    trust4Title: string;
    trust4Desc: string;
    trust5Title: string;
    trust5Desc: string;
  };
  checkout: {
    title: string;
    stepCustomer: string;
    stepAddress: string;
    stepDelivery: string;
    stepPayment: string;
    stepConfirm: string;
    next: string;
    back: string;
    confirmOrder: string;
    codTitle: string;
    codDesc: string;
    cardTitle: string;
    cardUnavailable: string;
    deliveryStandard: string;
    deliveryExpress: string;
    deliverySameDay: string;
  };
  assistant: {
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    welcome: string;
    suggestion1: string;
    suggestion2: string;
    suggestion3: string;
    viewItem: string;
    thinking: string;
    unavailableTitle: string;
  };
  pwa: {
    installApp: string;
    installIos: string;
    iosTitle: string;
    iosSteps: string;
    offlineNotice: string;
  };
  footer: {
    tagline: string;
    departments: string;
    clientCare: string;
    newsletterTitle: string;
    newsletterDesc: string;
    emailPlaceholder: string;
    rights: string;
  };
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  en: {
    common: {
      close: 'Close',
      cancel: 'Cancel',
      save: 'Save',
      delete: 'Delete',
      edit: 'Edit',
      viewAll: 'View All',
      addToBag: 'Add to Bag',
      quickView: 'Quick View',
      outOfStock: 'Out of Stock',
      inStock: 'In Stock',
      limitedStock: 'Limited Stock',
      newTag: 'New',
      searchPlaceholder: 'Search watches, smartphones, furniture, gaming, brands...',
      allDepartments: 'All Departments',
      resetFilters: 'Reset Filters',
      free: 'Complimentary',
    },
    nav: {
      home: 'Home',
      shop: 'Shop',
      categories: 'Categories',
      offers: 'Offers',
      admin: 'Admin',
      bag: 'Bag',
      favorites: 'Favorites',
      account: 'Account',
      concierge: 'Concierge',
      searchHistory: 'Recent Searches',
      popularSearches: 'Popular Searches',
      clearHistory: 'Clear',
    },
    hero: {
      kicker: 'LUXORA · The World Within Your Reach',
      headlineLine1: 'Discover more.',
      headlineAccent: 'Live better.',
      subtitle: 'Everything you love, thoughtfully brought together in one destination.',
      primaryCta: 'Explore the Store',
      secondaryCta: 'Discover Collections',
      spotlightLabel: 'Signature Edition',
    },
    home: {
      featuredKicker: 'Signature Edit',
      featuredTitle: 'Featured Collections',
      showcaseKicker: 'Curated Releases',
      showcaseTitle: 'The House Selection',
      tabTrending: 'Trending',
      tabNew: 'New Arrivals',
      tabBest: 'Best Sellers',
      tabOffers: 'Exclusive Deals',
      categoriesKicker: 'Universal Catalog',
      categoriesTitle: 'Explore Departments',
      recommendedKicker: 'Handpicked',
      recommendedTitle: 'Recommended for You',
      recentlyViewedTitle: 'Recently Viewed',
      reviewsKicker: 'Client Impressions',
      reviewsTitle: 'Verified Reviews',
      storyKicker: 'Our Philosophy',
      storyTitle: 'Crafted for quiet permanence',
      storyBody:
        'LUXORA unites precision technology, Swiss horology, architectural home objects, and enduring apparel under one standard: honest materials, unmistakable restraint, and attentive client care.',
      storyCta: 'Browse Universal Catalog',
      trust1Title: 'Verified Authenticity',
      trust1Desc: 'Every piece inspected before dispatch',
      trust2Title: 'Extended Warranty',
      trust2Desc: 'Official coverage on electronics & watches',
      trust3Title: '30-Day Returns',
      trust3Desc: 'Effortless exchanges & client care',
      trust4Title: 'Cash on Delivery',
      trust4Desc: 'Inspect on arrival before settling',
      trust5Title: 'Express Shipping',
      trust5Desc: 'Complimentary over threshold orders',
    },
    checkout: {
      title: 'Checkout',
      stepCustomer: 'Customer',
      stepAddress: 'Address',
      stepDelivery: 'Delivery',
      stepPayment: 'Payment',
      stepConfirm: 'Review',
      next: 'Continue',
      back: 'Back',
      confirmOrder: 'Confirm Order',
      codTitle: 'Cash on Delivery',
      codDesc: 'Inspect your pieces upon arrival and settle the balance directly with our courier.',
      cardTitle: 'Credit / Debit Card',
      cardUnavailable: 'No live payment provider is configured yet. Complete your order using Cash on Delivery.',
      deliveryStandard: 'Standard Courier (2–4 days)',
      deliveryExpress: 'Express Priority (1–2 days)',
      deliverySameDay: 'Same-Day Concierge (Selected cities)',
    },
    assistant: {
      title: 'Shopping Concierge',
      subtitle: 'Live recommendations grounded exclusively in our catalog',
      placeholder: 'Ask for a laptop for programming, a gift watch, or compare headphones...',
      send: 'Send',
      welcome:
        'Welcome to LUXORA. Tell me what you are looking for — your budget, category, or intended use — and I will suggest matching pieces directly from our current inventory.',
      suggestion1: 'Laptop for programming',
      suggestion2: 'Gift watch under $1,500',
      suggestion3: 'Compare audio headphones',
      viewItem: 'View',
      thinking: 'Reviewing catalog...',
      unavailableTitle: 'Concierge unavailable',
    },
    pwa: {
      installApp: 'Install App',
      installIos: 'Install on iOS',
      iosTitle: 'Add LUXORA to Home Screen',
      iosSteps: 'Tap the Share button in Safari, scroll down, and choose "Add to Home Screen" for the full app experience.',
      offlineNotice: 'Offline mode — browsing cached catalog. Checkout requires connectivity.',
    },
    footer: {
      tagline: 'Luxury in Every Choice. The world within your reach.',
      departments: 'Departments',
      clientCare: 'Client Care',
      newsletterTitle: 'Private Dispatches',
      newsletterDesc: 'Receive early notice of seasonal arrivals, limited releases, and exclusive promo codes.',
      emailPlaceholder: 'Email address',
      rights: 'All rights reserved.',
    },
  },
  uz: {
    common: {
      close: 'Yopish',
      cancel: 'Bekor qilish',
      save: 'Saqlash',
      delete: 'O‘chirish',
      edit: 'Tahrirlash',
      viewAll: 'Barchasini ko‘rish',
      addToBag: 'Savatga qo‘shish',
      quickView: 'Tez ko‘rish',
      outOfStock: 'Sotuvda yo‘q',
      inStock: 'Mavjud',
      limitedStock: 'Cheklangan miqdor',
      newTag: 'Yangi',
      searchPlaceholder: 'Soat, smartfon, noutbuk, mebel, o‘yinlar, brend qidiring...',
      allDepartments: 'Barcha bo‘limlar',
      resetFilters: 'Filtrlarni tozalash',
      free: 'Bepul',
    },
    nav: {
      home: 'Bosh sahifa',
      shop: 'Do‘kon',
      categories: 'Kategoriyalar',
      offers: 'Aksiyalar',
      admin: 'Admin',
      bag: 'Savat',
      favorites: 'Sevimlilar',
      account: 'Profil',
      concierge: 'Maslahatchi',
      searchHistory: 'So‘nggi qidiruvlar',
      popularSearches: 'Ommabop qidiruvlar',
      clearHistory: 'Tozalash',
    },
    hero: {
      kicker: 'LUXORA · Dunyo sizning qo‘lingizda',
      headlineLine1: 'Ko‘proq kashf eting.',
      headlineAccent: 'Yaxshiroq yashang.',
      subtitle: 'Siz yoqtirgan barcha sara mahsulotlar — birgina nafis manzilda.',
      primaryCta: 'Do‘konga o‘tish',
      secondaryCta: 'Kolleksiyalar',
      spotlightLabel: 'Tanlangan nashr',
    },
    home: {
      featuredKicker: 'Maxsus tanlov',
      featuredTitle: 'Tanlangan kolleksiyalar',
      showcaseKicker: 'Yangi nashrlar',
      showcaseTitle: 'Saralangan mahsulotlar',
      tabTrending: 'Trendda',
      tabNew: 'Yangi kelganlar',
      tabBest: 'Ko‘p sotilgan',
      tabOffers: 'Maxsus takliflar',
      categoriesKicker: 'Universal katalog',
      categoriesTitle: 'Bo‘limlarni kashf eting',
      recommendedKicker: 'Siz uchun',
      recommendedTitle: 'Tavsiya etilgan mahsulotlar',
      recentlyViewedTitle: 'Yaqinda ko‘rilganlar',
      reviewsKicker: 'Mijozlar fikri',
      reviewsTitle: 'Tasdiqlangan sharhlar',
      storyKicker: 'Bizning falsafa',
      storyTitle: 'Sokin mukammallik uchun yaratilgan',
      storyBody:
        'LUXORA ilg‘or texnologiyalar, Shveytsariya soatlari, zamonaviy uy buyumlari va nafis liboslarni yagona sifat standarti ostida birlashtiradi.',
      storyCta: 'Katalogni ko‘rish',
      trust1Title: 'Asl mahsulot kafolati',
      trust1Desc: 'Har bir buyurtma jo‘natishdan oldin tekshiriladi',
      trust2Title: 'Rasmiy kafolat',
      trust2Desc: 'Elektronika va soatlarga kafolat xizmati',
      trust3Title: '30 kun ichida qaytarish',
      trust3Desc: 'Qulay almashtirish va mijozlar qo‘llovi',
      trust4Title: 'Yetkazib berishda to‘lov',
      trust4Desc: 'Tekshirib olgandan so‘ng naqd to‘lov',
      trust5Title: 'Tezkor yetkazib berish',
      trust5Desc: 'Belgilangan summadan yuqori bepul',
    },
    checkout: {
      title: 'Buyurtmani rasmiylashtirish',
      stepCustomer: 'Mijoz',
      stepAddress: 'Manzil',
      stepDelivery: 'Yetkazish',
      stepPayment: 'To‘lov',
      stepConfirm: 'Tasdiqlash',
      next: 'Davom etish',
      back: 'Orqaga',
      confirmOrder: 'Buyurtmani tasdiqlash',
      codTitle: 'Yetkazib berishda naqd to‘lov',
      codDesc: 'Mahsulotni ko‘rib tekshirganingizdan so‘ng kuryerga to‘lang.',
      cardTitle: 'Bank kartasi',
      cardUnavailable: 'Hozircha jonli to‘lov tizimi ulanmagan. Buyurtmani naqd to‘lov bilan rasmiylashtiring.',
      deliveryStandard: 'Standart kuryer (2–4 kun)',
      deliveryExpress: 'Tezkor ekspress (1–2 kun)',
      deliverySameDay: 'Bugun yetkazish (tanlangan shaharlar)',
    },
    assistant: {
      title: 'AI Xarid Maslahatchisi',
      subtitle: 'Faqat katalogdagi real mahsulotlar asosida tavsiyalar',
      placeholder: 'Dasturlash uchun noutbuk, sovg‘a soat yoki taqqoslash so‘rang...',
      send: 'Yuborish',
      welcome:
        'LUXORA’ga xush kelibsiz. Qanday mahsulot qidirayotganingizni yozing — men katalogimizdagi mavjud mos variantlarni tavsiya qilaman.',
      suggestion1: 'Dasturlash uchun noutbuk',
      suggestion2: 'Sovg‘a uchun soat',
      suggestion3: 'Quloqchinlarni taqqoslash',
      viewItem: 'Ko‘rish',
      thinking: 'Katalog tahlil qilinmoqda...',
      unavailableTitle: 'Maslahatchi vaqtincha mavjud emas',
    },
    pwa: {
      installApp: 'Ilovani o‘rnatish',
      installIos: 'iOS’ga o‘rnatish',
      iosTitle: 'LUXORA’ni bosh ekranga qo‘shish',
      iosSteps: 'Safari’da "Ulashish" tugmasini bosing va "Bosh ekranga qo‘shish" bandini tanlang.',
      offlineNotice: 'Oflayn rejim — keshlangan katalog ko‘rsatilmoqda.',
    },
    footer: {
      tagline: 'Har bir tanlovda hashamat. Dunyo sizning qo‘lingizda.',
      departments: 'Bo‘limlar',
      clientCare: 'Mijozlar xizmati',
      newsletterTitle: 'Yangiliklarga obuna',
      newsletterDesc: 'Yangi kolleksiyalar va chegirmalar haqida birinchilardan bo‘lib xabardor bo‘ling.',
      emailPlaceholder: 'Elektron pochta',
      rights: 'Barcha huquqlar himoyalangan.',
    },
  },
  ru: {
    common: {
      close: 'Закрыть',
      cancel: 'Отмена',
      save: 'Сохранить',
      delete: 'Удалить',
      edit: 'Изменить',
      viewAll: 'Смотреть все',
      addToBag: 'В корзину',
      quickView: 'Быстрый просмотр',
      outOfStock: 'Нет в наличии',
      inStock: 'В наличии',
      limitedStock: 'Мало на складе',
      newTag: 'Новинка',
      searchPlaceholder: 'Поиск часов, смартфонов, мебели, игр, брендов...',
      allDepartments: 'Все разделы',
      resetFilters: 'Сбросить фильтры',
      free: 'Бесплатно',
    },
    nav: {
      home: 'Главная',
      shop: 'Каталог',
      categories: 'Категории',
      offers: 'Скидки',
      admin: 'Админ',
      bag: 'Корзина',
      favorites: 'Избранное',
      account: 'Кабинет',
      concierge: 'Консьерж',
      searchHistory: 'Недавние запросы',
      popularSearches: 'Популярные запросы',
      clearHistory: 'Очистить',
    },
    hero: {
      kicker: 'LUXORA · Мир в ваших руках',
      headlineLine1: 'Открывайте больше.',
      headlineAccent: 'Живите лучше.',
      subtitle: 'Всё, что вы цените, бережно собрано в одном пространстве.',
      primaryCta: 'Перейти в каталог',
      secondaryCta: 'Коллекции',
      spotlightLabel: 'Избранный выпуск',
    },
    home: {
      featuredKicker: 'Фирменная подборка',
      featuredTitle: 'Избранные коллекции',
      showcaseKicker: 'Актуальные релизы',
      showcaseTitle: 'Выбор дома',
      tabTrending: 'В тренде',
      tabNew: 'Новинки',
      tabBest: 'Хиты продаж',
      tabOffers: 'Спецпредложения',
      categoriesKicker: 'Универсальный каталог',
      categoriesTitle: 'Разделы магазина',
      recommendedKicker: 'Персонально',
      recommendedTitle: 'Рекомендуем вам',
      recentlyViewedTitle: 'Вы недавно смотрели',
      reviewsKicker: 'Отзывы клиентов',
      reviewsTitle: 'Проверенные отзывы',
      storyKicker: 'Наша философия',
      storyTitle: 'Создано для безупречной долговечности',
      storyBody:
        'LUXORA объединяет передовые технологии, швейцарское часовое искусство, предметы интерьера и вневременную моду под единым стандартом качества.',
      storyCta: 'Открыть каталог',
      trust1Title: 'Подлинность',
      trust1Desc: 'Проверка каждого товара перед отправкой',
      trust2Title: 'Официальная гарантия',
      trust2Desc: 'Защита для электроники и часов',
      trust3Title: 'Возврат 30 дней',
      trust3Desc: 'Удобный обмен и поддержка',
      trust4Title: 'Оплата при получении',
      trust4Desc: 'Осмотр перед оплатой курьеру',
      trust5Title: 'Быстрая доставка',
      trust5Desc: 'Бесплатно от пороговой суммы',
    },
    checkout: {
      title: 'Оформление заказа',
      stepCustomer: 'Клиент',
      stepAddress: 'Адрес',
      stepDelivery: 'Доставка',
      stepPayment: 'Оплата',
      stepConfirm: 'Проверка',
      next: 'Далее',
      back: 'Назад',
      confirmOrder: 'Подтвердить заказ',
      codTitle: 'Оплата при получении',
      codDesc: 'Осмотрите заказ при доставке и оплатите наличными курьеру.',
      cardTitle: 'Банковская карта',
      cardUnavailable: 'Платёжный шлюз пока не подключён. Оформите заказ с оплатой при получении.',
      deliveryStandard: 'Стандартная доставка (2–4 дня)',
      deliveryExpress: 'Экспресс-доставка (1–2 дня)',
      deliverySameDay: 'В день заказа (выбранные города)',
    },
    assistant: {
      title: 'AI Консьерж',
      subtitle: 'Подбор исключительно из реального каталога',
      placeholder: 'Спросите про ноутбук для кода, часы в подарок или сравнение...',
      send: 'Отправить',
      welcome:
        'Добро пожаловать в LUXORA. Опишите задачу, бюджет или категорию — я подберу подходящие позиции прямо из текущего каталога.',
      suggestion1: 'Ноутбук для программирования',
      suggestion2: 'Часы в подарок',
      suggestion3: 'Сравнить наушники',
      viewItem: 'Открыть',
      thinking: 'Анализирую каталог...',
      unavailableTitle: 'Консьерж недоступен',
    },
    pwa: {
      installApp: 'Установить',
      installIos: 'На iOS',
      iosTitle: 'Добавить LUXORA на экран «Домой»',
      iosSteps: 'Нажмите кнопку «Поделиться» в Safari и выберите «На экран «Домой»».',
      offlineNotice: 'Офлайн-режим — отображается кэшированный каталог.',
    },
    footer: {
      tagline: 'Роскошь в каждом выборе. Мир в ваших руках.',
      departments: 'Разделы',
      clientCare: 'Поддержка',
      newsletterTitle: 'Закрытая рассылка',
      newsletterDesc: 'Узнавайте первыми о новинках, лимитированных сериях и промокодах.',
      emailPlaceholder: 'Электронная почта',
      rights: 'Все права защищены.',
    },
  },
};
