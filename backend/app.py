from flask import Flask, request, jsonify
from sqlite3 import Row
import sqlite3
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from datetime import timedelta
import os

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True, headers=["Content-Type", "Authorization"])

# Secret key for JWT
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
        cursor.execute("""
            INSERT INTO accounts 
            (first_name, middle_name, last_name, email, address, id_num, course, level, password, role)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (firstName, middleName, lastName, email, address, idNum, course, level, password, 'student'))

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
        user_dict = dict(user)
        # Create JWT token
        access_token = create_access_token(identity={"email": user_dict["email"], "role": user_dict["role"]})
        return jsonify({
            "message": "Login successful",
            "success": True,
            "role": user_dict["role"],
            "token": access_token,
            "user" : user_dict
        })
    else:
        return jsonify({"error": "Invalid email or password", "success": False}), 401

# ================= GET ACCOUNT INFO =================
@app.route('/getaccinfo', methods=['POST'])
def get_acc_info():
    data = request.get_json()
    # role=data['role']

    # if(role != 'admin'):
    #      return jsonify({"error": "Invalid email or password", "success": False}), 401

    email = data.get('email')

    conn = get_db()
    conn.row_factory = Row
    cursor = conn.cursor()

    cursor.execute("""
        SELECT * FROM accounts
        WHERE email = ?
    """, (email,))

    user = cursor.fetchone()
    conn.close()

    if user:
        return jsonify(dict(user))
    else:
        return jsonify({"error": "User not found"}), 404
    

@app.route('/updateaccinfo', methods=['POST'])
def update_acc_info():
    # Get text fields from form
    form = request.form
    email = form.get('email')

    # Validate required fields
    required_fields = ['first_name','middle_name','last_name','address','id_num','course','level']
    if not all(form.get(field) for field in required_fields):
        return jsonify({'success': False, 'message': 'Missing required fields'}), 400

    # Get uploaded file (optional)
    photo = request.files.get('photo')
    photo_path = None
    if photo:
        # Save the uploaded photo
        photo_path = os.path.join(UPLOAD_FOLDER, photo.filename)
        photo.save(photo_path)

    try:
        conn = get_db()
        cursor = conn.cursor()

        # Build SQL dynamically depending on whether photo is uploaded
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
    data = request.get_json()
    email = data.get('email')

    # Validate required fields
    required_fields = ['first_name','middle_name','last_name','address','id_num','course','level']
    if not all(field in data for field in required_fields):
        return jsonify({'success': False, 'message': 'Missing required fields'}), 400

    try:
        conn = get_db()
        cursor = conn.cursor()

        cursor.execute("""
            UPDATE accounts
            SET first_name = ?, middle_name = ?, last_name = ?, address = ?, 
                id_num = ?, course = ?, level = ?
            WHERE email = ?
        """, (
            data['first_name'],
            data['middle_name'],
            data['last_name'],
            data['address'],
            data['id_num'],
            data['course'],
            data['level'],
            email
        ))
        conn.commit()
        conn.close()
        return jsonify({'success': True, 'message': 'Profile updated successfully'})

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    

@app.route('/resetpassword', methods=['POST'])
def reset_password():
    data = request.get_json()
    email = data.get("email")
    current_password = data.get("current_password")
    new_password = data.get("new_password")

    conn = get_db()
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    # Check current password
    cursor.execute("SELECT * FROM accounts WHERE email=? AND password=?", (email, current_password))
    user = cursor.fetchone()

    if not user:
        return jsonify({"success": False, "message": "Current password is incorrect"}), 400

    # Update password
    cursor.execute("UPDATE accounts SET password=? WHERE email=?", (new_password, email))
    conn.commit()
    conn.close()

    return jsonify({"success": True, "message": "Password updated successfully"})

@app.route('/api/getstudents', methods=['POST'])
def get_students():
    data = request.get_json()
    role = data.get('role')
    print(role)
    if(role != 'admin'):
        return jsonify({'message' : 'Unauthorized access!'}), 400
    
    conn = get_db()
    conn.row_factory = Row
    cursor = conn.cursor()

    cursor.execute('''
            SELECT * from accounts WHERE role = 'student'
                ''')
    
    students = cursor.fetchall()
    conn.commit()
    conn.close()
    
    student_dict = [dict(row) for row in students]
    return jsonify({"students" : student_dict})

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
        SELECT id_num, first_name, last_name, course, level, email
        FROM accounts
        WHERE id_num = ? AND role = 'student'
    """, (id_num,))

    student = cursor.fetchone()
    conn.close()

    if student:
        return jsonify(dict(student))
    else:
        return jsonify({'message': 'Student not found'}), 404

# ================= RUN SERVER =================
if __name__ == "__main__":
    app.run(debug=True)