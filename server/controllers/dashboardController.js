const Order = require('../models/Order');
const Customer = require('../models/Customer');
const MenuItem = require('../models/MenuItem');
const Table = require('../models/Table');

exports.getOwnerDashboardStats = async (req, res) => {
  try {
    const ownerId = req.ownerId;

    if (!ownerId) {
      return res.status(400).json({ success: false, message: 'Owner ID is missing' });
    }

    // 1. Total Revenue & Total Orders
    const allOrders = await Order.find({ ownerId });
    const totalRevenue = allOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const totalOrders = allOrders.length;

    // 2. Daily Orders & Today's Revenue
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const todayOrders = allOrders.filter(order => new Date(order.createdAt) >= startOfToday);
    const dailyOrdersCount = todayOrders.length;
    const dailyRevenue = todayOrders.reduce((sum, order) => sum + (order.total || 0), 0);

    // 3. Active Customers (total customers for this owner)
    const totalCustomers = await Customer.countDocuments({ ownerId });

    // 4. Menu Items Count & Categories
    const menuItems = await MenuItem.find({ ownerId });
    const totalMenuItems = menuItems.length;

    // Calculate Menu growth: count items created in the last 30 days vs before
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentMenuItems = menuItems.filter(item => new Date(item.createdAt) >= thirtyDaysAgo).length;
    const oldMenuItems = totalMenuItems - recentMenuItems;
    const menuGrowth = oldMenuItems > 0 ? ((recentMenuItems / oldMenuItems) * 100).toFixed(1) : 0;

    // 5. Tables Stats
    const tables = await Table.find({ cafeId: ownerId });
    const totalTables = tables.length;
    const occupiedTables = tables.filter(t => t.isOccupied).length;

    // 6. Recent Orders (last 5)
    const recentOrders = await Order.find({ ownerId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate({ path: 'customerId', select: 'name email phone' });

    // 7. Low Stock Alerts (stock < 10 or stockStatus !== 'Available')
    const lowStockItems = menuItems
      .filter(item => item.stock < 10 || item.stockStatus === 'Low Stock' || item.stockStatus === 'Out of Stock')
      .slice(0, 5);

    // 8. Revenue over time (last 7 days)
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      const dayStart = new Date(d);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(d);
      dayEnd.setHours(23, 59, 59, 999);

      const dayOrders = allOrders.filter(o => {
        const oDate = new Date(o.createdAt);
        return oDate >= dayStart && oDate <= dayEnd;
      });
      const revenue = dayOrders.reduce((sum, o) => sum + (o.total || 0), 0);
      const count = dayOrders.length;

      last7Days.push({
        date: dateStr,
        revenue: parseFloat(revenue.toFixed(2)),
        orders: count
      });
    }

    // 9. Popular Categories / Category Distribution
    const categoryCounts = {};
    menuItems.forEach(item => {
      const cat = item.category || 'Other';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });
    const popularCategories = Object.entries(categoryCounts).map(([name, count]) => ({
      name,
      value: count
    }));

    res.json({
      success: true,
      stats: {
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        dailyOrders: dailyOrdersCount,
        dailyRevenue: parseFloat(dailyRevenue.toFixed(2)),
        activeCustomers: totalCustomers,
        totalMenuItems,
        menuGrowth: parseFloat(menuGrowth) || 0,
        totalTables,
        occupiedTables,
      },
      recentOrders,
      lowStockItems,
      revenueOverTime: last7Days,
      popularCategories
    });
  } catch (error) {
    console.error('Error fetching owner dashboard stats:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats', error: error.message });
  }
};
