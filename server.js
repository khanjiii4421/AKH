const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const session = require('express-session');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'akh-bags-secret-key-2025';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
    secret: JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));
app.use(express.static(path.join(__dirname)));
app.use('/images', express.static(path.join(__dirname, 'images')));

// Database setup
const dbPath = path.join(__dirname, 'db', 'ecommerce.db');
let db;

// Initialize database
function initDatabase() {
    return new Promise((resolve, reject) => {
        const dbDir = path.join(__dirname, 'db');
        if (!fs.existsSync(dbDir)) {
            fs.mkdirSync(dbDir);
        }

        db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error('Error opening database:', err.message);
                reject(err);
                return;
            }
            console.log('Connected to SQLite database');

            const schemaPath = path.join(__dirname, 'db', 'schema.sql');
            if (fs.existsSync(schemaPath)) {
                const schema = fs.readFileSync(schemaPath, 'utf8');
                db.exec(schema, async (err) => {
                    if (err) {
                        console.error('Error executing schema:', err.message);
                        reject(err);
                    } else {
                        console.log('Database initialized successfully');
                        await createDefaultAdmin();
                        resolve();
                    }
                });
            } else {
                console.log('Schema file not found, using existing database');
                resolve();
            }
        });
    });
}

// Create default admin if not exists
async function createDefaultAdmin() {
    return new Promise((resolve) => {
        db.get('SELECT * FROM admins WHERE username = ?', ['admin'], async (err, row) => {
            if (err || row) {
                resolve();
                return;
            }
            
            const hashedPassword = await bcrypt.hash('admin123', 10);
            db.run(
                'INSERT INTO admins (username, password_hash, email, full_name, role) VALUES (?, ?, ?, ?, ?)',
                ['admin', hashedPassword, 'admin@akhbags.com', 'Admin User', 'admin'],
                (err) => {
                    if (err) {
                        console.error('Error creating default admin:', err);
                    } else {
                        console.log('Default admin created (username: admin, password: admin123)');
                    }
                    resolve();
                }
            );
        });
    });
}

// Middleware to verify admin token
const verifyAdmin = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1] || req.cookies.adminToken;
    
    if (!token) {
        return res.status(401).json({ error: 'Access denied. No token provided.' });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.admin = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token.' });
    }
};

// Generate order number
function generateOrderNumber() {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `AKH-${timestamp}-${random}`.toUpperCase();
}

// ========================================
// PUBLIC API ROUTES
// ========================================

// Get all products or filter by category/search
app.get('/api/products', (req, res) => {
    const { category, search, sort, featured } = req.query;
    let query = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category && category !== 'all') {
        query += ' AND category = ?';
        params.push(category);
    }

    if (search) {
        query += ' AND (name LIKE ? OR description LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }

    if (featured === 'true') {
        query += ' AND featured = 1';
    }

    // Sorting
    if (sort === 'price-asc') {
        query += ' ORDER BY price ASC';
    } else if (sort === 'price-desc') {
        query += ' ORDER BY price DESC';
    } else if (sort === 'rating') {
        query += ' ORDER BY rating DESC';
    } else {
        query += ' ORDER BY featured DESC, id ASC';
    }

    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ products: rows });
    });
});

// Get single product by ID
app.get('/api/products/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM products WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: 'Product not found' });
            return;
        }
        res.json({ product: row });
    });
});

// Get categories
app.get('/api/categories', (req, res) => {
    db.all('SELECT * FROM categories ORDER BY display_order', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ categories: rows });
    });
});

// Create order (checkout)
app.post('/api/orders', (req, res) => {
    const { customer_name, customer_email, customer_phone, shipping_address, city, state, pincode, items, total_amount, notes } = req.body;

    if (!customer_name || !customer_email || !customer_phone || !shipping_address || !items || !total_amount) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
    }

    const orderNumber = generateOrderNumber();
    const itemsJson = JSON.stringify(items);
    const query = `INSERT INTO orders (order_number, customer_name, customer_email, customer_phone, shipping_address, city, state, pincode, items, total_amount, payment_method, notes)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'COD', ?)`;

    db.run(query, [orderNumber, customer_name, customer_email, customer_phone, shipping_address, city, state, pincode, itemsJson, total_amount, notes || ''], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({
            success: true,
            order_id: this.lastID,
            order_number: orderNumber,
            message: 'Order placed successfully!'
        });
    });
});

// ========================================
// ADMIN AUTHENTICATION ROUTES
// ========================================

// Admin login
app.post('/api/admin/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    db.get('SELECT * FROM admins WHERE username = ?', [username], async (err, admin) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (!admin) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const validPassword = await bcrypt.compare(password, admin.password_hash);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: admin.id, username: admin.username, role: admin.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.cookie('adminToken', token, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
        res.json({
            success: true,
            token,
            admin: {
                id: admin.id,
                username: admin.username,
                email: admin.email,
                full_name: admin.full_name,
                role: admin.role
            }
        });
    });
});

// Admin logout
app.post('/api/admin/logout', (req, res) => {
    res.clearCookie('adminToken');
    res.json({ success: true, message: 'Logged out successfully' });
});

// Verify admin session
app.get('/api/admin/verify', verifyAdmin, (req, res) => {
    res.json({ success: true, admin: req.admin });
});

