<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
    <img alt="SemShelf" src="docs/logo.svg" height="64">
  </picture>
</h1>

A website where students share study material. They upload notes, slides and past papers, and an admin approves them. After that anyone can search, preview and download them without an account. AI summaries are coming soon.

![Dashboard with a folder for each semester and the latest materials](docs/screenshots/dashboard.webp)

| Search | Material page | Profile, dark mode |
| --- | --- | --- |
| ![Search results filtered by semester](docs/screenshots/search.webp) | ![A material with its preview and ratings](docs/screenshots/material.webp) | ![Profile with charts of the student's uploads](docs/screenshots/profile.webp) |

The people and files in these screenshots are demo data.

## Features

- **Upload** PDF, PowerPoint, image and text files up to 20 MB, with a subject, semester and tags. An upload appears in the library once an admin approves it.
- **Search** by title, subject, tag or department, and filter by file type and semester.
- **Preview** PDFs and images in the browser, and download any file.
- **No account needed** to search, preview and download. Uploading, rating and bookmarks need one.
- **AI summaries** are coming soon. The backend can already write them with Google Gemini. To offer them on the website, set `AI_SUMMARIES_READY` to `true` in `Frontend/student-portal/src/utils/site.js`.
- **Ratings** from 1 to 5 stars, and bookmarks saved in the browser.
- **Live notifications** the moment one of your uploads is approved, rejected or rated. Admins hear of every new upload and open its review from there. Ratings are anonymous.
- **Profile** with charts of your own uploads, downloads and average rating.
- **Admin page** to check each file and approve or reject uploads, one at a time or several at once. It also shows library numbers and the registered users.
- Light and dark mode, phone to desktop layouts, and a Ctrl/Cmd + K menu.

## Built with

| Part | Technology |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS, React Query, Framer Motion, Lightswind UI |
| Backend | Java 17, Spring Boot 3.2, Spring Security with JWT, Spring Data JPA |
| Database | MySQL 8 |
| AI and text extraction | Google Gemini, Apache Tika, Tesseract and OpenCV |

## Run it on your computer

You need:

- Java 17 or newer
- Node.js 20.19 or newer, or 22.12 or newer
- MySQL 8
- Optional: a [Gemini API key](https://aistudio.google.com/apikey) for AI summaries
- Optional: [Tesseract](https://tesseract-ocr.github.io/tessdoc/Installation.html) to summarise images on macOS or Linux. On Windows it comes with the backend.

### 1. Get the code and create the database

```bash
git clone https://github.com/Rahul2-5/StudentSharingPortalProject.git
cd StudentSharingPortalProject
```

In MySQL, run:

```sql
CREATE DATABASE student_portal;
```

The tables are created when the backend starts.

### 2. Add your settings

Create `Backend/StudentSharingPortal/application-local.properties`. Git ignores this file, so your passwords stay on your computer.

```properties
spring.datasource.username=root
spring.datasource.password=your-mysql-password

# Any random text of at least 32 characters
jwt.secret=replace-this-with-your-own-long-random-text

# Optional, for AI summaries
gemini.api.key=your-gemini-api-key
```

### 3. Start the backend

```bash
cd Backend/StudentSharingPortal
./mvnw spring-boot:run
```

On Windows, use `mvnw.cmd spring-boot:run`. The API runs on http://localhost:8080.

The first start creates an admin account and prints its login in the console. Use it to approve uploads.

### 4. Start the frontend

In a second terminal, from the project folder:

```bash
cd Frontend/student-portal
npm install
npm run dev
```

Open http://localhost:5173. The backend only accepts requests from ports 5173 and 3000, so keep one of those free.

### Updating an older database

If your database is from before the "Other" file type was added, run this once and restart the backend:

```sql
ALTER TABLE student_portal.study_materials
  MODIFY category ENUM('PDF','IMAGE','PPT','OTHER') NOT NULL;
```

## API

Send the token from login as `Authorization: Bearer <token>`.

| Method | Path | Who | What it does |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Anyone | Create a student account |
| POST | `/api/auth/login` | Anyone | Log in and get a token |
| GET | `/api/materials` | Anyone | List approved materials. Filters: `keyword`, `semester`, `category` |
| GET | `/api/materials/{id}` | Anyone* | One material |
| GET | `/api/materials/preview/{id}` | Anyone* | Show the file in the browser |
| GET | `/api/materials/download/{id}` | Anyone* | Download the file |
| GET | `/api/materials/my` | Logged in | Your own uploads |
| POST | `/api/materials/upload` | Logged in | Upload a file with its details |
| POST | `/api/materials/{id}/rate?score=1` | Logged in | Rate from 1 to 5 |
| POST | `/api/materials/{id}/summarize` | Logged in | Get the AI summary. `regenerate=true` is for the uploader or an admin |
| DELETE | `/api/materials/{id}` | Uploader or admin | Delete a material |
| GET | `/api/notifications` | Logged in | Your latest 100 notifications, newest first |
| GET | `/api/notifications/live` | Logged in | Stays open and sends `changed` whenever that list has changed (Server-Sent Events) |
| PUT | `/api/notifications/{id}/read` | Logged in | Mark one of yours as read |
| PUT | `/api/notifications/read?upTo={id}` | Logged in | Mark yours as read up to and including this one |
| DELETE | `/api/notifications/{id}` | Logged in | Delete one of yours |
| PUT | `/api/users/me` | Logged in | Update your profile |
| PUT | `/api/users/me/password` | Logged in | Change your password |
| GET | `/api/admin/materials` | Admin | All uploads of every status, newest first |
| GET | `/api/admin/materials/pending` | Admin | Uploads waiting for approval |
| PUT | `/api/admin/materials/{id}/status?status=APPROVED` | Admin | Set `APPROVED`, `REJECTED` or `PENDING` |
| GET | `/api/admin/materials/users` | Admin | List the users |

\* Until an upload is approved, only its uploader and admins can open it. Everyone else gets a 404.

## Project structure

The folders, the Java package and the database still have the project's first name, Student Sharing Portal.

```
Backend/StudentSharingPortal/     Spring Boot API
  src/main/java/.../Controller    API endpoints
  src/main/java/.../Services      Uploads, summaries, users
  src/main/java/.../Config        Security, CORS, first admin account
  tessdata/                       Language data for reading images
Frontend/student-portal/          React app
  src/pages                       One file per page
  src/components                  Shared UI, with Lightswind parts in lightswind/
  src/api/axios.js                Connection to the backend
```

## Tests

```bash
cd Backend/StudentSharingPortal
./mvnw test
```

The tests need MySQL running, and Tesseract on macOS or Linux. The frontend has no tests yet. Check it with `npm run lint` and `npm run build`.

## Known limits

- Notifications cover what happened since that feature was added, not earlier uploads, approvals and ratings. They show up on open pages, not as an e-mail or on a locked phone.
- Scanned PDFs can't be summarised, because text is only read from images and from PDFs that contain real text.
- Images need clear, readable text to be summarised. A diagram with only a few labels may not work.
- Bookmarks and recent downloads are saved in the browser, so they don't follow you to another device.

## Before putting it online

Change the default admin password, and set your own `jwt.secret` and database password. The defaults in this repository are public. The addresses `localhost:8080` in `src/api/axios.js` and `localhost:5173` in `CorsConfig.java` also need to change.

Run only one copy of the backend. It keeps the connections for live notifications in memory, so a second copy wouldn't know of them.

## Contact

[GitHub](https://github.com/Rahul2-5) · [LinkedIn](https://www.linkedin.com/in/rahul-temkar/) · [X](https://x.com/RahulT_25) · [rahultemkar61@gmail.com](mailto:rahultemkar61@gmail.com)
