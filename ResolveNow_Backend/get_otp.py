import sqlite3
import sys

email = 'test@example.com'
conn = sqlite3.connect('resolvenow.db')
row = conn.execute("SELECT otp FROM users WHERE email=?", (email,)).fetchone()
if row:
    print(row[0])
else:
    print("Not found")
conn.close()
