# Student Registration (Flask + PostgreSQL)

A small Flask app to list, add and delete students, stored in PostgreSQL.

## Project layout

```
app.py              Flask routes and database code
requirements.txt    Python packages
templates/          Jinja2 HTML templates
static/css/         Stylesheet
database/           SQL schema and sample data
index.html          Static preview (runs in the browser with localStorage)
```

## How to run locally

1. Create a PostgreSQL database, for example:

   ```sql
   CREATE DATABASE student_registration;
   ```

2. Create and activate a virtual environment, then install packages:

   ```bash
   python -m venv venv
   source venv/bin/activate        # Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. Set the environment variables (replace the values with yours):

   ```bash
   export DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/student_registration"
   export SECRET_KEY="change-me"
   ```

   On Windows PowerShell use `$env:DATABASE_URL="..."`.

4. (Optional) Load sample data:

   ```bash
   psql "$DATABASE_URL" -f database/schema.sql
   psql "$DATABASE_URL" -f database/seed.sql
   ```

5. Start the app:

   ```bash
   python app.py
   ```

   Open http://127.0.0.1:5000 in your browser.

The table is also created automatically when the app starts, so step 4 is optional.

## Preview

The `index.html` file is a static version of the same screens. It saves data in your browser's localStorage, so it works without Python or PostgreSQL.
