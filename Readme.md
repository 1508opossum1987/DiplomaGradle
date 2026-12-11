# **Инфоцентр предприятия**

Информационная система для мониторинга и управления показателями предприятия. 
Система объединяет данные по блокам (Безопасность, Качество, Производство, Экономика, 
Корпоративная культура) в единый дашборд с графиками, фильтрацией и разграничением прав доступа по ролям.


## Возможности

1. Дашборд с цветовой индикацией блоков и спарклайнами по показателям.
2. Просмотр показателей: план/факт за выбранный месяц, инфографика (столбцы, линии, тренд) с настраиваемым 
отображением.
3. Админ-панель: управление пользователями, блоками, показателями и значениями (CRUD).
4. Разграничение доступа: ADMIN, DIRECTOR, ECONOMIST, ZAM_BD, ZAM_OPER, ZAM_HR, HEALTH_ENG, SAFETY_ENG, 
5. NORM_ENG, USER. Роли определяют, какие блоки видит пользователь и какие показатели может редактировать.
6. Логирование действий в БД и файл (logs/audit.log).
7. Генерация тестовых данных для вагонов и метрик (ADMIN). 
8. Настройка цветов — персональные цвета плана/факта для блоков (хранятся в браузере).


## Стек

### Компонент	            Технология

    Backend	                Spring Boot 4.1.2, Java 25 (loom-ea)
    Сборка	                Gradle (Kotlin DSL)
    БД	                    PostgreSQL 18 (Docker)
    Миграции	            Flyway (V1–V12)
    Безопасность	        Spring Security 7
    Серверный фронт	        Thymeleaf, Bootstrap 5.3.3
    API	                    REST (JSON)
    Клиентский фронт	    React, Vite, React Router DOM, Axios
    Графики	                Recharts
    Тесты	                JUnit 5, Mockito, Spring Boot Test
    Документация	        Docker Compose, Dockerfile


## Требования

* JDK 25 (loom-ea)
* Gradle 9+ (через wrapper)
* Node.js 20+ и npm
* Docker Desktop (4.102.0 или новее)
* PostgreSQL 18 (в Docker)


## Структура проекта

DiplomaGradle/
├── src/main/java/                  # Spring Boot backend
│   ├── org/example/diplomagradle/
│   │   ├── api/                    # REST-контроллеры
│   │   ├── datamodel/              # Сущности и репозитории
│   │   ├── security/               # AccessChecker, SecurityConfig
│   │   └── service/                # Бизнес-логика
│   └── resources/
│       ├── db/migration/           # Flyway-миграции
│       └── templates/              # Thymeleaf-шаблоны
├── diploma-frontend/               # React + Vite SPA
│   ├── src/api/                    # axios-инстанс, API-функции
│   ├── src/components/             # MetricChart, Sparkline, формы
│   ├── src/context/                # AuthContext, ColorSettingsContext
│   ├── src/pages/                  # Dashboard, BlockPage, MetricPage, admin/*
│   ├── src/styles/                 # CSS
│   └── vite.config.js              # Proxy на бэкенд
├── build.gradle.kts
├── docker-compose.yml
├── Dockerfile
└── README.md


## Запуск локально

### 1. База данных

   `bash`
   docker run -d --name info-center-db \
   -e POSTGRES_PASSWORD=postgres \
   -e POSTGRES_DB=info_center_db \
   -p 5433:5432 \
   postgres:18
   Создать тестовую БД (один раз):

   `bash`
   docker exec -it info-center-db psql -U postgres -c "CREATE DATABASE info_center_test_db;"

   

### 2. Backend

   Настрой ~/.gradle/gradle.properties:

   properties
   через переменную окружения DB_PASSWORD.

   Запуск:

   `bash`
   ./gradlew bootRun
   Backend будет доступен на http://localhost:8080. Flyway применит миграции V1–V12 при старте.

   `bash`
   docker compose up --build -d - запуск MVC


### 3. Frontend

   `bash`
   cd diploma-frontend
   npm install
   npm run dev
   Frontend будет доступен на http://localhost:5173. Vite проксирует /api, /login, /logout 
   на http://localhost:8080.

   `bash`
   docker compose -f docker-compose.full.yml up --build -d - запуск full
   доступен на http://localhost


