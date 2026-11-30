"use strict";
const CATALOG_INFO={
  "LUMERYX": {
    "status": [
      "Ранняя разработка",
      "Early development"
    ],
    "requirements": [
      "Не подтверждены: в публичной ветке пока только README.",
      "Not confirmed: the public branch currently contains only a README."
    ],
    "features": [
      [
        "Управление медиаколлекциями — заявленное направление проекта.",
        "Media collection management — the stated project direction."
      ]
    ],
    "limits": [
      [
        "Рабочие функции, минимальная версия Android и готовность APK пока не подтверждены исходным кодом.",
        "Working features, minimum Android version and APK readiness are not yet confirmed by source code."
      ]
    ]
  },
  "GALLERY-BRIDGE": {
    "status": [
      "В разработке",
      "In development"
    ],
    "requirements": [
      "Android 8.0+ (minSdk 26 по main).",
      "Android 8.0+ (minSdk 26 on main)."
    ],
    "features": [
      [
        "Сканирование HTTPS-страниц и выбор найденных медиа.",
        "HTTPS page scanning and media selection."
      ],
      [
        "Перенос разрешённых файлов в облачные хранилища.",
        "Transfer of authorized files to cloud storage."
      ],
      [
        "Проверка разрешения фотографий и сравнение найденных вариантов.",
        "Image dimension checks and comparison of discovered alternatives."
      ],
      [
        "Сохранение метаданных отдельных галерей.",
        "Per-gallery metadata storage."
      ]
    ],
    "limits": [
      [
        "Доступность сторонних сайтов и оригинальное качество не гарантируются.",
        "Third-party site access and original image quality are not guaranteed."
      ],
      [
        "В main указана версия 0.18.0; опубликованные релизы могут отличаться. Смотрите историю релизов.",
        "Main declares version 0.18.0; published releases may differ. See release history."
      ]
    ]
  },
  "MEDIA-HUB": {
    "status": [
      "Экспериментальная разработка",
      "Experimental development"
    ],
    "requirements": [
      "Android 8.0+ (minSdk 26 по main).",
      "Android 8.0+ (minSdk 26 on main)."
    ],
    "features": [
      [
        "Просмотр локальных папок Android через SAF.",
        "Local Android folder browsing via SAF."
      ],
      [
        "Навигация и файловые операции Mail WebDAV.",
        "Mail WebDAV navigation and file operations."
      ],
      [
        "Список, плитка, миниатюры и просмотр отдельных изображений.",
        "List, grid, thumbnails and individual image viewing."
      ],
      [
        "Светлая и тёмная темы.",
        "Light and dark themes."
      ]
    ],
    "limits": [
      [
        "Google Drive OAuth, двусторонний перенос целых папок и распознавание лиц не завершены по документации main.",
        "Google Drive OAuth, bidirectional folder transfers and face grouping are unfinished according to main documentation."
      ],
      [
        "Ряд облачных операций требует проверки на устройстве.",
        "Some cloud operations require device testing."
      ]
    ]
  },
  "ODDYN": {
    "status": [
      "Ранняя разработка / демо",
      "Early development / demo"
    ],
    "requirements": [
      "Android 8.0+ (minSdk 26); сервер нужен для подключаемых реальных данных.",
      "Android 8.0+ (minSdk 26); a server is needed for connected real data."
    ],
    "features": [
      [
        "Демонстрационная прематч-аналитика футбола, хоккея и тенниса.",
        "Demo pre-match football, hockey and tennis analytics."
      ],
      [
        "Журнал прогнозов, купонов и экспрессов.",
        "Prediction, ticket and accumulator journals."
      ],
      [
        "Локальная статистика фактически рассчитанных купонов.",
        "Local statistics for settled tickets."
      ]
    ],
    "limits": [
      [
        "Демо использует условные матчи и коэффициенты. Реальные поставщики хоккея, тенниса и котировок не подключены по документации main.",
        "Demo uses illustrative events and odds. Live hockey, tennis and odds providers are not connected according to main documentation."
      ],
      [
        "Аналитика не гарантирует выигрыш.",
        "Analytics do not guarantee winnings."
      ]
    ]
  },
  "COLVYRA": {
    "status": [
      "Разработка M5F",
      "M5F development"
    ],
    "requirements": [
      "Android 8.0+ (minSdk 26 по main).",
      "Android 8.0+ (minSdk 26 on main)."
    ],
    "features": [
      [
        "Локальный файловый менеджер, галерея, миниатюры и просмотр медиа.",
        "Local file manager, gallery, thumbnails and media viewer."
      ],
      [
        "Виртуальные коллекции, теги и избранное.",
        "Virtual collections, tags and favorites."
      ],
      [
        "Mail WebDAV, встроенный HTTPS-браузер и центр загрузок.",
        "Mail WebDAV, HTTPS browser and download center."
      ],
      [
        "Фильтрация фото и видео, сортировка, полноэкранный просмотр.",
        "Photo/video filtering, sorting and full-screen viewing."
      ]
    ],
    "limits": [
      [
        "Нативные API Google Drive/Photos, Telegram, VK и Reddit пока не подключены.",
        "Native Google Drive/Photos, Telegram, VK and Reddit APIs are not connected yet."
      ],
      [
        "Стабильная подпись и тестирование на физических устройствах требуют завершения.",
        "Stable signing and physical-device testing remain pending."
      ]
    ]
  }
};
