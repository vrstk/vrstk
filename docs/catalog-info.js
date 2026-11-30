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

const RELEASE_SNAPSHOT={
  "date": "2026-11-30",
  "projects": {
    "LUMERYX": {
      "stable": null,
      "rows": []
    },
    "MEDIA-HUB": {
      "stable": null,
      "rows": []
    },
    "ODDYN": {
      "stable": null,
      "rows": []
    },
    "COLVYRA": {
      "stable": null,
      "rows": []
    },
    "GALLERY-BRIDGE": {
      "stable": {
        "id": 445053508,
        "tag_name": "v0.18.0",
        "name": "Gallery Bridge v0.18.0",
        "published_at": "2026-11-14T05:51:51Z",
        "created_at": "2026-11-14T05:50:31Z",
        "prerelease": false,
        "draft": false,
        "body": "Тестовая Android APK GALLERY BRIDGE v0.18.0. Скачайте APK в разделе Assets. Сборка с отладочной подписью; для постоянных обновлений нужна стабильная подпись.",
        "assets": [
          {
            "name": "GalleryBridge-v0.18.0.apk",
            "size": 11588653,
            "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.18.0/GalleryBridge-v0.18.0.apk"
          }
        ]
      },
      "rows": [
        {
          "id": 462914206,
          "tag_name": "v1.3.1-signed",
          "name": "Gallery Bridge Signed 1.3.1",
          "published_at": "2026-11-30T04:25:41Z",
          "created_at": "2026-11-30T04:17:51Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 1.3.1.",
          "assets": [
            {
              "name": "GalleryBridge-v1.3.1-signed.apk",
              "size": 9063681,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v1.3.1-signed/GalleryBridge-v1.3.1-signed.apk"
            }
          ]
        },
        {
          "id": 462899495,
          "tag_name": "v1.3.0-signed",
          "name": "Gallery Bridge Signed 1.3.0",
          "published_at": "2026-11-30T04:00:26Z",
          "created_at": "2026-11-30T03:53:39Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 1.3.0.",
          "assets": [
            {
              "name": "GalleryBridge-v1.3.0-signed.apk",
              "size": 9063676,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v1.3.0-signed/GalleryBridge-v1.3.0-signed.apk"
            }
          ]
        },
        {
          "id": 462217298,
          "tag_name": "v1.2.2-signed",
          "name": "Gallery Bridge Signed 1.2.2",
          "published_at": "2026-11-29T09:03:50Z",
          "created_at": "2026-11-29T08:55:30Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 1.2.2.",
          "assets": [
            {
              "name": "GalleryBridge-v1.2.2-signed.apk",
              "size": 9063679,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v1.2.2-signed/GalleryBridge-v1.2.2-signed.apk"
            }
          ]
        },
        {
          "id": 460667630,
          "tag_name": "v1.2.1-signed",
          "name": "Gallery Bridge Signed 1.2.1",
          "published_at": "2026-11-27T13:57:26Z",
          "created_at": "2026-11-27T12:35:49Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 1.2.1.",
          "assets": [
            {
              "name": "GalleryBridge-v1.2.1-signed.apk",
              "size": 9063676,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v1.2.1-signed/GalleryBridge-v1.2.1-signed.apk"
            }
          ]
        },
        {
          "id": 460556704,
          "tag_name": "v1.2.0-signed",
          "name": "Gallery Bridge Signed 1.2.0",
          "published_at": "2026-11-27T12:10:19Z",
          "created_at": "2026-11-27T12:03:03Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 1.2.0.",
          "assets": [
            {
              "name": "GalleryBridge-v1.2.0-signed.apk",
              "size": 9063671,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v1.2.0-signed/GalleryBridge-v1.2.0-signed.apk"
            }
          ]
        },
        {
          "id": 460546755,
          "tag_name": "v1.1.0-signed",
          "name": "Gallery Bridge Signed 1.1.0",
          "published_at": "2026-11-27T11:59:35Z",
          "created_at": "2026-11-27T11:52:12Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 1.1.0.",
          "assets": [
            {
              "name": "GalleryBridge-v1.1.0-signed.apk",
              "size": 9047285,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v1.1.0-signed/GalleryBridge-v1.1.0-signed.apk"
            }
          ]
        },
        {
          "id": 460526967,
          "tag_name": "v1.0.0-signed",
          "name": "Gallery Bridge Signed 1.0.0",
          "published_at": "2026-11-27T11:39:26Z",
          "created_at": "2026-11-27T11:14:19Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 1.0.0.",
          "assets": [
            {
              "name": "GalleryBridge-v1.0.0-signed.apk",
              "size": 9047298,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v1.0.0-signed/GalleryBridge-v1.0.0-signed.apk"
            }
          ]
        },
        {
          "id": 460488241,
          "tag_name": "v0.99.6-signed",
          "name": "Gallery Bridge Signed 0.99.6",
          "published_at": "2026-11-27T11:00:49Z",
          "created_at": "2026-11-27T10:53:17Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.99.6.",
          "assets": [
            {
              "name": "GalleryBridge-v0.99.6-signed.apk",
              "size": 9047288,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.99.6-signed/GalleryBridge-v0.99.6-signed.apk"
            }
          ]
        },
        {
          "id": 460391231,
          "tag_name": "v0.99.5-signed",
          "name": "Gallery Bridge Signed 0.99.5",
          "published_at": "2026-11-27T09:29:58Z",
          "created_at": "2026-11-27T09:23:27Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.99.5.",
          "assets": [
            {
              "name": "GalleryBridge-v0.99.5-signed.apk",
              "size": 9047295,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.99.5-signed/GalleryBridge-v0.99.5-signed.apk"
            }
          ]
        },
        {
          "id": 460371286,
          "tag_name": "v0.99.4-signed",
          "name": "Gallery Bridge Signed 0.99.4",
          "published_at": "2026-11-27T09:09:55Z",
          "created_at": "2026-11-27T09:03:09Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.99.4.",
          "assets": [
            {
              "name": "GalleryBridge-v0.99.4-signed.apk",
              "size": 9047296,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.99.4-signed/GalleryBridge-v0.99.4-signed.apk"
            }
          ]
        },
        {
          "id": 460337680,
          "tag_name": "v0.99.3-signed",
          "name": "Gallery Bridge Signed 0.99.3",
          "published_at": "2026-11-27T08:35:26Z",
          "created_at": "2026-11-27T08:29:00Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.99.3.",
          "assets": [
            {
              "name": "GalleryBridge-v0.99.3-signed.apk",
              "size": 9047292,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.99.3-signed/GalleryBridge-v0.99.3-signed.apk"
            }
          ]
        },
        {
          "id": 460209395,
          "tag_name": "v0.99.2-signed",
          "name": "Gallery Bridge Signed 0.99.2",
          "published_at": "2026-11-27T05:41:16Z",
          "created_at": "2026-11-27T05:33:52Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.99.2.",
          "assets": [
            {
              "name": "GalleryBridge-v0.99.2-signed.apk",
              "size": 9047286,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.99.2-signed/GalleryBridge-v0.99.2-signed.apk"
            }
          ]
        },
        {
          "id": 460180777,
          "tag_name": "v0.99.1-signed",
          "name": "Gallery Bridge Signed 0.99.1",
          "published_at": "2026-11-27T04:51:37Z",
          "created_at": "2026-11-27T04:44:00Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.99.1.",
          "assets": [
            {
              "name": "GalleryBridge-v0.99.1-signed.apk",
              "size": 9047289,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.99.1-signed/GalleryBridge-v0.99.1-signed.apk"
            }
          ]
        },
        {
          "id": 460169945,
          "tag_name": "v0.99.0-signed",
          "name": "Gallery Bridge Signed 0.99.0",
          "published_at": "2026-11-27T04:33:06Z",
          "created_at": "2026-11-27T04:25:42Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.99.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.99.0-signed.apk",
              "size": 9047292,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.99.0-signed/GalleryBridge-v0.99.0-signed.apk"
            }
          ]
        },
        {
          "id": 460161788,
          "tag_name": "v0.98.0-signed",
          "name": "Gallery Bridge Signed 0.98.0",
          "published_at": "2026-11-27T04:19:08Z",
          "created_at": "2026-11-27T04:11:13Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.98.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.98.0-signed.apk",
              "size": 9047294,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.98.0-signed/GalleryBridge-v0.98.0-signed.apk"
            }
          ]
        },
        {
          "id": 460151501,
          "tag_name": "v0.97.0-signed",
          "name": "Gallery Bridge Signed 0.97.0",
          "published_at": "2026-11-27T04:02:07Z",
          "created_at": "2026-11-27T03:54:10Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.97.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.97.0-signed.apk",
              "size": 9047291,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.97.0-signed/GalleryBridge-v0.97.0-signed.apk"
            }
          ]
        },
        {
          "id": 459809805,
          "tag_name": "v0.96.0-signed",
          "name": "Gallery Bridge Signed 0.96.0",
          "published_at": "2026-11-26T19:10:54Z",
          "created_at": "2026-11-26T19:02:28Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.96.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.96.0-signed.apk",
              "size": 9047294,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.96.0-signed/GalleryBridge-v0.96.0-signed.apk"
            }
          ]
        },
        {
          "id": 459641215,
          "tag_name": "v0.95.0-signed",
          "name": "Gallery Bridge Signed 0.95.0",
          "published_at": "2026-11-26T16:11:10Z",
          "created_at": "2026-11-26T16:03:39Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.95.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.95.0-signed.apk",
              "size": 9047298,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.95.0-signed/GalleryBridge-v0.95.0-signed.apk"
            }
          ]
        },
        {
          "id": 459587070,
          "tag_name": "v0.94.0-signed",
          "name": "Gallery Bridge Signed 0.94.0",
          "published_at": "2026-11-26T15:22:39Z",
          "created_at": "2026-11-26T15:15:23Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.94.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.94.0-signed.apk",
              "size": 9047296,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.94.0-signed/GalleryBridge-v0.94.0-signed.apk"
            }
          ]
        },
        {
          "id": 459507608,
          "tag_name": "v0.93.0-signed",
          "name": "Gallery Bridge Signed 0.93.0",
          "published_at": "2026-11-26T14:15:23Z",
          "created_at": "2026-11-26T14:08:14Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.93.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.93.0-signed.apk",
              "size": 9047291,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.93.0-signed/GalleryBridge-v0.93.0-signed.apk"
            }
          ]
        },
        {
          "id": 459419393,
          "tag_name": "v0.92.0-signed",
          "name": "Gallery Bridge Signed 0.92.0",
          "published_at": "2026-11-26T13:00:48Z",
          "created_at": "2026-11-26T12:54:18Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.92.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.92.0-signed.apk",
              "size": 9047302,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.92.0-signed/GalleryBridge-v0.92.0-signed.apk"
            }
          ]
        },
        {
          "id": 459363227,
          "tag_name": "v0.91.0-signed",
          "name": "Gallery Bridge Signed 0.91.0",
          "published_at": "2026-11-26T12:09:07Z",
          "created_at": "2026-11-26T12:02:21Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.91.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.91.0-signed.apk",
              "size": 9047292,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.91.0-signed/GalleryBridge-v0.91.0-signed.apk"
            }
          ]
        },
        {
          "id": 459335341,
          "tag_name": "v0.90.0-signed",
          "name": "Gallery Bridge Signed 0.90.0",
          "published_at": "2026-11-26T11:42:05Z",
          "created_at": "2026-11-26T11:35:13Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.90.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.90.0-signed.apk",
              "size": 9047297,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.90.0-signed/GalleryBridge-v0.90.0-signed.apk"
            }
          ]
        },
        {
          "id": 459033573,
          "tag_name": "v0.89.0-signed",
          "name": "Gallery Bridge Signed 0.89.0",
          "published_at": "2026-11-26T06:22:52Z",
          "created_at": "2026-11-26T06:15:33Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.89.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.89.0-signed.apk",
              "size": 9047298,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.89.0-signed/GalleryBridge-v0.89.0-signed.apk"
            }
          ]
        },
        {
          "id": 459026254,
          "tag_name": "v0.88.0-signed",
          "name": "Gallery Bridge Signed 0.88.0",
          "published_at": "2026-11-26T06:11:54Z",
          "created_at": "2026-11-26T06:04:51Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.88.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.88.0-signed.apk",
              "size": 9030896,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.88.0-signed/GalleryBridge-v0.88.0-signed.apk"
            }
          ]
        },
        {
          "id": 457703980,
          "tag_name": "v0.87.0-signed",
          "name": "Gallery Bridge Signed 0.87.0",
          "published_at": "2026-11-25T05:49:10Z",
          "created_at": "2026-11-25T04:46:37Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.87.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.87.0-signed.apk",
              "size": 9030913,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.87.0-signed/GalleryBridge-v0.87.0-signed.apk"
            }
          ]
        },
        {
          "id": 457665700,
          "tag_name": "v0.86.0-signed",
          "name": "Gallery Bridge Signed 0.86.0",
          "published_at": "2026-11-25T04:49:46Z",
          "created_at": "2026-11-25T04:43:41Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.86.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.86.0-signed.apk",
              "size": 9030903,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.86.0-signed/GalleryBridge-v0.86.0-signed.apk"
            }
          ]
        },
        {
          "id": 456561902,
          "tag_name": "v0.85.0-signed",
          "name": "Gallery Bridge Signed 0.85.0",
          "published_at": "2026-11-24T09:48:40Z",
          "created_at": "2026-11-24T09:41:49Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.85.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.85.0-signed.apk",
              "size": 9030913,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.85.0-signed/GalleryBridge-v0.85.0-signed.apk"
            }
          ]
        },
        {
          "id": 456420766,
          "tag_name": "v0.84.0-signed",
          "name": "Gallery Bridge Signed 0.84.0",
          "published_at": "2026-11-24T07:18:18Z",
          "created_at": "2026-11-24T07:10:57Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.84.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.84.0-signed.apk",
              "size": 9030905,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.84.0-signed/GalleryBridge-v0.84.0-signed.apk"
            }
          ]
        },
        {
          "id": 456406151,
          "tag_name": "v0.83.0-signed",
          "name": "Gallery Bridge Signed 0.83.0",
          "published_at": "2026-11-24T06:59:49Z",
          "created_at": "2026-11-24T06:52:19Z",
          "prerelease": true,
          "draft": false,
          "body": "Проверенная подписанная APK GALLERY BRIDGE 0.83.0.",
          "assets": [
            {
              "name": "GalleryBridge-v0.83.0-signed.apk",
              "size": 9030911,
              "browser_download_url": "https://github.com/vrstk/GALLERY-BRIDGE/releases/download/v0.83.0-signed/GalleryBridge-v0.83.0-signed.apk"
            }
          ]
        }
      ]
    }
  }
};
