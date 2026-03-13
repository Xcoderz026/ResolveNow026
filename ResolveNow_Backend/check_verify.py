import sqlite3
email = 'test@example.com'
conn = sqlite3.connect('resolvenow.db')
row = conn.execute("SELECT verified FROM users WHERE email=?", (email,)).fetchone()
if row:
    print(f"Verified: {row[0]}")
else:
    print("User not found")
conn.close()