// ========================================
// ADMIN DASHBOARD ROUTES
// ========================================

// Get all orders
app.get('/api/admin/orders', verifyAdmin, (req, res) => {
    const { status, limit } = req.query;
    let query = 'SELECT * FROM orders WHERE 1=1';
    const params = [];

    if (status) {
        query += ' AND status = ?';
        params.push(status);
    }

    query += ' ORDER BY created_at DESC';

    if (limit) {
        query += ' LIMIT ?';
        params.push(parseInt(limit));
    }

    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        const orders = rows.map(order => ({
            ...order,
            items: JSON.parse(order.items)
        }));
        res.json({ orders });
    });
});

// Get single order
app.get('/api/admin/orders/:id', verifyAdmin, (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM orders WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: 'Order not found' });
            return;
        }
        const order = {
            ...row,
            items: JSON.parse(row.items)
        };
        res.json({ order });
    });
});

// Update order status
app.put('/api/admin/orders/:id/status', verifyAdmin, (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
        return res.status(400).json({ error: 'Status is required' });
    }

    db.run(
        'UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [status, id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            if (this.changes === 0) {
                res.status(404).json({ error: 'Order not found' });
                return;
            }
            res.json({ success: true, message: 'Order status updated' });
        }
    );
});

// Get dashboard statistics
app.get('/api/admin/stats', verifyAdmin, (req, res) => {
    const stats = {};

    // Total orders
    db.get('SELECT COUNT(*) as total FROM orders', (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        stats.totalOrders = row ? row.total : 0;

        // Pending orders
        db.get('SELECT COUNT(*) as pending FROM orders WHERE status = "pending"', (err, row) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            stats.pendingOrders = row ? row.pending : 0;

            // Confirmed orders
            db.get('SELECT COUNT(*) as confirmed FROM orders WHERE status = "confirmed"', (err, row) => {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }
                stats.confirmedOrders = row ? row.confirmed : 0;

                // Total revenue
                db.get('SELECT SUM(total_amount) as revenue FROM orders WHERE status IN ("confirmed", "shipped", "delivered")', (err, row) => {
                    if (err) {
                        return res.status(500).json({ error: err.message });
                    }
                    stats.totalRevenue = (row && row.revenue) ? row.revenue : 0;

                    // Total customers (unique emails)
                    db.get('SELECT COUNT(DISTINCT customer_email) as customers FROM orders', (err, row) => {
                        if (err) {
                            return res.status(500).json({ error: err.message });
                        }
                        stats.totalCustomers = row ? row.customers : 0;

                        // Recent orders (last 7 days)
                        db.get('SELECT COUNT(*) as recent FROM orders WHERE date(created_at) >= date("now", "-7 days")', (err, row) => {
                            if (err) {
                                return res.status(500).json({ error: err.message });
                            }
                            stats.recentOrders = row ? row.recent : 0;

                            res.json({ stats });
                        });
                    });
                });
            });
        });
    });
});

// Get sales data
app.get('/api/admin/sales', verifyAdmin, (req, res) => {
    const query = `
        SELECT 
            date(created_at) as date,
            COUNT(*) as orders,
            SUM(total_amount) as revenue
        FROM orders
        WHERE date(created_at) >= date('now', '-30 days')
        GROUP BY date(created_at)
        ORDER BY date(created_at) ASC
    `;

    db.all(query, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ sales: rows });
    });
});

// Get customers list
app.get('/api/admin/customers', verifyAdmin, (req, res) => {
    const query = `
        SELECT 
            customer_name,
            customer_email,
            customer_phone,
            COUNT(*) as order_count,
            SUM(total_amount) as total_spent,
            MAX(created_at) as last_order
        FROM orders
        GROUP BY customer_email
        ORDER BY total_spent DESC
    `;

    db.all(query, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ customers: rows });
    });
});

// Delete order
app.delete('/api/admin/orders/:id', verifyAdmin, (req, res) => {
    const { id } = req.params;
    
    db.run('DELETE FROM orders WHERE id = ?', [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ error: 'Order not found' });
            return;
        }
        res.json({ success: true, message: 'Order deleted' });
    });
});

// ========================================
// STATIC PAGES
// ========================================

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/admin-login', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin-login.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

app.get('/privacy-policy', (req, res) => {
    res.sendFile(path.join(__dirname, 'privacy-policy.html'));
});

app.get('/return-policy', (req, res) => {
    res.sendFile(path.join(__dirname, 'return-policy.html'));
});

app.get('/size-guide', (req, res) => {
    res.sendFile(path.join(__dirname, 'size-guide.html'));
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'AKH Bags Collection Server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Initialize database and start server
initDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`========================================`);
            console.log(`🎒 AKH Bags Collection Server Running`);
            console.log(`========================================`);
            console.log(`Server: http://localhost:${PORT}`);
            console.log(`Admin: http://localhost:${PORT}/admin-login`);
            console.log(`API: http://localhost:${PORT}/api`);
            console.log(`========================================`);
            console.log(`Default Admin Credentials:`);
            console.log(`Username: admin`);
            console.log(`Password: admin123`);
            console.log(`========================================`);
        });
    })
    .catch((err) => {
        console.error('Failed to initialize database:', err);
        process.exit(1);
    });

module.exports = { app, initDatabase };