### 4. Тестовые учётные записи

   Логин	   Пароль	   Роль
   admin	   admin	   ADMIN
   director	   director	   DIRECTOR
   economist   economist   ECONOMIST
   zam_bd	   zam_bd	   ZAM_BD
   zam_oper	   zam_oper	   ZAM_OPER
   zam_hr	   zam_hr	   ZAM_HR
   health_eng  health_eng  HEALTH_ENG
   safety_eng  safety_eng  SAFETY_ENG
   norm_eng	   norm_eng	   NORM_ENG
   user	       user	       USER

   Пароли в V8__create_users_and_roles.sql захешированы BCrypt. 
   Если пароль не подходит — проверь, что миграция применилась.


## Запуск в Docker

`bash`
docker compose up --build -d

#### После сборки:

Frontend — http://localhost (nginx, порт 80)
Backend — http://localhost:8080
PostgreSQL — внутри Docker-сети, порт 5432 (проброшен как 5433 на хост)

#### Остановить:

`bash`
docker compose down

#### Удалить данные (БД):

`bash`
docker compose down -v


## API (основные эндпоинты)

### Аутентификация

POST /login — вход (form-urlencoded: username, password).
POST /logout — выход.
GET /api/user/me — текущий пользователь (username, name, role).

### Блоки

GET /api/block — список доступных блоков.
GET /api/block/id/{id} — блок по id.
POST /api/block — создание (ADMIN).
DELETE /api/block/{id} — удаление (ADMIN).

### Показатели

GET /api/metric — список доступных показателей.
GET /api/metric/id/{id} — показатель по id.
POST /api/metric — создание (ADMIN).
PATCH /api/metric/name/by-id/{id}?newName=... — переименование (ADMIN).
PATCH /api/metric/unit/by-id/{id}?newUnit=... — смена единицы (ADMIN).
PATCH /api/metric/min-max/by-id/{id}?minValue=...&maxValue=... — границы (ADMIN).
DELETE /api/metric/{id} — удаление (ADMIN).

### Значения метрик

GET /api/metric-value/metric-id/{idMetric} — значения по показателю.
POST /api/metric-value — создание (ADMIN или по canEditByMetricId).
PATCH /api/metric-value/metric-value-id/{id}?year=...&month=...&newPlan=...&newFact=... — обновление.
DELETE /api/metric-value/{valueId} — удаление одного значения (ADMIN).

### Пользователи

GET /api/user — список (ADMIN).
POST /api/user — создание (ADMIN).
PATCH /api/user/username/{username}/enabled — бан/разбан (ADMIN).
PUT /api/user/username/{username} — редактирование (ADMIN).
DELETE /api/user/username/{username} — удаление (ADMIN).

### Генерация тестовых данных

POST /api/wagon/generate?year=...&month=... — генерация вагонов за месяц (ADMIN).
POST /api/wagon/calculate?year=...&month=... — пересчёт расчётных показателей (ADMIN).
POST /api/metric-test-data/generate?year=...&month=... — генерация ручных показателей (ADMIN).

### Аудит

GET /api/audit — журнал действий (ADMIN).


## Тесты

`bash`
./gradlew test
Или из IntelliJ — запуск MetricServiceTest (юнит) и BlockServiceTest (интеграционный).

### Требования для тестов:

Запущенный info-center-db.
БД info_center_test_db.
DB_PASSWORD в окружении или dbPassword в ~/.gradle/gradle.properties.


## Особенности

* Динамическая фильтрация блоков и метрик по правам роли (через AccessChecker).
* Оптимистичный UI: кнопки редактирования видны всем, права проверяются на бэкенде (403 → сообщение).
* Партиционирование t_wagon по месяцам (Flyway V5).
* Цветовая схема блоков: красный (Безопасность), синий (Качество), жёлтый (Производство), зелёный (Экономика), голубой (Корпоративная культура), серый (остальные).
* Кастомная легенда графиков с пунктиром для линии тренда.
* Настройка цветов — на странице /settings, применяется на лету, хранится в localStorage.


## Автор

Крохмаль А.А. группа СПУ421

## Лицензия

Free
https://github.com/1508opossum1987/DiplomaGradle.git