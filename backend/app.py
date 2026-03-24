from flask import Flask, request, jsonify
from sqlite3 import Row
import sqlite3
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token
from datetime import timedelta
import os

# ====== Upload folder inside static ======
UPLOAD_FOLDER = os.path.join("static", "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True, headers=["Content-Type", "Authorization"])

# JWT config
app.config["JWT_SECRET_KEY"] = "super-secret-key" 
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=1)
jwt = JWTManager(app)

DATABASE = "sitin_system.db"

def get_db():
    return sqlite3.connect(DATABASE)

# ================= REGISTER =================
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

        cursor.execute("SELECT * FROM accounts WHERE email = ?", (data['email'],))
        email_exists = cursor.fetchone()

        # Check if ID number exists
        cursor.execute("SELECT * FROM accounts WHERE id_num = ?", (data['idNum'],))
        id_exists = cursor.fetchone()

        if email_exists:
            return jsonify({"success": False, "message": "Error: This email is already registered!"}), 400

        if id_exists:
            return jsonify({"success": False, "message": "Error: This ID number already registered!"}), 400

        cursor.execute("""
            INSERT INTO accounts 
            (first_name, middle_name, last_name, email, address, id_num, course, level, password, role, sessions)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (firstName, middleName, lastName, email, address, idNum, course, level, password, 'student', 30))

        conn.commit()
        return jsonify({"message": "User registered successfully"}), 201
    except sqlite3.IntegrityError:
        return jsonify({"error": "Email already exists"}), 400
    finally:
        conn.close()

# ================= LOGIN =================
@app.route("/login", methods=["POST"])
def login():
    data = request.json
    id = data.get("id")
    password = data.get("password")

    conn = get_db()
    conn.row_factory = Row
    cursor = conn.cursor()

    cursor.execute("""
        SELECT * FROM accounts
        WHERE id_num = ? AND password = ?
    """, (id, password))

    user = cursor.fetchone()
    conn.close()

    if user:
        user_dict = dict(user)
        access_token = create_access_token(identity={"email": user_dict["email"], "role": user_dict["role"]})
        return jsonify({
            "message": "Login successful",
            "success": True,
            "role": user_dict["role"],
            "token": access_token,
            "user": user_dict
        })
    else:
        return jsonify({"error": "Invalid email or password", "success": False}), 401

# ================= GET ACCOUNT INFO =================
@app.route('/getaccinfo', methods=['POST'])
def get_acc_info():
    data = request.get_json()
    email = data.get('email')

    conn = get_db()
    conn.row_factory = Row
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM accounts WHERE email = ?", (email,))
    user = cursor.fetchone()
    conn.close()

    if user:
        return jsonify(dict(user))
    else:
        return jsonify({"error": "User not found"}), 404

# ================= UPDATE ACCOUNT INFO =================
@app.route('/updateaccinfo', methods=['POST'])
def update_acc_info():
    form = request.form
    email = form.get('email')

    required_fields = ['first_name','middle_name','last_name','address','id_num','course','level']
    if not all(form.get(field) for field in required_fields):
        return jsonify({'success': False, 'message': 'Missing required fields'}), 400

    # Handle photo upload
    photo = request.files.get('photo')
    photo_path = None
    if photo:
        filename = photo.filename
        save_path = os.path.join(UPLOAD_FOLDER, filename)
        photo.save(save_path)
        # store relative path for frontend
        photo_path = f"uploads/{filename}"

    try:
        conn = get_db()
        cursor = conn.cursor()
        if photo_path:
            cursor.execute("""
                UPDATE accounts
                SET first_name = ?, middle_name = ?, last_name = ?, address = ?, 
                    id_num = ?, course = ?, level = ?, photo_path = ?
                WHERE email = ?
            """, (
                form['first_name'],
                form['middle_name'],
                form['last_name'],
                form['address'],
                form['id_num'],
                form['course'],
                form['level'],
                photo_path,
                email
            ))
        else:
            cursor.execute("""
                UPDATE accounts
                SET first_name = ?, middle_name = ?, last_name = ?, address = ?, 
                    id_num = ?, course = ?, level = ?
                WHERE email = ?
            """, (
                form['first_name'],
                form['middle_name'],
                form['last_name'],
                form['address'],
                form['id_num'],
                form['course'],
                form['level'],
                email
            ))
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'message': 'Profile updated successfully'})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

# ================= RESET PASSWORD =================
@app.route('/resetpassword', methods=['POST'])
def reset_password():
    data = request.get_json()
    email = data.get("email")
    current_password = data.get("current_password")
    new_password = data.get("new_password")

    conn = get_db()
    conn.row_factory = Row
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM accounts WHERE email=? AND password=?", (email, current_password))
    user = cursor.fetchone()

    if not user:
        return jsonify({"success": False, "message": "Current password is incorrect"}), 400

    cursor.execute("UPDATE accounts SET password=? WHERE email=?", (new_password, email))
    conn.commit()
    conn.close()
    return jsonify({"success": True, "message": "Password updated successfully"})

# ================= GET ALL STUDENTS =================
@app.route('/api/getstudents', methods=['POST'])
def get_students():
    data = request.get_json()
    role = data.get('role')
    if role != 'admin':
        return jsonify({'message': 'Unauthorized access!'}), 400

    conn = get_db()
    conn.row_factory = Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM accounts WHERE role='student'")
    students = cursor.fetchall()
    conn.close()

    student_dict = [dict(row) for row in students]
    return jsonify({"students": student_dict})

# ================= SEARCH STUDENT =================
@app.route('/api/searchstudent', methods=['POST'])
def search_student():
    data = request.get_json()
    id_num = data.get('id_num')
    if not id_num:
        return jsonify({'message': 'ID number is required'}), 400

    conn = get_db()
    conn.row_factory = Row
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id_num, first_name, last_name, course, level, email, sessions
        FROM accounts
        WHERE id_num = ? AND role='student'
    """, (id_num,))
    student = cursor.fetchone()
    conn.close()

    if student:
        return jsonify(dict(student))
    else:
        return jsonify({'message': 'Student not found'}), 404

