from flask import Flask, jsonify, request, session, g
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from database import init_db, get_db
from functools import wraps
from decimal import Decimal, InvalidOperation
from datetime import date
import os
import re
import secrets
import uuid

app = Flask(__name__)

app.secret_key = os.environ.get("SECRET_KEY") or secrets.token_hex(32)

app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=os.environ.get("COOKIE_SECURE") == "1",
    MAX_CONTENT_LENGTH=1024 * 1024
)

CORS(app, origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173"
], supports_credentials=True)

init_db()


# Database Connection

def db():
    if "database" not in g:
        g.database = get_db()
    return g.database


@app.teardown_appcontext
def close_database(error):
    conn = g.pop("database", None)

    if conn is not None:
        conn.close()


# Input Validation

class InputError(Exception):
    pass


@app.errorhandler(InputError)
def handle_input_error(error):
    return jsonify({"message": str(error)}), 400


@app.before_request
def validate_request():
    if request.path.startswith("/api/") and request.method in [
        "POST", "PUT", "DELETE"
    ]:
        if not isinstance(request.get_json(silent=True), dict):
            return jsonify({"message": "Invalid JSON request"}), 400


def clean_text(value, field, limit=100):
    if not isinstance(value, str):
        raise InputError(f"Invalid {field}")

    value = value.strip()

    if not value or len(value) > limit:
        raise InputError(f"Invalid {field}")

    return value


def validate_month(value):
    if not isinstance(value, str) or not re.fullmatch(
        r"\d{4}-(0[1-9]|1[0-2])", value
    ):
        raise InputError("Invalid month")

    return value


def validate_date(value):
    try:
        if not isinstance(value, str):
            raise ValueError()

        parsed = date.fromisoformat(value)

        if parsed.isoformat() != value:
            raise ValueError()

        return value

    except ValueError:
        raise InputError("Invalid date")


def to_paise(value):
    try:
        amount = Decimal(str(value))

        if (
            not amount.is_finite()
            or amount < 0
            or amount > 1000000000
        ):
            raise InputError("Invalid amount")

        paise = amount * 100

        if paise != paise.to_integral_value():
            raise InputError("Maximum two decimal places allowed")

        return int(paise)

    except (InvalidOperation, ValueError):
        raise InputError("Invalid amount")


# Authentication Protection

def login_required(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        if "user_id" not in session:
            return jsonify({
                "message": "Please login first"
            }), 401

        return function(*args, **kwargs)

    return wrapper


# Health API

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Expense Management Backend is running"
    })


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "success",
        "message": "Backend API is working"
    })


# Registration API

@app.route("/api/register", methods=["POST"])
def register():

    data = request.get_json()

    email = data.get("email", "")
    password = data.get("password", "")

    if not isinstance(email, str) or not isinstance(password, str):
        raise InputError("Invalid email or password")

    email = email.strip().lower()

    if len(email) > 254 or not re.fullmatch(
        r"[^@\s]+@[^@\s]+\.[^@\s]+", email
    ):
        raise InputError("Enter a valid email address")

    if len(password) < 8 or len(password) > 128:
        raise InputError("Password must contain 8 to 128 characters")

    password_hash = generate_password_hash(password)

    conn = db()

    cursor = conn.execute(
        """
        INSERT INTO users (email, password_hash)
        VALUES (?, ?)
        ON CONFLICT(email) DO NOTHING
        """,
        (email, password_hash)
    )

    conn.commit()

    if cursor.rowcount == 0:
        return jsonify({
            "message": "Email already registered"
        }), 409

    return jsonify({
        "message": "Account created successfully"
    }), 201


# Login API

