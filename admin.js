// Admin Dashboard JavaScript
const API_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3000/api' 
    : '/api';

let adminToken = localStorage.getItem('adminToken');
let currentSection = 'dashboard';
let salesChart = null;

// Check authentication on load
document.addEventListener('DOMContentLoaded', () => {
    if (!adminToken) {
        window.location.href = '/admin-login';
        return;
    }
    
    verifyAdmin();
    initEventListeners();
    loadDashboard();
});

// Verify admin token
async function verifyAdmin() {
    try {
        const response = await fetch(`${API_URL}/admin/verify`, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Invalid token');
        }
        
        const data = await response.json();
        const adminUser = localStorage.getItem('adminUser');
        if (adminUser) {
            const user = JSON.parse(adminUser);
            document.getElementById('adminName').textContent = user.full_name || user.username;
        }
    } catch (error) {
        console.error('Authentication error:', error);
        logout();
    }
}

// Initialize event listeners
function initEventListeners() {
    // Sidebar navigation
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            switchSection(section);
        });
    });
    
    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // Sidebar toggle
    document.getElementById('sidebarToggle').addEventListener('click', () => {
        document.getElementById('adminSidebar').classList.toggle('active');
    });
    
    // Refresh buttons
    document.getElementById('refreshOrders')?.addEventListener('click', loadOrders);
    document.getElementById('refreshCustomers')?.addEventListener('click', loadCustomers);
    document.getElementById('refreshSales')?.addEventListener('click', loadSalesChart);
    
    // Status filter
    document.getElementById('statusFilter')?.addEventListener('change', loadOrders);
    
    // Close modal
    document.getElementById('closeOrderModal')?.addEventListener('click', closeOrderModal);
    document.getElementById('adminOverlay')?.addEventListener('click', closeOrderModal);
}

// Switch between sections
function switchSection(section) {
    currentSection = section;
    
    // Update active nav item
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.section === section) {
            item.classList.add('active');
        }
    });
    
    // Update active section
    document.querySelectorAll('.admin-section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(`${section}-section`).classList.add('active');
    
    // Update page title
    const titles = {
        'dashboard': 'Dashboard',
        'orders': 'Orders Management',
        'customers': 'Customers',
        'sales': 'Sales Analytics'
    };
    document.getElementById('pageTitle').textContent = titles[section];
    
    // Load section data
    switch(section) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'orders':
            loadOrders();
            break;
        case 'customers':
            loadCustomers();
            break;
        case 'sales':
            loadSalesChart();
            break;
    }
}

// Load dashboard
async function loadDashboard() {
    await loadStats();
    await loadRecentOrders();
}

