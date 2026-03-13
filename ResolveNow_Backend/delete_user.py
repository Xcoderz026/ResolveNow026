import sqlite3
email = 'test@example.com'
conn = sqlite3.connect('resolvenow.db')
conn.execute("DELETE FROM users WHERE email=?", (email,))
conn.commit()
print("Deleted")
conn.close()