@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json()

    email = data.get("email", "")
    password = data.get("password", "")

    if not isinstance(email, str) or not isinstance(password, str):
        raise InputError("Invalid input")

    email = email.strip().lower()

    if not email or not password or len(password) > 128:
        return jsonify({
            "message": "Invalid email or password"
        }), 401

    conn = db()

    user = conn.execute(
        "SELECT * FROM users WHERE email = ?",
        (email,)
    ).fetchone()

    if user is None or not check_password_hash(
        user["password_hash"], password
    ):
        return jsonify({
            "message": "Invalid email or password"
        }), 401

    session.clear()
    session["user_id"] = user["id"]

    profile = conn.execute(
        "SELECT * FROM profiles WHERE user_id = ?",
        (user["id"],)
    ).fetchone()

    return jsonify({
        "message": "Login successful",
        "hasProfile": profile is not None
    })


# Session API

@app.route("/api/session", methods=["GET"])
@login_required
def check_session():

    return jsonify({
        "authenticated": True
    })


# Profile and Monthly Budget API

@app.route("/api/profile", methods=["PUT"])
@login_required
def save_profile():

    data = request.get_json()

    name = clean_text(data.get("name"), "name")
    place = clean_text(data.get("place"), "place")
    month = validate_month(data.get("month"))

    income = to_paise(data.get("salary"))
    target = to_paise(data.get("savings"))

    if target > income:
        raise InputError("Savings target cannot exceed income")

    user_id = session["user_id"]

    conn = db()

    conn.execute(
        """
        INSERT INTO profiles (user_id, name, place)
        VALUES (?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET
            name = excluded.name,
            place = excluded.place
        """,
        (user_id, name, place)
    )

    conn.execute(
        """
        INSERT INTO monthly_budgets
        (user_id, month, income, savings_target)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(user_id, month) DO UPDATE SET
            income = excluded.income,
            savings_target = excluded.savings_target
        """,
        (user_id, month, income, target)
    )

    conn.commit()

    return jsonify({
        "message": "Profile saved successfully"
    })


# Retrieve All User Data

@app.route("/api/data", methods=["GET"])
@login_required
def get_user_data():

    user_id = session["user_id"]

    conn = db()

    profile = conn.execute(
        "SELECT name, place FROM profiles WHERE user_id = ?",
        (user_id,)
    ).fetchone()

    expense_rows = conn.execute(
        """
        SELECT id, name, amount, date, category
        FROM expenses
        WHERE user_id = ?
        ORDER BY date DESC
        """,
        (user_id,)
    ).fetchall()

    budget_rows = conn.execute(
        """
        SELECT * FROM monthly_budgets
        WHERE user_id = ?
        """,
        (user_id,)
    ).fetchall()

    expenses = [
        {
            "id": row["id"],
            "name": row["name"],
            "amount": row["amount"] / 100,
            "date": row["date"],
            "category": row["category"]
        }
        for row in expense_rows
    ]

    monthly_budgets = {
        row["month"]: {
            "income": row["income"] / 100,
            "target": row["savings_target"] / 100
        }
        for row in budget_rows
    }

    monthly_savings = {
        row["month"]: row["actual_savings"] / 100
        for row in budget_rows
    }

    return jsonify({
        "profile": dict(profile) if profile else None,
        "expenses": expenses,
        "monthlyBudgets": monthly_budgets,
        "monthlySavings": monthly_savings
    })


# Expense Validation

def validate_expense(data):

    name = clean_text(data.get("name"), "expense name")
    amount = to_paise(data.get("amount"))
    expense_date = validate_date(data.get("date"))
    category = clean_text(data.get("category"), "category")

    if amount <= 0:
        raise InputError("Expense amount must be greater than zero")

    categories = [
        "Food", "Rent", "Travel", "Shopping",
        "Bills", "Health", "Entertainment", "Other"
    ]

    if category not in categories:
        raise InputError("Invalid category")

    return name, amount, expense_date, category


# Add Expense API

