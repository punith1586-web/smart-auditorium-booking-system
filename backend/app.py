import os
import secrets
import sqlite3
from datetime import datetime, timedelta

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from twilio.rest import Client
from werkzeug.security import check_password_hash, generate_password_hash

# Load environment variables from backend/.env if present
load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), '.env'))

# --- Flask App Setup ---
app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

# --- Configuration ---
DATABASE_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bookings.db')
ADMIN_USERNAME = os.getenv('ADMIN_USERNAME', '').strip().lower()
ADMIN_PASSWORD = os.getenv('ADMIN_PASSWORD', '')

TWILIO_ACCOUNT_SID = os.getenv('TWILIO_ACCOUNT_SID', '')
TWILIO_AUTH_TOKEN = os.getenv('TWILIO_AUTH_TOKEN', '')
TWILIO_WHATSAPP_FROM = os.getenv('TWILIO_WHATSAPP_FROM', '')


# --- Database Setup ---
def get_db_connection():
    conn = sqlite3.connect(DATABASE_FILE)
    conn.row_factory = sqlite3.Row
    return conn


def create_database_schema():
    if not os.path.exists(DATABASE_FILE):
        print("Creating database...")
    conn = get_db_connection()
    conn.execute('''
        CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_name TEXT NOT NULL,
            event_name TEXT NOT NULL,
            phone_number TEXT NOT NULL,
            date TEXT NOT NULL,
            slot TEXT NOT NULL,
            status TEXT NOT NULL,
            admin_notes TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.execute('''
        CREATE TABLE IF NOT EXISTS notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            message TEXT NOT NULL,
            status TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            username TEXT NOT NULL UNIQUE,
            phone_number TEXT DEFAULT '',
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'user',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.execute('''
        CREATE TABLE IF NOT EXISTS sessions (
            token TEXT PRIMARY KEY,
            username TEXT NOT NULL,
            full_name TEXT NOT NULL,
            phone_number TEXT DEFAULT '',
            role TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    conn.commit()
    conn.close()


# --- Authentication & Session Helpers ---
def create_session(conn, username, full_name, phone_number, role):
    token = secrets.token_hex(32)
    conn.execute(
        'INSERT INTO sessions (token, username, full_name, phone_number, role) VALUES (?, ?, ?, ?, ?)',
        (token, username, full_name, phone_number or '', role)
    )
    return token


def get_bearer_token():
    auth_header = request.headers.get('Authorization', '')
    if auth_header.startswith('Bearer '):
        return auth_header[7:].strip()
    return None


def get_session_from_request():
    token = get_bearer_token()
    if not token:
        return None
    conn = get_db_connection()
    session = conn.execute('SELECT * FROM sessions WHERE token = ?', (token,)).fetchone()
    conn.close()
    return dict(session) if session else None


def is_admin_configured():
    return bool(ADMIN_USERNAME and ADMIN_PASSWORD)


def verify_admin_credentials(username, password):
    if not is_admin_configured():
        return False
    u = (username or '').strip().lower()
    p = password or ''
    return secrets.compare_digest(u, ADMIN_USERNAME) and secrets.compare_digest(p, ADMIN_PASSWORD)


def is_admin_authorized(data):
    session = get_session_from_request()
    if session and session.get('role') == 'admin':
        return True
    admin_user = data.get('adminUser')
    admin_pass = data.get('adminPass')
    return verify_admin_credentials(admin_user, admin_pass)


# --- WhatsApp Notification Helper ---
def send_sms_notification(to_number, message, status='info'):
    """Logs notification to SQLite and sends via Twilio WhatsApp when configured."""
    conn = get_db_connection()
    conn.execute('INSERT INTO notifications (message, status) VALUES (?, ?)', (message, status))
    conn.commit()
    conn.close()

    if not TWILIO_ACCOUNT_SID or not TWILIO_AUTH_TOKEN:
        print(f"[INFO] Twilio not configured; logged notification only: {message}")
        return False

    try:
        client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
        numbers = [num.strip() for num in to_number.split(',') if num.strip()]
        for num in numbers:
            whatsapp_to = f"whatsapp:{num}"
            msg = client.messages.create(
                from_=TWILIO_WHATSAPP_FROM,
                body=message,
                to=whatsapp_to
            )
            print(f"[OK] WhatsApp message sent to {num}! SID: {msg.sid}")
        return True
    except Exception as e:
        print(f"[WARN] WhatsApp message failed: {e}")
        conn = get_db_connection()
        conn.execute(
            'INSERT INTO notifications (message, status) VALUES (?, ?)',
            (f"Failed WhatsApp: {str(e)}", 'error')
        )
        conn.commit()
        conn.close()
        return False


# --- Health / Root Endpoints ---
@app.route('/', methods=['GET'])
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'service': 'Smart Auditorium Booking System API',
        'status': 'online',
        'twilioConfigured': bool(TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN),
    }), 200


# --- Booking Endpoints ---
@app.route('/api/bookings', methods=['GET'])
def get_bookings():
    conn = get_db_connection()
    bookings = conn.execute('SELECT * FROM bookings').fetchall()
    conn.close()
    return jsonify([dict(b) for b in bookings]), 200


@app.route('/api/book', methods=['POST'])
def book_slot():
    try:
        data = request.get_json() or {}
        user_name = data.get('userName')
        event_name = data.get('eventName')
        phone_number = data.get('phoneNumber')
        date = data.get('date')
        slot = data.get('slot')

        if not all([user_name, event_name, phone_number, date, slot]):
            missing = [
                k for k, v in {
                    'userName': user_name,
                    'eventName': event_name,
                    'phoneNumber': phone_number,
                    'date': date,
                    'slot': slot,
                }.items() if not v
            ]
            return jsonify({'error': f'Missing fields: {", ".join(missing)}'}), 400

        conn = get_db_connection()
        exists = conn.execute(
            'SELECT id FROM bookings WHERE date=? AND slot=? AND status IN (?, ?)',
            (date, slot, 'approved', 'pending')
        ).fetchone()
        if exists:
            conn.close()
            return jsonify({'error': 'This slot is already booked or pending approval.'}), 409

        conn.execute(
            'INSERT INTO bookings (user_name, event_name, phone_number, date, slot, status) VALUES (?, ?, ?, ?, ?, ?)',
            (user_name, event_name, phone_number, date, slot, 'pending')
        )
        conn.commit()
        conn.close()

        msg = f"Your booking request for {event_name} on {date} at {slot} is submitted and PENDING approval."
        send_sms_notification(phone_number, msg, 'pending')

        return jsonify({'message': 'Booking submitted successfully! Awaiting admin approval.'}), 201
    except Exception as e:
        print(f"SERVER ERROR in /api/book: {e}")
        return jsonify({'error': f'Server error: {e}'}), 500


# --- Auth Endpoints ---
@app.route('/api/auth/register', methods=['POST'])
def auth_register():
    try:
        data = request.get_json() or {}
        full_name = (data.get('fullName') or '').strip()
        username = (data.get('username') or '').strip().lower()
        phone_number = (data.get('phoneNumber') or '').strip()
        password = data.get('password') or ''

        if not full_name or not username or not password:
            return jsonify({'error': 'Full name, username, and password are required.'}), 400
        if len(password) < 6:
            return jsonify({'error': 'Password must be at least 6 characters.'}), 400
        if ADMIN_USERNAME and username == ADMIN_USERNAME:
            return jsonify({'error': 'That username is reserved. Please choose another.'}), 409

        conn = get_db_connection()
        existing = conn.execute('SELECT id FROM users WHERE username = ?', (username,)).fetchone()
        if existing:
            conn.close()
            return jsonify({'error': 'Username already exists. Please sign in or choose another.'}), 409

        conn.execute(
            'INSERT INTO users (full_name, username, phone_number, password_hash, role) VALUES (?, ?, ?, ?, ?)',
            (full_name, username, phone_number, generate_password_hash(password), 'user')
        )
        token = create_session(conn, username, full_name, phone_number, 'user')
        conn.commit()
        conn.close()

        return jsonify({
            'token': token,
            'user': {
                'username': username,
                'fullName': full_name,
                'phoneNumber': phone_number,
                'role': 'user',
            }
        }), 201
    except Exception as e:
        print(f"SERVER ERROR in /api/auth/register: {e}")
        return jsonify({'error': f'Server error: {e}'}), 500


@app.route('/api/auth/login', methods=['POST'])
def auth_login():
    try:
        data = request.get_json() or {}
        username = (data.get('username') or '').strip().lower()
        password = data.get('password') or ''
        role_hint = (data.get('role') or '').strip().lower()

        if not username or not password:
            return jsonify({'error': 'Username and password are required.'}), 400

        conn = get_db_connection()

        if role_hint == 'admin' or (not role_hint and ADMIN_USERNAME and username == ADMIN_USERNAME):
            if not is_admin_configured():
                conn.close()
                return jsonify({
                    'error': 'Admin credentials are not configured on the server. Set ADMIN_USERNAME and ADMIN_PASSWORD in backend/.env.'
                }), 503
            if verify_admin_credentials(username, password):
                full_name = f"Admin ({username})"
                token = create_session(conn, username, full_name, '', 'admin')
                conn.commit()
                conn.close()
                return jsonify({
                    'token': token,
                    'user': {
                        'username': username,
                        'fullName': full_name,
                        'phoneNumber': '',
                        'role': 'admin',
                    }
                }), 200
            conn.close()
            return jsonify({'error': 'Invalid administrator credentials.'}), 401

        user = conn.execute('SELECT * FROM users WHERE username = ?', (username,)).fetchone()
        if user is None or not check_password_hash(user['password_hash'], password):
            conn.close()
            return jsonify({'error': 'Invalid username or password.'}), 401

        token = create_session(conn, user['username'], user['full_name'], user['phone_number'], user['role'])
        conn.commit()
        conn.close()

        return jsonify({
            'token': token,
            'user': {
                'username': user['username'],
                'fullName': user['full_name'],
                'phoneNumber': user['phone_number'] or '',
                'role': user['role'],
            }
        }), 200
    except Exception as e:
        print(f"SERVER ERROR in /api/auth/login: {e}")
        return jsonify({'error': f'Server error: {e}'}), 500


@app.route('/api/auth/me', methods=['GET'])
def auth_me():
    session = get_session_from_request()
    if not session:
        return jsonify({'error': 'Unauthorized'}), 401
    return jsonify({
        'user': {
            'username': session['username'],
            'fullName': session['full_name'],
            'phoneNumber': session['phone_number'] or '',
            'role': session['role'],
        }
    }), 200


@app.route('/api/auth/logout', methods=['POST'])
def auth_logout():
    token = get_bearer_token()
    if token:
        conn = get_db_connection()
        conn.execute('DELETE FROM sessions WHERE token = ?', (token,))
        conn.commit()
        conn.close()
    return jsonify({'message': 'Logged out successfully.'}), 200


# --- Admin Endpoints ---
@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    try:
        data = request.get_json() or {}
        admin_user = data.get('adminUser')
        admin_pass = data.get('adminPass')

        if not is_admin_configured():
            return jsonify({
                'error': 'Admin credentials are not configured on the server. Set ADMIN_USERNAME and ADMIN_PASSWORD in backend/.env.'
            }), 503

        if not verify_admin_credentials(admin_user, admin_pass):
            return jsonify({'error': 'Invalid admin credentials.'}), 401

        return jsonify({'message': 'Login successful', 'adminUser': admin_user}), 200
    except Exception as e:
        print(f"SERVER ERROR in /api/admin/login: {e}")
        return jsonify({'error': f'Server error: {e}'}), 500


@app.route('/api/admin/action', methods=['POST'])
def admin_action():
    try:
        data = request.get_json() or {}
        booking_id = data.get('bookingId')
        action = data.get('action')
        admin_notes = data.get('adminNotes', '')

        if not is_admin_authorized(data):
            return jsonify({'error': 'Invalid admin credentials.'}), 401

        conn = get_db_connection()
        booking = conn.execute('SELECT * FROM bookings WHERE id=?', (booking_id,)).fetchone()
        if booking is None:
            conn.close()
            return jsonify({'error': 'Booking not found.'}), 404

        new_status = 'approved' if action == 'approve' else 'rejected'
        conn.execute(
            'UPDATE bookings SET status=?, admin_notes=? WHERE id=?',
            (new_status, admin_notes, booking_id)
        )
        conn.commit()
        conn.close()

        msg = f"Your booking for {booking['event_name']} on {booking['date']} at {booking['slot']} has been {new_status.upper()}."
        send_sms_notification(booking['phone_number'], msg, new_status)

        return jsonify({'message': f'Booking {action}d successfully and user notified via WhatsApp.'}), 200
    except Exception as e:
        print(f"SERVER ERROR in /api/admin/action: {e}")
        return jsonify({'error': f'Server error: {e}'}), 500


@app.route('/api/admin/override', methods=['POST'])
def admin_override():
    try:
        data = request.get_json() or {}
        booking_id = data.get('bookingId')
        reason = data.get('reason', 'Cancelled by admin.')

        if not is_admin_authorized(data):
            return jsonify({'error': 'Invalid admin credentials.'}), 401

        conn = get_db_connection()
        booking = conn.execute('SELECT * FROM bookings WHERE id=?', (booking_id,)).fetchone()
        if booking is None:
            conn.close()
            return jsonify({'error': 'Booking not found.'}), 404

        conn.execute(
            'UPDATE bookings SET status=?, admin_notes=? WHERE id=?',
            ('overridden', reason, booking_id)
        )
        conn.commit()
        conn.close()

        msg = f"URGENT: Your booking for {booking['event_name']} on {booking['date']} at {booking['slot']} has been CANCELLED by admin. Reason: {reason}"
        send_sms_notification(booking['phone_number'], msg, 'overridden')

        return jsonify({'message': 'Booking cancelled and user notified via WhatsApp.'}), 200
    except Exception as e:
        print(f"SERVER ERROR in /api/admin/override: {e}")
        return jsonify({'error': f'Server error: {e}'}), 500


@app.route('/api/admin/stats', methods=['GET'])
def admin_stats():
    conn = get_db_connection()
    total = conn.execute('SELECT COUNT(*) FROM bookings').fetchone()[0]
    approved = conn.execute('SELECT COUNT(*) FROM bookings WHERE status="approved"').fetchone()[0]
    pending = conn.execute('SELECT COUNT(*) FROM bookings WHERE status="pending"').fetchone()[0]
    rejected = conn.execute('SELECT COUNT(*) FROM bookings WHERE status IN ("rejected", "overridden")').fetchone()[0]
    conn.close()
    return jsonify({
        'total': total,
        'approved': approved,
        'pending': pending,
        'rejected': rejected,
    }), 200


@app.route('/api/notifications', methods=['GET'])
def get_notifications():
    try:
        conn = get_db_connection()
        notifications = conn.execute(
            'SELECT message, status, timestamp FROM notifications ORDER BY timestamp DESC LIMIT 10'
        ).fetchall()
        conn.close()

        def format_time(ts):
            try:
                dt = datetime.strptime(ts, '%Y-%m-%d %H:%M:%S')
            except ValueError:
                return 'Just now'
            diff = datetime.now() - dt
            if diff < timedelta(minutes=1):
                return "Just now"
            elif diff < timedelta(hours=1):
                return f"{int(diff.total_seconds() // 60)}m ago"
            return dt.strftime('%b %d, %H:%M')

        formatted = [
            {'message': n['message'], 'status': n['status'], 'time': format_time(n['timestamp'])}
            for n in notifications
        ]
        return jsonify(formatted), 200
    except Exception as e:
        print(f"SERVER ERROR in /api/notifications: {e}")
        return jsonify({'error': f'Server error: {e}'}), 500


if __name__ == '__main__':
    create_database_schema()
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port)