@app.route('/api/createsitin', methods=['POST'])
def create_sit_in():
    data = request.get_json()
    id_num = data.get("id_num")
    purpose = data.get("purpose")
    lab_room = data.get("lab_room")

    if not all([id_num, purpose, lab_room]):
        return jsonify({"success": False, "message": "Missing required fields"}), 400

    try:
        conn = get_db()
        cursor = conn.cursor()

        # Optional: check if student exists
        cursor.execute("SELECT * FROM accounts WHERE id_num = ?", (id_num,))
        student = cursor.fetchone()
        if not student:
            return jsonify({"success": False, "message": "Student not found"}), 404

        cursor.execute("""
            INSERT INTO sit_ins (id_num, purpose, lab_room, status)
            VALUES (?, ?, ?, ?)
        """, (id_num, purpose, lab_room, 'Active'))

        conn.commit()
        conn.close()
        return jsonify({"success": True, "message": "Sit-In created successfully"})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@app.route("/api/getsitins", methods=["GET"])
def get_sitins():
    try:
        conn = get_db()
        conn.row_factory = Row
        cursor = conn.cursor()

        cursor.execute("""
            SELECT s.sit_in_id, s.id_num, s.purpose, s.lab_room, s.status, s.created_at,
                   a.first_name, a.middle_name, a.last_name, a.course, a.level, a.sessions AS remaining_sessions
            FROM sit_ins s
            LEFT JOIN accounts a ON s.id_num = a.id_num
            WHERE s.status = 'Active'
            ORDER BY s.created_at DESC
        """)
        rows = cursor.fetchall()
        conn.close()

        # Convert rows to dicts
        sitins = [dict(row) for row in rows]

        # Return as object with array property
        return jsonify({"success": True, "sit_ins": sitins})
    except Exception as e:
        return jsonify({"success": False, "message": str(e), "sit_ins": []}), 500

@app.route("/api/endsitin/<int:sit_in_id>", methods=["PUT"])
def end_sit_in(sit_in_id):
    data = request.get_json()
    id_num = data.get("id_num")
    if not id_num:
        return jsonify({"success": False, "message": "Missing student ID"}), 400

    try:
        conn = get_db()
        cursor = conn.cursor()

        # Update sit-in status to "Ended"
        cursor.execute(
            "UPDATE sit_ins SET status = 'Ended' WHERE sit_in_id = ?",
            (sit_in_id,)
        )

        # Subtract 1 from remaining sessions in accounts table
        cursor.execute(
            "UPDATE accounts SET sessions = sessions - 1 WHERE id_num = ? AND sessions > 0",
            (id_num,)
        )

        conn.commit()
        conn.close()
        return jsonify({"success": True, "message": "Sit-In ended and session deducted"})
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
    
@app.route("/api/getsitinrecords", methods=["GET"])
def get_sitin_records():
    try:
        conn = get_db()
        conn.row_factory = Row
        cursor = conn.cursor()

        cursor.execute("""
            SELECT s.sit_in_id, s.id_num, s.purpose, s.lab_room,
                   s.status, s.created_at,
                   a.first_name, a.last_name, a.sessions
            FROM sit_ins s
            LEFT JOIN accounts a ON s.id_num = a.id_num
            ORDER BY s.created_at DESC
        """)

        rows = cursor.fetchall()
        conn.close()

        records = [dict(row) for row in rows]

        return jsonify({"records": records})
    except Exception as e:
        return jsonify({"records": [], "message": str(e)}), 500

@app.route("/api/sitin-purpose-stats", methods=["GET"])
def sitin_purpose_stats():
    try:
        conn = get_db()
        conn.row_factory = Row
        cursor = conn.cursor()

        # Single query for all totals
        cursor.execute("""
            SELECT
                (SELECT COUNT(id_num) FROM accounts WHERE role = 'student') AS num_of_students,
                (SELECT COUNT(sit_in_id) FROM sit_ins WHERE status = 'Active') AS active_sitins,
                (SELECT COUNT(sit_in_id) FROM sit_ins) AS total_sitins
        """)
        totals = cursor.fetchone()  # Row object

        # Pie chart data
        cursor.execute("""
            SELECT purpose, COUNT(*) as total
            FROM sit_ins
            GROUP BY purpose
        """)
        rows = cursor.fetchall()
        conn.close()

        pie_stats = [dict(row) for row in rows]

        return jsonify({
            "totals": dict(totals),
            "stats": pie_stats
        })
    except Exception as e:
        return jsonify({"totals": {}, "stats": [], "message": str(e)}), 500
# ================= RUN SERVER =================
if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000)