@app.route("/api/expenses", methods=["POST"])
@login_required
def add_expense():

    data = request.get_json()

    name, amount, expense_date, category = validate_expense(data)

    expense_id = str(uuid.uuid4())

    conn = db()

    conn.execute(
        """
        INSERT INTO expenses
        (id, user_id, name, amount, date, category)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            expense_id,
            session["user_id"],
            name,
            amount,
            expense_date,
            category
        )
    )

    conn.commit()

    return jsonify({
        "message": "Expense added successfully",
        "expense": {
            "id": expense_id,
            "name": name,
            "amount": amount / 100,
            "date": expense_date,
            "category": category
        }
    }), 201


# Edit Expense API

@app.route("/api/expenses/<expense_id>", methods=["PUT"])
@login_required
def edit_expense(expense_id):

    data = request.get_json()

    name, amount, expense_date, category = validate_expense(data)

    conn = db()

    cursor = conn.execute(
        """
        UPDATE expenses
        SET name = ?, amount = ?, date = ?, category = ?
        WHERE id = ? AND user_id = ?
        """,
        (
            name,
            amount,
            expense_date,
            category,
            expense_id,
            session["user_id"]
        )
    )

    conn.commit()

    if cursor.rowcount == 0:
        return jsonify({
            "message": "Expense not found"
        }), 404

    return jsonify({
        "message": "Expense updated successfully"
    })


# Delete Expense API

@app.route("/api/expenses/<expense_id>", methods=["DELETE"])
@login_required
def delete_expense(expense_id):

    conn = db()

    cursor = conn.execute(
        """
        DELETE FROM expenses
        WHERE id = ? AND user_id = ?
        """,
        (expense_id, session["user_id"])
    )

    conn.commit()

    if cursor.rowcount == 0:
        return jsonify({
            "message": "Expense not found"
        }), 404

    return jsonify({
        "message": "Expense deleted successfully"
    })


# Savings API

@app.route("/api/savings", methods=["PUT"])
@login_required
def update_savings():

    data = request.get_json()

    month = validate_month(data.get("month"))
    amount = to_paise(data.get("amount"))

    user_id = session["user_id"]

    conn = db()

    conn.execute("BEGIN IMMEDIATE")

    budget = conn.execute(
        """
        SELECT income FROM monthly_budgets
        WHERE user_id = ? AND month = ?
        """,
        (user_id, month)
    ).fetchone()

    if budget is None:
        raise InputError("Set your monthly income first")

    result = conn.execute(
        """
        SELECT COALESCE(SUM(amount), 0) AS total
        FROM expenses
        WHERE user_id = ? AND substr(date, 1, 7) = ?
        """,
        (user_id, month)
    ).fetchone()

    remaining = budget["income"] - result["total"]

    if amount > max(0, remaining):
        raise InputError("Savings cannot exceed remaining money")

    conn.execute(
        """
        UPDATE monthly_budgets
        SET actual_savings = ?
        WHERE user_id = ? AND month = ?
        """,
        (amount, user_id, month)
    )

    conn.commit()

    return jsonify({
        "message": "Savings updated successfully"
    })


# Change Password API

@app.route("/api/password", methods=["PUT"])
@login_required
def change_password():

    data = request.get_json()

    current_password = data.get("currentPassword", "")
    new_password = data.get("newPassword", "")

    if not isinstance(current_password, str) or not isinstance(new_password, str):
        raise InputError("Invalid password")

    if len(new_password) < 8 or len(new_password) > 128:
        raise InputError("New password must contain 8 to 128 characters")

    if len(current_password) > 128:
        raise InputError("Invalid current password")

    if current_password == new_password:
        raise InputError("Choose a different password")

    conn = db()

    user = conn.execute(
        "SELECT * FROM users WHERE id = ?",
        (session["user_id"],)
    ).fetchone()

    if user is None or not check_password_hash(
        user["password_hash"], current_password
    ):
        return jsonify({
            "message": "Current password is incorrect"
        }), 401

    conn.execute(
        """
        UPDATE users SET password_hash = ?
        WHERE id = ?
        """,
        (
            generate_password_hash(new_password),
            session["user_id"]
        )
    )

    conn.commit()

    return jsonify({
        "message": "Password updated successfully"
    })


# Logout API

@app.route("/api/logout", methods=["POST"])
def logout():

    session.clear()

    return jsonify({
        "message": "Logged out successfully"
    })


# Run Server

if __name__ == "__main__":
    app.run(debug=True, port=5000)