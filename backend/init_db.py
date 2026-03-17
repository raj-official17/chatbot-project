import sqlite3

def init_db():
    conn = sqlite3.connect('ecommerce.db')
    cursor = conn.cursor()

    # Create users table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        signup_date DATE NOT NULL
    )
    ''')

    # Create products table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        price REAL NOT NULL,
        stock INTEGER NOT NULL
    )
    ''')

    # Create sales table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        product_id INTEGER,
        quantity INTEGER NOT NULL,
        sale_date DATE NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users (id),
        FOREIGN KEY (product_id) REFERENCES products (id)
    )
    ''')

    # Insert dummy data
    cursor.executescript('''
    INSERT OR IGNORE INTO users (id, name, email, signup_date) VALUES 
    (1, 'Alice Smith', 'alice@example.com', '2023-01-15'),
    (2, 'Bob Jones', 'bob@example.com', '2023-02-20'),
    (3, 'Charlie Brown', 'charlie@example.com', '2023-03-10');

    INSERT OR IGNORE INTO products (id, name, category, price, stock) VALUES 
    (1, 'Laptop', 'Electronics', 999.99, 50),
    (2, 'Smartphone', 'Electronics', 599.99, 100),
    (3, 'Coffee Maker', 'Home', 49.99, 200),
    (4, 'Desk Chair', 'Furniture', 149.99, 30);

    INSERT OR IGNORE INTO sales (id, user_id, product_id, quantity, sale_date) VALUES 
    (1, 1, 1, 1, '2023-04-01'),
    (2, 2, 2, 2, '2023-04-02'),
    (3, 3, 3, 1, '2023-04-03'),
    (4, 1, 4, 1, '2023-04-05'),
    (5, 2, 1, 1, '2023-04-10');
    ''')

    conn.commit()
    conn.close()
    print("Database initialized successfully.")

if __name__ == "__main__":
    init_db()
