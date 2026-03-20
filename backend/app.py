from flask import Flask, request, jsonify
from sqlite3 import Row
import sqlite3
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
DATABASE = "sitin_system.db"


def get_db():
    return sqlite3.connect(DATABASE)


# REGISTER
@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()

    firstName = data["firstName"]
    middleName = data["middleName"]
    lastName = data["lastName"]
    email = data["email"]
    address = data["address"]
    idNum = data["idNum"]
    course = data["course"]
    level = data["level"]
    password = data["password"]

    conn = get_db()
    cursor = conn.cursor()

    try:
        cursor.execute("""
        INSERT INTO accounts 
        (first_name, middle_name, last_name, email, address, id_num, course, level, password, role)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (firstName, middleName, lastName, email, address, idNum, course, level, password, 'student'))

        conn.commit()
        return jsonify({"message": "User registered successfully"}), 201

    except sqlite3.IntegrityError:
        return jsonify({"error": "Email already exists"}), 400

    finally:
        conn.close()


# LOGIN
@app.route("/login", methods=["POST"])
def login():
    data = request.json

    email = data["email"]
    password = data["password"]

    conn = get_db()
    conn.row_factory = Row
    cursor = conn.cursor()

    cursor.execute("""
        SELECT * FROM accounts
        WHERE email = ? AND password = ?
    """, (email, password))

    user = cursor.fetchone()
    conn.close()

    if user:
        user_dict = dict(user)
        return jsonify({"message": "Login successful", "success" : True, "role" : user_dict['role']})
    else:
        return jsonify({"error": "Invalid email or password", "success" : False}), 401


#GET ACCOUNT INFO
@app.route('/getaccinfo', methods=['POST'])
def get_acc_info():
    data = request.get_json()
    if not data:
        print('what')
        return jsonify({"error": "Invalid request"}), 400

    email = data.get("email")
    password = data.get("password")

    conn = get_db()
    conn.row_factory = Row
    cursor = conn.cursor()

    cursor.execute("""
        SELECT * FROM accounts
        WHERE email = ? AND password = ?
    """, (email, password))

    user = cursor.fetchone()
    conn.close()

    if user:
        return jsonify(dict(user))  # <-- convert Row to dictionary
    else:
        return jsonify({"error": "Invalid credentials"}), 401


if __name__ == "__main__":
    app.run(debug=True)