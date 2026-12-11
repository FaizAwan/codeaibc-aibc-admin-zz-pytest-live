import os
from flask import Flask, render_template, request, redirect, url_for, flash
import psycopg
from psycopg.rows import dict_row

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "dev-secret-change-me")

DATABASE_URL = os.environ.get("DATABASE_URL", "")


def get_connection():
    """Open a new PostgreSQL connection using the DATABASE_URL environment variable."""
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL is not set. See README.md for setup.")
    return psycopg.connect(DATABASE_URL, row_factory=dict_row)


def init_db():
    """Create the students table if it does not exist yet."""
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS students (
                    id SERIAL PRIMARY KEY,
                    full_name VARCHAR(120) NOT NULL,
                    email VARCHAR(160) NOT NULL UNIQUE,
                    course VARCHAR(120) NOT NULL,
                    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
        conn.commit()


@app.route("/")
def index():
    """List all registered students."""
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT id, full_name, email, course, created_at "
                "FROM students ORDER BY created_at DESC"
            )
            students = cur.fetchall()
    return render_template("index.html", students=students)


@app.route("/students/new", methods=["GET", "POST"])
def add_student():
    """Show the registration form (GET) or save a new student (POST)."""
    if request.method == "POST":
        full_name = request.form.get("full_name", "").strip()
        email = request.form.get("email", "").strip().lower()
        course = request.form.get("course", "").strip()

        errors = []
        if not full_name:
            errors.append("Full name is required.")
        if not email or "@" not in email:
            errors.append("A valid email is required.")
        if not course:
            errors.append("Course is required.")

        if errors:
            for error in errors:
                flash(error, "error")
            return render_template(
                "add.html",
                form={"full_name": full_name, "email": email, "course": course},
            )

        try:
            with get_connection() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        "INSERT INTO students (full_name, email, course) "
                        "VALUES (%s, %s, %s)",
                        (full_name, email, course),
                    )
                conn.commit()
        except psycopg.errors.UniqueViolation:
            flash("A student with this email already exists.", "error")
            return render_template(
                "add.html",
                form={"full_name": full_name, "email": email, "course": course},
            )

        flash("Student registered successfully.", "success")
        return redirect(url_for("index"))

    return render_template("add.html", form={"full_name": "", "email": "", "course": ""})


@app.route("/students/<int:student_id>/delete", methods=["POST"])
def delete_student(student_id):
    """Delete a student by id."""
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM students WHERE id = %s", (student_id,))
        conn.commit()
    flash("Student deleted.", "success")
    return redirect(url_for("index"))


# Create the table when the app starts (safe to run repeatedly).
if DATABASE_URL:
    init_db()


if __name__ == "__main__":
    app.run(debug=True)
