import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import {
    TrendingUp,
    Users,
    ShoppingBag,
    DollarSign,
    Coffee,
    AlertTriangle,
    Loader2,
    Calendar,
    ChevronRight,
    Package,
    CheckCircle2
} from 'lucide-react';
import {
    AreaChart,
    Area,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell
} from 'recharts';

const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
};

const StatCard = ({ title, value, icon, subtext, highlight }) => (
    <div className="bg-white p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-[#F5E6D3] flex items-center justify-between hover:translate-y-[-4px] transition-all duration-300 group">
        <div className="space-y-2">
            <p className="text-xs font-bold text-[#C89B6D] uppercase tracking-wider">{title}</p>
            <h3 className="text-3xl font-black text-[#4B2E1E] leading-tight">{value}</h3>
            {subtext && (
                <p className={`text-xs font-bold ${highlight ? 'text-green-600' : 'text-[#6B3E26]'}`}>
                    {subtext}
                </p>
            )}
        </div>
        <div className="h-14 w-14 rounded-2xl bg-[#FAF7F2] border border-[#F5E6D3] text-[#6B3E26] flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300">
            {icon}
        </div>
    </div>
);

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-[#4B2E1E] text-white p-4 rounded-2xl shadow-xl border border-[#FAF7F2]/20 text-xs font-bold">
                <p className="text-[#C89B6D] mb-1.5 uppercase tracking-wider">{label}</p>
                {payload.map((p, idx) => (
                    <p key={idx} className="text-white flex justify-between gap-4">
                        <span>{p.name}:</span>
                        <span className="font-extrabold text-[#C89B6D]">
                            {p.name.toLowerCase().includes('revenue') ? formatCurrency(p.value) : p.value}
                        </span>
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

const Dashboard = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            const res = await api.get('/dashboard/stats');
            if (res.data && res.data.success) {
                setData(res.data);
            }
        } catch (err) {
            console.error('Failed to fetch dashboard data', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <div className="h-96 flex flex-col items-center justify-center space-y-4">
                <Loader2 className="text-[#C89B6D] animate-spin" size={48} />
                <p className="text-[#6B3E26] font-bold">Loading dashboard metrics...</p>
            </div>
        );
    }

    const stats = data?.stats || {
        totalRevenue: 0,
        dailyOrders: 0,
        dailyRevenue: 0,
        activeCustomers: 0,
        totalMenuItems: 0,
        menuGrowth: 0,
        totalTables: 0,
        occupiedTables: 0
    };

    const recentOrders = data?.recentOrders || [];
    const lowStockItems = data?.lowStockItems || [];
    const revenueOverTime = data?.revenueOverTime || [];
    const popularCategories = data?.popularCategories || [];

    const CHART_COLORS = ['#4B2E1E', '#6B3E26', '#C89B6D', '#B08968', '#D4A373', '#E9D8A6'];

    return (
        <div className="space-y-8 animate-fade-in relative block w-full">
            {/* Welcoming Header */}
            <div>
                <h1 className="text-3xl font-black text-[#4B2E1E] tracking-tight">Welcome back, {user?.name || user?.email}!</h1>
                <p className="text-[#C89B6D] font-bold mt-1">Here is a live summary of your cafe operations today.</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Revenue"
                    value={formatCurrency(stats.totalRevenue)}
                    icon={<DollarSign size={24} />}
                    subtext={`Today's Sales: ${formatCurrency(stats.dailyRevenue)}`}
                    highlight={stats.dailyRevenue > 0}
                />
                <StatCard
                    title="Daily Orders"
                    value={stats.dailyOrders}
                    icon={<ShoppingBag size={24} />}
                    subtext="Completed orders today"
                />
                <StatCard
                    title="Loyal Customers"
                    value={stats.activeCustomers}
                    icon={<Users size={24} />}
                    subtext="Registered in CRM"
                />
                <StatCard
                    title="Menu Items"
                    value={stats.totalMenuItems}
                    icon={<Coffee size={24} />}
                    subtext={stats.menuGrowth > 0 ? `+${stats.menuGrowth}% growth (30d)` : 'Menu catalog size'}
                    highlight={stats.menuGrowth > 0}
                />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Revenue Chart */}
                <div className="bg-white p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-[#F5E6D3] flex flex-col h-[380px]">
                    <div className="mb-4">
                        <h2 className="text-lg font-black text-[#4B2E1E]">Revenue Progression</h2>
                        <p className="text-xs text-[#C89B6D] font-bold">Daily gross revenue over the last 7 days</p>
                    </div>
                    <div className="flex-1 min-h-0">
                        {revenueOverTime.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-[#C89B6D] font-bold">No revenue data recorded yet.</div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={revenueOverTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#C89B6D" stopOpacity={0.4} />
                                            <stop offset="95%" stopColor="#C89B6D" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#F5E6D3" vertical={false} />
                                    <XAxis dataKey="date" stroke="#6B3E26" fontSize={11} fontWeight="bold" tickLine={false} />
                                    <YAxis stroke="#6B3E26" fontSize={11} fontWeight="bold" tickLine={false} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#6B3E26" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Popular Categories Chart */}
                <div className="bg-white p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-[#F5E6D3] flex flex-col h-[380px]">
                    <div className="mb-4">
                        <h2 className="text-lg font-black text-[#4B2E1E]">Menu Category Distribution</h2>
                        <p className="text-xs text-[#C89B6D] font-bold">Number of items per menu category</p>
                    </div>
                    <div className="flex-1 min-h-0">
                        {popularCategories.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-[#C89B6D] font-bold">No menu categories found.</div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={popularCategories} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#F5E6D3" vertical={false} />
                                    <XAxis dataKey="name" stroke="#6B3E26" fontSize={11} fontWeight="bold" tickLine={false} />
                                    <YAxis stroke="#6B3E26" fontSize={11} fontWeight="bold" tickLine={false} allowDecimals={false} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar dataKey="value" name="Items Count" radius={[6, 6, 0, 0]}>
                                        {popularCategories.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            </div>

            {/* Bottom Row - Lists Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Orders List */}
                <div className="bg-white p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-[#F5E6D3] lg:col-span-2">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-lg font-black text-[#4B2E1E]">Recent Orders</h2>
                            <p className="text-xs text-[#C89B6D] font-bold">Latest transactions completed in the cafe</p>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        {recentOrders.length === 0 ? (
                            <div className="text-center py-8 text-[#C89B6D] font-bold">No orders placed yet.</div>
                        ) : (
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-[#F5E6D3] text-[10px] font-black text-[#C89B6D] uppercase tracking-wider">
                                        <th className="pb-3">Customer</th>
                                        <th className="pb-3">Date</th>
                                        <th className="pb-3 text-right">Items</th>
                                        <th className="pb-3 text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#F5E6D3]/50">
                                    {recentOrders.map((order) => (
                                        <tr key={order._id} className="hover:bg-[#FAF7F2]/50 transition-colors">
                                            <td className="py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 rounded-full bg-[#C89B6D] text-white flex items-center justify-center font-black text-xs">
                                                        {order.customerId?.name ? order.customerId.name.charAt(0).toUpperCase() : 'G'}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-sm text-[#4B2E1E]">{order.customerId?.name || 'Walk-in Guest'}</p>
                                                        <p className="text-[10px] text-[#C89B6D] font-bold">{order.customerId?.phone || 'No Contact'}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 text-xs font-bold text-[#6B3E26]">
                                                {new Date(order.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="py-4 text-xs font-bold text-[#4B2E1E] text-right max-w-[150px] truncate" title={order.items.map(i => `${i.name} x${i.quantity}`).join(', ')}>
                                                {order.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}
                                            </td>
                                            <td className="py-4 font-black text-[#6B3E26] text-right text-sm">
                                                {formatCurrency(order.total)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* Low Stock Alerts */}
                <div className="bg-white p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-[#F5E6D3] flex flex-col">
                    <div className="mb-6">
                        <h2 className="text-lg font-black text-[#4B2E1E]">Low Stock Alerts</h2>
                        <p className="text-xs text-[#C89B6D] font-bold">Menu items running low on supply</p>
                    </div>

                    <div className="flex-1 space-y-4 overflow-y-auto max-h-[300px] pr-2">
                        {lowStockItems.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-12 text-[#C89B6D] gap-2">
                                <CheckCircle2 className="text-green-500" size={36} />
                                <p className="font-bold text-sm text-center">All menu items are fully stocked!</p>
                            </div>
                        ) : (
                            lowStockItems.map((item) => (
                                <div key={item._id} className="flex items-center justify-between p-3.5 bg-[#FAF7F2] border border-[#F5E6D3] rounded-xl hover:shadow-sm transition-shadow">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 bg-[#FAF7F2] border border-[#F5E6D3] rounded-lg flex items-center justify-center text-[#6B3E26]">
                                            <Coffee size={20} />
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm text-[#4B2E1E] leading-tight">{item.itemName || item.name}</p>
                                            <p className="text-[10px] text-[#C89B6D] font-bold mt-0.5 uppercase tracking-wider">{item.category}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="flex items-center gap-1.5 text-xs font-black text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100">
                                            <AlertTriangle size={12} />
                                            {item.stock} left
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
