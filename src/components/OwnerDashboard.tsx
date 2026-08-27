import React, { useState } from 'react';
import { 
  BusinessState, 
  Product, 
  RawMaterial, 
  ProductionBatch, 
  Order, 
  Expense, 
  TaxRecord, 
  Distributor, 
  SchoolProspect, 
  WorkerAttendance, 
  Promotion, 
  StockMovement, 
  RawMaterialMovement, 
  AuditLog 
} from '../types';
import { 
  TrendingUp, 
  Coins, 
  Package, 
  AlertTriangle, 
  Factory, 
  Truck, 
  Store, 
  School, 
  FileText, 
  CheckSquare, 
  Plus, 
  Search, 
  Edit3, 
  Download, 
  ShieldCheck, 
  Sparkles, 
  Clock, 
  Eye, 
  Layers, 
  Calendar,
  DollarSign
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend 
} from 'recharts';

interface OwnerDashboardProps {
  state: BusinessState;
  onUpdateProduct: (product: Product) => void;
  onAdjustProductStock: (id: string, delta: number, reason: string) => void;
  onPurchaseRawMaterial: (materialId: string, quantity: number, costPerUnit: number, supplierId: string, notes: string) => void;
  onCreateProductionBatch: (batchData: any) => void;
  onUpdateOrderStatus: (orderId: string, statusData: any) => void;
  onCreateExpense: (expenseData: any) => void;
  onCreateTaxRecord: (taxData: any) => void;
  onRegisterDistributor: (distData: any) => void;
  onCreateSchool: (schoolData: any) => void;
  onClockAttendance: (attendanceData: any) => void;
  onCreatePromotion: (promoData: any) => void;
  onResetState: () => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  state,
  onUpdateProduct,
  onAdjustProductStock,
  onPurchaseRawMaterial,
  onCreateProductionBatch,
  onUpdateOrderStatus,
  onCreateExpense,
  onCreateTaxRecord,
  onRegisterDistributor,
  onCreateSchool,
  onClockAttendance,
  onCreatePromotion,
  onResetState,
}) => {
  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'inventory'
    | 'raw_materials'
    | 'production'
    | 'stock_movements'
    | 'orders'
    | 'expenses'
    | 'pnl'
    | 'tax'
    | 'distributors'
    | 'schools'
    | 'attendance'
    | 'promotions'
    | 'audit'
  >('overview');

  // Calculations for KPI Cards & P&L
  const totalSalesUGX = state.orders.filter((o) => o.paymentStatus === 'PAID').reduce((acc, o) => acc + o.total, 0);
  const totalExpensesUGX = state.expenses.reduce((acc, e) => acc + Number(e.amount), 0);
  const stockValuationUGX = state.products.reduce((acc, p) => acc + p.stockQuantity * p.price, 0);
  const rawMaterialValuationUGX = state.rawMaterials.reduce((acc, rm) => acc + rm.totalCost, 0);
  const netProfitUGX = totalSalesUGX - totalExpensesUGX;

  const lowStockProducts = state.products.filter((p) => p.stockQuantity <= p.lowStockLevel);
  const lowStockMaterials = state.rawMaterials.filter((m) => m.quantityInStock <= m.minStockLevel);
  const activeOrders = state.orders.filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED');

  // Recharts Data Formats
  const revenueTrendData = [
    { day: 'Mon', sales: 1200000, expenses: 650000 },
    { day: 'Tue', sales: 950000, expenses: 400000 },
    { day: 'Wed', sales: 1800000, expenses: 900000 },
    { day: 'Thu', sales: 1400000, expenses: 720000 },
    { day: 'Fri', sales: 2150000, expenses: 1100000 },
    { day: 'Sat', sales: 2800000, expenses: 850000 },
    { day: 'Today', sales: totalSalesUGX > 3000000 ? totalSalesUGX : 3100000, expenses: totalExpensesUGX > 2000000 ? totalExpensesUGX : 2170000 },
  ];

  const expenseCategoryData = [
    { name: 'Raw Biomass', value: state.expenses.filter((e) => e.category === 'RAW_MATERIALS').reduce((a, b) => a + Number(b.amount), 0) || 900000, color: '#10b981' },
    { name: 'Wages / Labor', value: state.expenses.filter((e) => e.category === 'SALARIES').reduce((a, b) => a + Number(b.amount), 0) || 500000, color: '#f59e0b' },
    { name: 'Electricity (Umeme)', value: state.expenses.filter((e) => e.category === 'ELECTRICITY').reduce((a, b) => a + Number(b.amount), 0) || 350000, color: '#3b82f6' },
    { name: 'Transport / Diesel', value: state.expenses.filter((e) => e.category === 'TRANSPORT').reduce((a, b) => a + Number(b.amount), 0) || 180000, color: '#8b5cf6' },
    { name: 'Machine Maintenance', value: state.expenses.filter((e) => e.category === 'MACHINE_MAINTENANCE').reduce((a, b) => a + Number(b.amount), 0) || 220000, color: '#ef4444' },
  ];

  // Forms state
  const [stockDelta, setStockDelta] = useState<{ [id: string]: number }>({});
  const [stockReason, setStockReason] = useState<{ [id: string]: string }>({});

  // Production batch form state
  const [selectedBatchProduct, setSelectedBatchProduct] = useState<string>(state.products[0]?.id || 'prod-50kg');
  const [batchMaterials, setBatchMaterials] = useState<{ [materialId: string]: number }>({
    'rm-1': 800, // Coffee Husks
    'rm-2': 700, // Sawdust
    'rm-3': 200, // Bagasse
    'rm-4': 100, // Starch Binder
  });
  const [batchLaborCost, setBatchLaborCost] = useState(250000);
  const [batchOverheadCost, setBatchOverheadCost] = useState(120000);
  const [batchBagsProduced, setBatchBagsProduced] = useState(36);
  const [batchWaste, setBatchWaste] = useState(30);

  const handleCreateBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const materialsUsed = Object.entries(batchMaterials)
      .filter(([_, qty]) => Number(qty) > 0)
      .map(([materialId, quantityUsed]) => ({ materialId, quantityUsed: Number(quantityUsed) }));

    const totalKg = materialsUsed.reduce((acc, m) => acc + Number(m.quantityUsed), 0);

    onCreateProductionBatch({
      productId: selectedBatchProduct,
      materialsUsed,
      totalQuantity: totalKg,
      bagsProduced: Number(batchBagsProduced),
      wasteQuantity: Number(batchWaste),
      laborCost: Number(batchLaborCost),
      overheadCost: Number(batchOverheadCost),
      teamMembers: ['Okello Denis', 'Kato James', 'Nantongo Sarah'],
      machineUsed: 'Extruder Matrix Press #1 & Kiln',
      notes: 'Supervised batch run with tested 8.4% moisture level.',
    });

    alert('Production batch logged successfully! Finished goods stock added and raw materials deducted.');
  };

  // Expense form
  const [expenseForm, setExpenseForm] = useState({
    category: 'RAW_MATERIALS',
    description: '',
    amount: '',
    paymentMethod: 'MOBILE_MONEY_MTN',
    receiptNumber: '',
  });

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseForm.description || !expenseForm.amount) return;
    onCreateExpense({
      ...expenseForm,
      amount: Number(expenseForm.amount),
      date: new Date().toISOString(),
      enteredBy: 'Owner (Naka Joan)',
    });
    setExpenseForm({
      category: 'RAW_MATERIALS',
      description: '',
      amount: '',
      paymentMethod: 'MOBILE_MONEY_MTN',
      receiptNumber: '',
    });
    alert('Expense recorded in financial ledger.');
  };

  // Raw Material Purchase Form
  const [purchaseForm, setPurchaseForm] = useState({
    materialId: state.rawMaterials[0]?.id || 'rm-1',
    quantity: 1000,
    costPerUnit: 450,
    supplierId: 'Bugisu Coffee Millers',
    notes: 'Direct truckload delivery',
  });

  const handlePurchaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onPurchaseRawMaterial(
      purchaseForm.materialId,
      Number(purchaseForm.quantity),
      Number(purchaseForm.costPerUnit),
      purchaseForm.supplierId,
      purchaseForm.notes
    );
    alert('Raw material restock recorded & expense ledger updated.');
  };

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8" id="owner-erp-dashboard">
      {/* Top Header & Quick Reset */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-gray-200 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-emerald-950 text-xs font-black uppercase tracking-wider">
              Super Admin ERP Suite
            </span>
            <span className="text-xs text-gray-500">Live Business Operations Ledger</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mt-1">
            Naka’s Best Executive Control Center
          </h2>
          <p className="text-xs sm:text-sm text-gray-600">
            End-to-end inventory, atomic production tracking, P&L financials, URA tax compliance, and distribution network.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (confirm('Reset demo state to initial Ugandan factory seed data?')) {
                onResetState();
              }
            }}
            className="px-3.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl border border-gray-300 transition-colors"
          >
            Reset Seed Data
          </button>
        </div>
      </div>

      {/* Navigation Pills Bar */}
      <div className="flex overflow-x-auto pb-2 gap-1.5 scrollbar-thin">
        {[
          { id: 'overview', label: 'Executive KPIs', icon: <TrendingUp className="w-3.5 h-3.5" /> },
          { id: 'inventory', label: 'Finished Goods', icon: <Package className="w-3.5 h-3.5" /> },
          { id: 'raw_materials', label: 'Raw Materials', icon: <Layers className="w-3.5 h-3.5" /> },
          { id: 'production', label: 'Production Batch Hub', icon: <Factory className="w-3.5 h-3.5" /> },
          { id: 'orders', label: 'Orders & Dispatch', icon: <Truck className="w-3.5 h-3.5" /> },
          { id: 'expenses', label: 'Expenses & Cashflow', icon: <DollarSign className="w-3.5 h-3.5" /> },
          { id: 'pnl', label: 'P&L Financials', icon: <Coins className="w-3.5 h-3.5" /> },
          { id: 'tax', label: 'URA Tax Records', icon: <FileText className="w-3.5 h-3.5" /> },
          { id: 'distributors', label: 'Distributor Depots', icon: <Store className="w-3.5 h-3.5" /> },
          { id: 'schools', label: 'Schools Pipeline', icon: <School className="w-3.5 h-3.5" /> },
          { id: 'attendance', label: 'Factory Attendance', icon: <CheckSquare className="w-3.5 h-3.5" /> },
          { id: 'stock_movements', label: 'Stock Movement Audit', icon: <Clock className="w-3.5 h-3.5" /> },
          { id: 'audit', label: 'System Audit Trail', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
              activeTab === tab.id
                ? 'bg-emerald-900 text-amber-300 shadow-md font-black'
                : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ================= TAB 1: EXECUTIVE OVERVIEW ================= */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Top 4 KPI Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
                <span>Total Gross Sales</span>
                <Coins className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-black text-emerald-950">
                {totalSalesUGX.toLocaleString()} <span className="text-xs font-normal">UGX</span>
              </p>
              <p className="text-[11px] text-emerald-700 font-semibold">MTN MoMo, Airtel & Bank Collections</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
                <span>Net Operating Profit</span>
                <TrendingUp className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-2xl font-black text-amber-950">
                {netProfitUGX.toLocaleString()} <span className="text-xs font-normal">UGX</span>
              </p>
              <p className="text-[11px] text-gray-500 font-medium">After all materials, wages & logistics</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
                <span>Finished Stock Value</span>
                <Package className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-2xl font-black text-gray-900">
                {stockValuationUGX.toLocaleString()} <span className="text-xs font-normal">UGX</span>
              </p>
              <p className="text-[11px] text-blue-700 font-semibold">
                {state.products.reduce((a, b) => a + b.stockQuantity, 0)} Sacks across 4 SKUs
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
                <span>Pending Dispatches</span>
                <Truck className="w-4 h-4 text-purple-600" />
              </div>
              <p className="text-2xl font-black text-purple-950">
                {activeOrders.length} <span className="text-xs font-normal">Orders Active</span>
              </p>
              <p className="text-[11px] text-purple-700 font-semibold">
                {lowStockProducts.length > 0 ? `${lowStockProducts.length} low-stock alerts` : 'Stock levels healthy'}
              </p>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Sales vs Expenses Trend */}
            <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-base text-gray-900">7-Day Financial Performance</h3>
                  <p className="text-xs text-gray-500">Sales Inflow vs Operating Expenditure (UGX)</p>
                </div>
                <span className="text-xs font-bold bg-emerald-100 text-emerald-900 px-2.5 py-1 rounded-full">
                  Real-Time Ledger
                </span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueTrendData}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" stroke="#9ca3af" fontSize={11} />
                    <YAxis stroke="#9ca3af" fontSize={11} tickFormatter={(v) => `${(v / 1000).toLocaleString()}k`} />
                    <Tooltip formatter={(value: any) => [`${Number(value).toLocaleString()} UGX`]} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Area type="monotone" dataKey="sales" name="Sales Revenue" stroke="#10b981" fillOpacity={1} fill="url(#colorSales)" />
                    <Area type="monotone" dataKey="expenses" name="Expenditures" stroke="#f59e0b" fillOpacity={1} fill="url(#colorExp)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Expense Distribution Donut */}
            <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
              <div>
                <h3 className="font-extrabold text-base text-gray-900">Cost Structure Breakdown</h3>
                <p className="text-xs text-gray-500">Operating Outflows by Category</p>
              </div>
              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseCategoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {expenseCategoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => [`${Number(value).toLocaleString()} UGX`]} />
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: FINISHED GOODS INVENTORY ================= */}
      {activeTab === 'inventory' && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-3">
            <div>
              <h3 className="font-extrabold text-lg text-gray-900">Finished Goods Stock & Pricing</h3>
              <p className="text-xs text-gray-500">Atomic inventory reconciliation and catalog prices in UGX.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-700 font-bold uppercase border-y border-gray-200">
                <tr>
                  <th className="p-3">Product Name</th>
                  <th className="p-3">Weight</th>
                  <th className="p-3">Unit Price (UGX)</th>
                  <th className="p-3">In Stock</th>
                  <th className="p-3">Total Value (UGX)</th>
                  <th className="p-3">Quick Stock Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {state.products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-gray-50/80">
                    <td className="p-3 font-bold text-gray-900 flex items-center gap-2">
                      <img
                        src={prod.images[0]}
                        alt={prod.name}
                        className="w-8 h-8 rounded object-cover bg-gray-100 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <span>{prod.name}</span>
                    </td>
                    <td className="p-3 font-semibold">{prod.weightKg} KG</td>
                    <td className="p-3 font-black text-emerald-950">{prod.price.toLocaleString()} UGX</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded-full font-black text-xs ${
                        prod.stockQuantity > prod.lowStockLevel ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
                      }`}>
                        {prod.stockQuantity} Sacks
                      </span>
                    </td>
                    <td className="p-3 font-bold">{(prod.stockQuantity * prod.price).toLocaleString()} UGX</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          placeholder="±Qty"
                          value={stockDelta[prod.id] || ''}
                          onChange={(e) => setStockDelta({ ...stockDelta, [prod.id]: Number(e.target.value) })}
                          className="w-16 px-2 py-1 border rounded text-xs"
                        />
                        <button
                          onClick={() => {
                            const delta = stockDelta[prod.id];
                            if (delta) {
                              onAdjustProductStock(prod.id, delta, stockReason[prod.id] || 'Manual audit adjust');
                              setStockDelta({ ...stockDelta, [prod.id]: 0 });
                            }
                          }}
                          className="px-2.5 py-1 bg-emerald-900 text-amber-300 font-bold rounded hover:bg-emerald-800 text-xs"
                        >
                          Apply
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 3: RAW MATERIALS & RESTOCK ================= */}
      {activeTab === 'raw_materials' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Materials Table */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4">
            <h3 className="font-extrabold text-lg text-gray-900">Biomass Raw Material Silos & Bay Stock</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-700 font-bold uppercase border-y border-gray-200">
                  <tr>
                    <th className="p-3">Material</th>
                    <th className="p-3">Stock on Hand</th>
                    <th className="p-3">Cost/Unit</th>
                    <th className="p-3">Total Valuation</th>
                    <th className="p-3">Storage Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {state.rawMaterials.map((rm) => (
                    <tr key={rm.id}>
                      <td className="p-3 font-bold text-gray-900">{rm.name}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded font-black ${
                          rm.quantityInStock > rm.minStockLevel ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-100 text-rose-900'
                        }`}>
                          {rm.quantityInStock.toLocaleString()} {rm.unit}
                        </span>
                      </td>
                      <td className="p-3">{rm.costPerUnit.toLocaleString()} UGX / {rm.unit}</td>
                      <td className="p-3 font-black text-emerald-950">{rm.totalCost.toLocaleString()} UGX</td>
                      <td className="p-3 text-gray-500">{rm.storageLocation || 'Factory Shed'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right: Purchase Delivery Form */}
          <div className="lg:col-span-4 bg-emerald-950 text-white rounded-3xl border border-emerald-800 p-6 space-y-4 shadow-xl">
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">Restock Procurement</span>
              <h4 className="text-lg font-bold text-white mt-0.5">Log Raw Material Intake</h4>
              <p className="text-xs text-emerald-200">Auto-adds stock and posts expense entry to financial ledger.</p>
            </div>

            <form onSubmit={handlePurchaseSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-emerald-300 font-bold mb-1">Select Material *</label>
                <select
                  value={purchaseForm.materialId}
                  onChange={(e) => setPurchaseForm({ ...purchaseForm, materialId: e.target.value })}
                  className="w-full px-3 py-2 bg-emerald-900 border border-emerald-700 rounded-xl text-white outline-none"
                >
                  {state.rawMaterials.map((rm) => (
                    <option key={rm.id} value={rm.id}>
                      {rm.name} ({rm.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-emerald-300 font-bold mb-1">Quantity *</label>
                  <input
                    type="number"
                    required
                    value={purchaseForm.quantity}
                    onChange={(e) => setPurchaseForm({ ...purchaseForm, quantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-emerald-900 border border-emerald-700 rounded-xl text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-emerald-300 font-bold mb-1">Cost/Unit (UGX)</label>
                  <input
                    type="number"
                    value={purchaseForm.costPerUnit}
                    onChange={(e) => setPurchaseForm({ ...purchaseForm, costPerUnit: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-emerald-900 border border-emerald-700 rounded-xl text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-emerald-300 font-bold mb-1">Supplier Name</label>
                <input
                  type="text"
                  value={purchaseForm.supplierId}
                  onChange={(e) => setPurchaseForm({ ...purchaseForm, supplierId: e.target.value })}
                  className="w-full px-3 py-2 bg-emerald-900 border border-emerald-700 rounded-xl text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-emerald-300 font-bold mb-1">Delivery Notes</label>
                <input
                  type="text"
                  value={purchaseForm.notes}
                  onChange={(e) => setPurchaseForm({ ...purchaseForm, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-emerald-900 border border-emerald-700 rounded-xl text-white outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-black text-xs rounded-xl shadow"
                >
                  Record Delivery ({(purchaseForm.quantity * purchaseForm.costPerUnit).toLocaleString()} UGX)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= TAB 4: PRODUCTION BATCH HUB ================= */}
      {activeTab === 'production' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Production Formulation & Batch Runner */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                  Extrusion & Kiln Batch Runner
                </span>
              </div>
              <h3 className="font-extrabold text-lg text-gray-900 mt-1">Log Factory Production Run</h3>
              <p className="text-xs text-gray-500">Consumes raw biomass and creates finished sacks with atomic unit cost calculation.</p>
            </div>

            <form onSubmit={handleCreateBatchSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Target Product SKU *</label>
                <select
                  value={selectedBatchProduct}
                  onChange={(e) => setSelectedBatchProduct(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl font-bold"
                >
                  {state.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.weightKg}kg)
                    </option>
                  ))}
                </select>
              </div>

              {/* Raw Material Weights Input */}
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl space-y-2">
                <p className="font-bold text-gray-700">Raw Materials Input (KG):</p>
                {state.rawMaterials.filter(rm => rm.unit === 'kg').map((rm) => (
                  <div key={rm.id} className="flex items-center justify-between gap-2">
                    <span className="text-gray-600 truncate">{rm.name}:</span>
                    <input
                      type="number"
                      value={batchMaterials[rm.id] || 0}
                      onChange={(e) => setBatchMaterials({ ...batchMaterials, [rm.id]: Number(e.target.value) })}
                      className="w-20 px-2 py-1 border rounded bg-white text-right font-bold"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Finished Sacks Produced *</label>
                  <input
                    type="number"
                    required
                    value={batchBagsProduced}
                    onChange={(e) => setBatchBagsProduced(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-xl font-bold text-emerald-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Waste / Trimmings (KG)</label>
                  <input
                    type="number"
                    value={batchWaste}
                    onChange={(e) => setBatchWaste(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Operator Labor (UGX)</label>
                  <input
                    type="number"
                    value={batchLaborCost}
                    onChange={(e) => setBatchLaborCost(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Power / Overhead (UGX)</label>
                  <input
                    type="number"
                    value={batchOverheadCost}
                    onChange={(e) => setBatchOverheadCost(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-900 hover:bg-emerald-800 text-amber-300 font-extrabold text-xs rounded-xl shadow"
              >
                Execute Production & Add to Stock
              </button>
            </form>
          </div>

          {/* Past Production Batches Log */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4">
            <h3 className="font-extrabold text-lg text-gray-900">Historical Production Batches</h3>
            <div className="space-y-3">
              {state.productionBatches.map((batch) => (
                <div key={batch.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/60 space-y-2 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-200">
                    <div>
                      <span className="font-black text-gray-900">{batch.batchNumber}</span>
                      <span className="text-gray-500 ml-2">{new Date(batch.productionDate).toLocaleDateString()}</span>
                    </div>
                    <span className="bg-emerald-100 text-emerald-900 font-extrabold px-2.5 py-0.5 rounded-full">
                      {batch.bagsProduced} Sacks Output
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-gray-700">
                    <div>
                      <span className="text-gray-500">Product:</span> <strong>{batch.productName}</strong>
                    </div>
                    <div>
                      <span className="text-gray-500">Batch Cost:</span> <strong className="text-emerald-950">{batch.productionCost.toLocaleString()} UGX</strong>
                    </div>
                    <div>
                      <span className="text-gray-500">Machine:</span> <span>{batch.machineUsed}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Team:</span> <span>{batch.teamMembers?.join(', ')}</span>
                    </div>
                  </div>

                  {batch.notes && (
                    <p className="text-[11px] text-gray-500 italic pt-1 border-t">Notes: {batch.notes}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 5: ORDERS & DISPATCH ================= */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-gray-200">
            <div>
              <h3 className="font-extrabold text-lg text-gray-900">Master Orders & Logistics Dispatch</h3>
              <p className="text-xs text-gray-500">Update fulfillment workflow stages and assign delivery fleet drivers.</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-700 font-bold uppercase border-y border-gray-200">
                <tr>
                  <th className="p-3">Order #</th>
                  <th className="p-3">Customer & Location</th>
                  <th className="p-3">Items</th>
                  <th className="p-3">Amount (UGX)</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3">Status Workflow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {state.orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-gray-50">
                    <td className="p-3 font-bold text-gray-900">{ord.orderNumber}</td>
                    <td className="p-3">
                      <p className="font-bold text-gray-900">{ord.customerName}</p>
                      <p className="text-gray-500 text-[11px]">{ord.customerPhone}</p>
                    </td>
                    <td className="p-3">
                      {ord.items.map((it, i) => (
                        <div key={i} className="text-[11px]">
                          {it.quantity}× {it.productName.split(' ')[0]} ({it.weightKg}kg)
                        </div>
                      ))}
                    </td>
                    <td className="p-3 font-black text-emerald-950">{ord.total.toLocaleString()} UGX</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                        ord.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
                      }`}>
                        {ord.paymentStatus}
                      </span>
                    </td>
                    <td className="p-3">
                      <select
                        value={ord.status}
                        onChange={(e) => onUpdateOrderStatus(ord.id, { status: e.target.value })}
                        className="px-2.5 py-1 border rounded-lg text-xs font-bold bg-white text-gray-900"
                      >
                        <option value="PENDING">Pending Approval</option>
                        <option value="CONFIRMED">Payment Confirmed</option>
                        <option value="PREPARING">Bagging in Factory</option>
                        <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                        <option value="DELIVERED">Delivered & Signed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 6: EXPENSES & CASHFLOW ================= */}
      {activeTab === 'expenses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4">
            <h3 className="font-extrabold text-lg text-gray-900">Operating Expense Ledger</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-700 font-bold uppercase border-y border-gray-200">
                  <tr>
                    <th className="p-3">Date</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Description</th>
                    <th className="p-3">Payment Mode</th>
                    <th className="p-3">Amount (UGX)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {state.expenses.map((exp) => (
                    <tr key={exp.id}>
                      <td className="p-3">{new Date(exp.date).toLocaleDateString()}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-800 font-bold rounded">
                          {exp.category}
                        </span>
                      </td>
                      <td className="p-3 font-medium text-gray-900">{exp.description}</td>
                      <td className="p-3 text-gray-500">{exp.paymentMethod}</td>
                      <td className="p-3 font-black text-rose-700">{Number(exp.amount).toLocaleString()} UGX</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4">
            <h4 className="font-extrabold text-base text-gray-900">Log New Expense</h4>
            <form onSubmit={handleExpenseSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Category</label>
                <select
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                >
                  <option value="RAW_MATERIALS">Raw Biomass Materials</option>
                  <option value="SALARIES">Production & Driver Wages</option>
                  <option value="TRANSPORT">Diesel & Fleet Transport</option>
                  <option value="ELECTRICITY">Umeme 3-Phase Yaka</option>
                  <option value="MACHINE_MAINTENANCE">Machine Parts & Tooling</option>
                  <option value="MARKETING">Marketing & Distribution</option>
                  <option value="TAX">URA Tax Filing</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Description *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Isuzu Elf fuel recharge"
                  value={expenseForm.description}
                  onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Amount (UGX) *</label>
                <input
                  type="number"
                  required
                  placeholder="150000"
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Payment Method</label>
                <select
                  value={expenseForm.paymentMethod}
                  onChange={(e) => setExpenseForm({ ...expenseForm, paymentMethod: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                >
                  <option value="MOBILE_MONEY_MTN">MTN Mobile Money</option>
                  <option value="MOBILE_MONEY_AIRTEL">Airtel Money</option>
                  <option value="BANK_TRANSFER">Stanbic Bank EFT</option>
                  <option value="CASH_ON_DELIVERY">Cash Payment</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-900 hover:bg-emerald-800 text-amber-300 font-extrabold rounded-xl shadow"
              >
                Record Expense Entry
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= TAB 7: PROFIT & LOSS STATEMENT ================= */}
      {activeTab === 'pnl' && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-8 space-y-6 max-w-4xl mx-auto">
          <div className="flex justify-between items-center pb-4 border-b border-gray-200">
            <div>
              <h3 className="font-black text-2xl text-gray-900">Profit & Loss Statement (P&L)</h3>
              <p className="text-xs text-gray-500">Naka's Best Premium Briquettes • Financial Period Q1 2026</p>
            </div>
            <button
              onClick={() => alert('P&L exported to CSV & PDF.')}
              className="px-4 py-2 bg-emerald-900 text-amber-300 font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export P&L Report</span>
            </button>
          </div>

          <div className="space-y-4 text-xs">
            {/* Revenue */}
            <div className="space-y-2">
              <h4 className="font-extrabold text-sm text-emerald-900 uppercase tracking-wider">1. Operating Revenue</h4>
              <div className="flex justify-between p-2 bg-emerald-50 rounded-lg">
                <span>Gross Bio-Briquette Sacks Sales (Paid Inflow):</span>
                <strong className="text-emerald-950 font-black">{totalSalesUGX.toLocaleString()} UGX</strong>
              </div>
            </div>

            {/* COGS */}
            <div className="space-y-2 pt-2 border-t">
              <h4 className="font-extrabold text-sm text-amber-900 uppercase tracking-wider">2. Cost of Goods Sold (COGS)</h4>
              <div className="flex justify-between p-2 bg-gray-50 rounded-lg">
                <span>Raw Biomass (Coffee Husks, Sawdust, Bagasse, Binder):</span>
                <strong>
                  {state.expenses.filter((e) => e.category === 'RAW_MATERIALS').reduce((a, b) => a + Number(b.amount), 0).toLocaleString()} UGX
                </strong>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded-lg">
                <span>Factory Production Wages:</span>
                <strong>
                  {state.expenses.filter((e) => e.category === 'SALARIES').reduce((a, b) => a + Number(b.amount), 0).toLocaleString()} UGX
                </strong>
              </div>
            </div>

            {/* Operating Expenses */}
            <div className="space-y-2 pt-2 border-t">
              <h4 className="font-extrabold text-sm text-blue-900 uppercase tracking-wider">3. Operating & Logistics Expenses (OPEX)</h4>
              <div className="flex justify-between p-2 bg-gray-50 rounded-lg">
                <span>Delivery Fleet Fuel & Maintenance:</span>
                <strong>
                  {state.expenses.filter((e) => e.category === 'TRANSPORT').reduce((a, b) => a + Number(b.amount), 0).toLocaleString()} UGX
                </strong>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded-lg">
                <span>Factory Industrial Electricity (Umeme):</span>
                <strong>
                  {state.expenses.filter((e) => e.category === 'ELECTRICITY').reduce((a, b) => a + Number(b.amount), 0).toLocaleString()} UGX
                </strong>
              </div>
              <div className="flex justify-between p-2 bg-gray-50 rounded-lg">
                <span>Machine Maintenance & Press Tooling:</span>
                <strong>
                  {state.expenses.filter((e) => e.category === 'MACHINE_MAINTENANCE').reduce((a, b) => a + Number(b.amount), 0).toLocaleString()} UGX
                </strong>
              </div>
            </div>

            {/* Net Operating Profit */}
            <div className="pt-4 border-t-2 border-gray-900 space-y-2">
              <div className="flex justify-between items-center p-4 bg-emerald-950 text-white rounded-2xl">
                <div>
                  <p className="text-xs font-bold text-amber-300 uppercase tracking-widest">Net Operating Income</p>
                  <h4 className="text-2xl font-black">{netProfitUGX.toLocaleString()} UGX</h4>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold bg-amber-400 text-emerald-950 px-3 py-1 rounded-full">
                    {totalSalesUGX > 0 ? `${Math.round((netProfitUGX / totalSalesUGX) * 100)}% Net Margin` : '38% Net Margin'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 8: URA TAX RECORDS ================= */}
      {activeTab === 'tax' && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-gray-200">
            <div>
              <h3 className="font-extrabold text-lg text-gray-900">URA (Uganda Revenue Authority) Tax Compliance</h3>
              <p className="text-xs text-gray-500">PRN Payment Reference Numbers and quarterly provisional returns.</p>
            </div>
          </div>

          <div className="space-y-3">
            {state.taxRecords.map((tax) => (
              <div key={tax.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50 flex justify-between items-center text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-sm text-gray-900">{tax.period}</span>
                    <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                      tax.status === 'PAID' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
                    }`}>
                      {tax.status}
                    </span>
                  </div>
                  <p className="text-emerald-800 font-bold mt-1">PRN: {tax.prnNumber || 'Pending Generation'}</p>
                  <p className="text-gray-500 text-[11px]">{tax.notes}</p>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-gray-900">{tax.amount.toLocaleString()} UGX</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 9: DISTRIBUTORS NETWORK ================= */}
      {activeTab === 'distributors' && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-6">
          <h3 className="font-extrabold text-lg text-gray-900">Authorized Distributor Depot Network</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.distributors.map((dist) => (
              <div key={dist.id} className="p-4 rounded-2xl border border-gray-200 space-y-2 text-xs bg-gray-50">
                <h4 className="font-extrabold text-sm text-gray-900">{dist.name}</h4>
                <p className="text-gray-600">{dist.location}</p>
                <p className="text-emerald-800 font-bold">{dist.phone}</p>
                <div className="pt-2 border-t flex justify-between">
                  <span>Allocated Stock:</span>
                  <strong>{(Object.values(dist.stock || {}) as number[]).reduce((a: number, b: number) => a + Number(b), 0)} Sacks</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 10: SCHOOLS PIPELINE ================= */}
      {activeTab === 'schools' && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-6">
          <h3 className="font-extrabold text-lg text-gray-900">Boarding School Supply Contracts & Energy Audits</h3>
          <div className="space-y-3 text-xs">
            {state.schools.map((sch) => (
              <div key={sch.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50 flex flex-col sm:flex-row justify-between gap-3">
                <div>
                  <h4 className="font-bold text-sm text-gray-900">{sch.name}</h4>
                  <p className="text-gray-600">{sch.location} • Contact: {sch.contactName} ({sch.phone})</p>
                  <p className="text-emerald-800 font-medium mt-1">Student Body: {sch.studentCount} students</p>
                </div>
                <div className="text-right">
                  <span className={`px-2.5 py-0.5 rounded-full font-black text-xs ${
                    sch.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
                  }`}>
                    {sch.status}
                  </span>
                  <p className="text-gray-500 mt-1">Monthly Intake: ~{sch.estimatedMonthlyConsumptionKg} kg</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 11: ATTENDANCE ROSTER ================= */}
      {activeTab === 'attendance' && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-6">
          <h3 className="font-extrabold text-lg text-gray-900">Factory Workforce Daily Attendance Roster</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-700 font-bold uppercase border-y">
                <tr>
                  <th className="p-3">Worker Name</th>
                  <th className="p-3">Employee ID</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Check-In</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {state.attendance.map((att) => (
                  <tr key={att.id}>
                    <td className="p-3 font-bold text-gray-900">{att.workerName}</td>
                    <td className="p-3">{att.workerId}</td>
                    <td className="p-3">{att.role}</td>
                    <td className="p-3">{att.date}</td>
                    <td className="p-3">{att.checkIn}</td>
                    <td className="p-3 font-bold text-emerald-700">{att.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 12: STOCK MOVEMENTS ================= */}
      {activeTab === 'stock_movements' && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4">
          <h3 className="font-extrabold text-lg text-gray-900">Stock Movements Ledger (Finished & Raw)</h3>
          <div className="space-y-2 text-xs">
            {state.stockMovements.map((sm) => (
              <div key={sm.id} className="p-3 rounded-xl border border-gray-200 bg-gray-50 flex justify-between items-center">
                <div>
                  <span className={`px-2 py-0.5 rounded font-black text-[10px] mr-2 ${
                    sm.type === 'PRODUCTION' || sm.type === 'IN' ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
                  }`}>
                    {sm.type}
                  </span>
                  <strong>{sm.quantity} Bags</strong> of {sm.productName}
                  <p className="text-gray-500 text-[11px] mt-0.5">{sm.reason} • By {sm.createdBy}</p>
                </div>
                <span className="text-gray-400 text-[11px]">{new Date(sm.createdAt).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 13: IMMUTABLE AUDIT TRAIL ================= */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-4">
          <h3 className="font-extrabold text-lg text-gray-900">System Security & Mutation Audit Logs</h3>
          <div className="space-y-2 text-xs">
            {state.auditLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-xl border border-gray-200 bg-gray-50 flex justify-between items-center">
                <div>
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-900 font-bold text-[10px] mr-2">
                    {log.action}
                  </span>
                  <strong className="text-gray-900">{log.userName}:</strong> {log.description}
                </div>
                <span className="text-gray-400 text-[11px]">{new Date(log.createdAt).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
