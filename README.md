# Full-Stack CRUD Application (Spring Boot + React + MySQL)

## Prerequisites
- Java 17+
- Node.js 18+
- MySQL Server 8+
- Maven

## 1. Database Setup
1.  **[ENV REQUIRED]** Ensure MySQL is running on `localhost:3306`.
2.  Login to MySQL: `mysql -u root -p`
3.  Enter password: `Bittu1302`
4.  Run: `CREATE DATABASE IF NOT EXISTS crud_app;` (or use `setup.sql`).

## 2. Backend Setup
1.  Navigate to `backend/`.
2.  **[ENV REQUIRED]** Configure Google OAuth2:
    - Go to [Google Cloud Console](https://console.cloud.google.com/).
    - Create a project.
    - Create OAuth 2.0 Client IDs (Web application).
    - Authorized Redirect URI: `http://localhost:8080/login/oauth2/code/google`.
    - Update `src/main/resources/application.properties`:
      - `spring.security.oauth2.client.registration.google.client-id=YOUR_ID`
      - `spring.security.oauth2.client.registration.google.client-secret=YOUR_SECRET`
3.  **[OPTIONAL]** Configure Gemini for AI-generated descriptions:
    - Export `GEMINI_API_KEY=YOUR_KEY`
    - Optionally export `GEMINI_MODEL=gemini-2.5-flash`
4.  Run: `mvn spring-boot:run`

## 3. Frontend Setup
1.  Navigate to `frontend/`.
2.  Run: `npm install`
3.  Run: `npm run dev`
4.  Open `http://localhost:5173`.

## 4. Usage
- **Registration**: Go to `/register`.
- **Login**: Go to `/login`.
- **Dashboard**: Create, Edit, Delete your items.
- **Admin**: Log in as an admin user to see all items (you can manually update a user's role in the database to `ADMIN`).

## 5. Common Errors & Fixes
### [ENV REQUIRED] MySQL Connection Refused
- **Fix**: Check if MySQL service is running. Ensure port `3306` is open.
- **Fix**: Verify password in `application.properties`.

### [ENV REQUIRED] OAuth Redirect URI Mismatch
- **Fix**: Ensure the redirect URI in Google Console is exactly `http://localhost:8080/login/oauth2/code/google`.

### [ENV REQUIRED] Port 8080 or 5173 Already in Use
- **Fix**: Change the port in `application.properties` (for backend) or `vite.config.js` (for frontend).

### JWT Secret Missing
- **Fix**: Ensure `app.jwt.secret` in `application.properties` is a long, base64-encoded string.

## 6. AI Features (Google Gemini)
The application uses the Gemini REST API to generate item descriptions.
- **Auto-generation**: When creating an item, leave the description empty to auto-generate it.
- **Manual generation**: Use the **✨ AI** button in the dashboard to generate a description before saving.
- **[ENV REQUIRED]** Gemini API Key:
  1. Get a key from [Google AI Studio](https://aistudio.google.com/).
  2. Set `GEMINI_API_KEY` before starting the backend, or update `app.ai.gemini.api-key` in `backend/src/main/resources/application.properties`.
  3. Optionally change `app.ai.gemini.model` if you want to use a different Gemini model.