// Load statistics
async function loadStats() {
    try {
        const response = await fetch(`${API_URL}/admin/stats`, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        const data = await response.json();
        const stats = data.stats;
        
        document.getElementById('totalOrders').textContent = stats.totalOrders || 0;
        document.getElementById('pendingOrders').textContent = stats.pendingOrders || 0;
        document.getElementById('confirmedOrders').textContent = stats.confirmedOrders || 0;
        document.getElementById('totalRevenue').textContent = `Rs ${(stats.totalRevenue || 0).toLocaleString()}`;
        document.getElementById('totalCustomers').textContent = stats.totalCustomers || 0;
        document.getElementById('recentOrders').textContent = stats.recentOrders || 0;
        document.getElementById('pendingOrdersBadge').textContent = stats.pendingOrders || 0;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load recent orders
async function loadRecentOrders() {
    try {
        const response = await fetch(`${API_URL}/admin/orders?limit=5`, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        const data = await response.json();
        const orders = data.orders;
        
        const tbody = document.getElementById('recentOrdersTable');
        if (orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">No orders yet</td></tr>';
            return;
        }
        
        tbody.innerHTML = orders.map(order => `
            <tr>
                <td><strong>${order.order_number}</strong></td>
                <td>${order.customer_name}</td>
                <td>Rs ${order.total_amount.toLocaleString()}</td>
                <td><span class="status-badge status-${order.status}">${order.status}</span></td>
                <td>${new Date(order.created_at).toLocaleDateString()}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading recent orders:', error);
    }
}

// Load all orders
async function loadOrders() {
    try {
        const statusFilter = document.getElementById('statusFilter').value;
        let url = `${API_URL}/admin/orders`;
        if (statusFilter) {
            url += `?status=${statusFilter}`;
        }
        
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        const data = await response.json();
        const orders = data.orders;
        
        const tbody = document.getElementById('ordersTable');
        if (orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" class="text-center">No orders found</td></tr>';
            return;
        }
        
        tbody.innerHTML = orders.map(order => `
            <tr>
                <td><strong>${order.order_number}</strong></td>
                <td>${order.customer_name}</td>
                <td>${order.customer_phone}</td>
                <td>${order.items.length} items</td>
                <td>Rs ${order.total_amount.toLocaleString()}</td>
                <td><span class="badge badge-success">COD</span></td>
                <td>
                    <select class="status-select" data-order-id="${order.id}" onchange="updateOrderStatus(${order.id}, this.value)">
                        <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="confirmed" ${order.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                        <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                        <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                        <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                    </select>
                </td>
                <td>${new Date(order.created_at).toLocaleDateString()}</td>
                <td>
                    <button class="btn-icon" onclick="viewOrderDetails(${order.id})" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon delete" onclick="deleteOrder(${order.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

// Update order status
async function updateOrderStatus(orderId, status) {
    try {
        const response = await fetch(`${API_URL}/admin/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({ status })
        });
        
        const data = await response.json();
        if (data.success) {
            alert('Order status updated successfully!');
            loadOrders();
            loadStats();
        }
    } catch (error) {
        console.error('Error updating order status:', error);
        alert('Failed to update order status');
    }
}

// View order details
async function viewOrderDetails(orderId) {
    try {
        const response = await fetch(`${API_URL}/admin/orders/${orderId}`, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        const data = await response.json();
        const order = data.order;
        
        const modalBody = document.getElementById('orderDetailBody');
        modalBody.innerHTML = `
            <h2>Order Details</h2>
            <div class="order-detail-grid">
                <div class="detail-section">
                    <h3><i class="fas fa-info-circle"></i> Order Information</h3>
                    <p><strong>Order Number:</strong> ${order.order_number}</p>
                    <p><strong>Order Date:</strong> ${new Date(order.created_at).toLocaleString()}</p>
                    <p><strong>Status:</strong> <span class="status-badge status-${order.status}">${order.status}</span></p>
                    <p><strong>Payment Method:</strong> Cash on Delivery (COD)</p>
                    <p><strong>Total Amount:</strong> ₹${order.total_amount.toFixed(2)}</p>
                </div>
                
                <div class="detail-section">
                    <h3><i class="fas fa-user"></i> Customer Information</h3>
                    <p><strong>Name:</strong> ${order.customer_name}</p>
                    <p><strong>Email:</strong> ${order.customer_email}</p>
                    <p><strong>Phone:</strong> ${order.customer_phone}</p>
                </div>
                
                <div class="detail-section">
                    <h3><i class="fas fa-map-marker-alt"></i> Shipping Address</h3>
                    <p>${order.shipping_address}</p>
                    ${order.city ? `<p>${order.city}, ${order.state} - ${order.pincode}</p>` : ''}
                </div>
                
                <div class="detail-section">
                    <h3><i class="fas fa-shopping-bag"></i> Order Items</h3>
                    <table class="items-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Price</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${order.items.map(item => `
                                <tr>
                                    <td>${item.name}</td>
                                    <td>${item.quantity}</td>
                                    <td>₹${item.price.toFixed(2)}</td>
                                    <td>₹${(item.price * item.quantity).toFixed(2)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colspan="3"><strong>Total:</strong></td>
                                <td><strong>₹${order.total_amount.toFixed(2)}</strong></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
                
                ${order.notes ? `
                    <div class="detail-section">
                        <h3><i class="fas fa-sticky-note"></i> Order Notes</h3>
                        <p>${order.notes}</p>
                    </div>
                ` : ''}
            </div>
        `;
        
        document.getElementById('orderDetailModal').classList.add('active');
        document.getElementById('adminOverlay').classList.add('active');
    } catch (error) {
        console.error('Error loading order details:', error);
        alert('Failed to load order details');
    }
}

// Delete order
async function deleteOrder(orderId) {
    if (!confirm('Are you sure you want to delete this order?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/admin/orders/${orderId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        const data = await response.json();
        if (data.success) {
            alert('Order deleted successfully!');
            loadOrders();
            loadStats();
        }
    } catch (error) {
        console.error('Error deleting order:', error);
        alert('Failed to delete order');
    }
}

// Load customers
async function loadCustomers() {
    try {
        const response = await fetch(`${API_URL}/admin/customers`, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        const data = await response.json();
        const customers = data.customers;
        
        const tbody = document.getElementById('customersTable');
        if (customers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No customers yet</td></tr>';
            return;
        }
        
        tbody.innerHTML = customers.map(customer => `
            <tr>
                <td>${customer.customer_name}</td>
                <td>${customer.customer_email}</td>
                <td>${customer.customer_phone}</td>
                <td><span class="badge badge-primary">${customer.order_count}</span></td>
                <td>₹${customer.total_spent.toFixed(2)}</td>
                <td>${new Date(customer.last_order).toLocaleDateString()}</td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading customers:', error);
    }
}

// Load sales chart
async function loadSalesChart() {
    try {
        const response = await fetch(`${API_URL}/admin/sales`, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        const data = await response.json();
        const sales = data.sales;
        
        const ctx = document.getElementById('salesChart');
        
        // Destroy existing chart
        if (salesChart) {
            salesChart.destroy();
        }
        
        salesChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: sales.map(s => new Date(s.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
                datasets: [{
                    label: 'Revenue (₹)',
                    data: sales.map(s => s.revenue || 0),
                    borderColor: '#d4a373',
                    backgroundColor: 'rgba(212, 163, 115, 0.1)',
                    tension: 0.4,
                    fill: true
                }, {
                    label: 'Orders',
                    data: sales.map(s => s.orders || 0),
                    borderColor: '#2c2c2c',
                    backgroundColor: 'rgba(44, 44, 44, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    title: {
                        display: true,
                        text: 'Last 30 Days Sales Performance'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error loading sales chart:', error);
    }
}

// Close order modal
function closeOrderModal() {
    document.getElementById('orderDetailModal').classList.remove('active');
    document.getElementById('adminOverlay').classList.remove('active');
}

// Logout
function logout() {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    window.location.href = '/admin-login';
}

// Make functions global
window.updateOrderStatus = updateOrderStatus;
window.viewOrderDetails = viewOrderDetails;
window.deleteOrder = deleteOrder;

