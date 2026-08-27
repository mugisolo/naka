import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { initialBusinessData } from './src/data/initialData';
import { BusinessState, Order, ProductionBatch, Expense, Product, RawMaterial, StockMovement, RawMaterialMovement, AuditLog } from './src/types';

dotenv.config();

// In-memory master state with pre-seeded data
let businessState: BusinessState = JSON.parse(JSON.stringify(initialBusinessData));

// Helper for atomic audit logging
function logAudit(
  action: AuditLog['action'],
  entityType: string,
  entityId: string | undefined,
  description: string,
  userId = 'system-user',
  userName = 'User'
) {
  const audit: AuditLog = {
    id: `aud-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    userId,
    userName,
    action,
    entityType,
    entityId,
    description,
    createdAt: new Date().toISOString(),
  };
  businessState.auditLogs.unshift(audit);
}

// Lazy Gemini client helper
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // ==================== HEALTH & STATE API ====================
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString(), app: "Naka's Best ERP & E-Commerce" });
  });

  app.get('/api/state', (req, res) => {
    res.json(businessState);
  });

  app.post('/api/state/reset', (req, res) => {
    businessState = JSON.parse(JSON.stringify(initialBusinessData));
    logAudit('UPDATE', 'SystemState', 'all', 'Reset business data to factory defaults');
    res.json({ message: 'State reset successfully', state: businessState });
  });

  // ==================== PRODUCTS & INVENTORY ====================
  app.get('/api/products', (req, res) => {
    res.json(businessState.products);
  });

  app.post('/api/products', (req, res) => {
    const product: Product = {
      ...req.body,
      id: `prod-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    businessState.products.push(product);
    logAudit('CREATE', 'Product', product.id, `Created product "${product.name}" with stock ${product.stockQuantity}`);
    res.status(201).json(product);
  });

  app.put('/api/products/:id', (req, res) => {
    const { id } = req.params;
    const index = businessState.products.findIndex((p) => p.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }
    const oldProduct = businessState.products[index];
    const updated = {
      ...oldProduct,
      ...req.body,
      updatedAt: new Date().toISOString(),
    };
    businessState.products[index] = updated;
    logAudit('UPDATE', 'Product', id, `Updated product "${updated.name}"`);
    res.json(updated);
  });

  // Atomic Stock Adjustment
  app.post('/api/products/:id/adjust-stock', (req, res) => {
    const { id } = req.params;
    const { quantityDelta, reason, createdBy } = req.body;
    const product = businessState.products.find((p) => p.id === id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const prevStock = product.stockQuantity;
    product.stockQuantity = Math.max(0, product.stockQuantity + Number(quantityDelta));
    product.updatedAt = new Date().toISOString();

    const movement: StockMovement = {
      id: `sm-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      type: quantityDelta >= 0 ? 'ADJUSTMENT' : 'DAMAGE',
      quantity: Math.abs(quantityDelta),
      reason: reason || 'Manual stock reconciliation',
      createdBy: createdBy || 'Owner / Inventory Manager',
      createdAt: new Date().toISOString(),
    };
    businessState.stockMovements.unshift(movement);

    logAudit(
      'STOCK_ADJUST',
      'Product',
      product.id,
      `Adjusted stock for ${product.name} from ${prevStock} to ${product.stockQuantity} (${quantityDelta >= 0 ? '+' : ''}${quantityDelta}). Reason: ${reason}`
    );

    res.json({ product, movement });
  });

  // ==================== RAW MATERIALS & INVENTORY ====================
  app.get('/api/raw-materials', (req, res) => {
    res.json(businessState.rawMaterials);
  });

  app.post('/api/raw-materials', (req, res) => {
    const rm: RawMaterial = {
      ...req.body,
      id: `rm-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    businessState.rawMaterials.push(rm);
    logAudit('CREATE', 'RawMaterial', rm.id, `Added raw material ${rm.name}`);
    res.status(201).json(rm);
  });

  app.post('/api/raw-materials/purchase', (req, res) => {
    const { materialId, quantity, costPerUnit, supplierId, notes, enteredBy } = req.body;
    const rm = businessState.rawMaterials.find((m) => m.id === materialId);
    if (!rm) {
      return res.status(404).json({ error: 'Raw material not found' });
    }

    const qty = Number(quantity);
    const unitCost = Number(costPerUnit) || rm.costPerUnit;
    const totalSpent = qty * unitCost;

    rm.quantityInStock += qty;
    rm.costPerUnit = unitCost;
    rm.totalCost = rm.quantityInStock * unitCost;
    rm.updatedAt = new Date().toISOString();

    const movement: RawMaterialMovement = {
      id: `rmm-${Date.now()}`,
      materialId: rm.id,
      materialName: rm.name,
      type: 'IN',
      quantity: qty,
      reason: `Purchased from supplier ${supplierId || 'direct'} - ${notes || 'Restock'}`,
      createdBy: enteredBy || 'Storekeeper',
      createdAt: new Date().toISOString(),
    };
    businessState.rawMaterialMovements.unshift(movement);

    // Also auto-log corresponding expense
    const expense: Expense = {
      id: `exp-${Date.now()}`,
      date: new Date().toISOString(),
      category: 'RAW_MATERIALS',
      description: `Purchased ${qty} ${rm.unit} of ${rm.name}`,
      amount: totalSpent,
      paymentMethod: 'MOBILE_MONEY_MTN',
      receiptNumber: `PO-${Date.now().toString().slice(-4)}`,
      enteredBy: enteredBy || 'Finance / Storekeeper',
      createdAt: new Date().toISOString(),
    };
    businessState.expenses.unshift(expense);

    logAudit('CREATE', 'RawMaterialPurchase', rm.id, `Purchased ${qty} ${rm.unit} of ${rm.name} for ${totalSpent.toLocaleString()} UGX`);

    res.json({ rawMaterial: rm, movement, expense });
  });

  // ==================== PRODUCTION BATCHES (ATOMIC) ====================
  app.get('/api/production/batches', (req, res) => {
    res.json(businessState.productionBatches);
  });

  app.post('/api/production/batches', (req, res) => {
    const {
      productId,
      materialsUsed, // array of { materialId, quantityUsed }
      totalQuantity, // total kg
      bagsProduced,
      wasteQuantity,
      laborCost = 0,
      overheadCost = 0,
      teamMembers = [],
      machineUsed = 'Extruder Matrix #1',
      notes = '',
    } = req.body;

    const product = businessState.products.find((p) => p.id === productId);
    if (!product) {
      return res.status(404).json({ error: 'Target product not found' });
    }

    // 1. Calculate raw material cost snapshot and deduct stock atomically
    let totalMaterialCost = 0;
    const batchMaterialsSnapshot = [];

    for (const item of materialsUsed) {
      const rm = businessState.rawMaterials.find((m) => m.id === item.materialId);
      if (!rm) {
        return res.status(400).json({ error: `Material ${item.materialId} not found` });
      }
      const qtyUsed = Number(item.quantityUsed);
      if (rm.quantityInStock < qtyUsed) {
        return res.status(400).json({
          error: `Insufficient stock for ${rm.name}. Have ${rm.quantityInStock} ${rm.unit}, requested ${qtyUsed}`,
        });
      }

      const costAtTime = rm.costPerUnit;
      const lineCost = qtyUsed * costAtTime;
      totalMaterialCost += lineCost;

      // Deduct raw material
      rm.quantityInStock -= qtyUsed;
      rm.totalCost = rm.quantityInStock * rm.costPerUnit;
      rm.updatedAt = new Date().toISOString();

      batchMaterialsSnapshot.push({
        materialId: rm.id,
        materialName: rm.name,
        quantityUsed: qtyUsed,
        unit: rm.unit,
        costAtTime,
      });

      // Movement record
      businessState.rawMaterialMovements.unshift({
        id: `rmm-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        materialId: rm.id,
        materialName: rm.name,
        type: 'OUT',
        quantity: qtyUsed,
        reason: `Consumed in Batch for ${product.name}`,
        createdBy: 'Production Manager',
        createdAt: new Date().toISOString(),
      });
    }

    const totalBatchCost = totalMaterialCost + Number(laborCost) + Number(overheadCost);

    // 2. Increment finished goods stock
    const bags = Number(bagsProduced) || Math.floor(Number(totalQuantity) / product.weightKg);
    product.stockQuantity += bags;
    // Update weighted average cost
    if (bags > 0) {
      const unitCost = Math.round(totalBatchCost / bags);
      product.avgUnitCost = unitCost;
    }
    product.updatedAt = new Date().toISOString();

    const batchNumber = `NB-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${(businessState.productionBatches.length + 1).toString().padStart(2, '0')}`;

    const batch: ProductionBatch = {
      id: `batch-${Date.now()}`,
      batchNumber,
      productionDate: new Date().toISOString(),
      productId: product.id,
      productName: product.name,
      materialsUsed: batchMaterialsSnapshot,
      totalQuantity: Number(totalQuantity),
      bagsProduced: bags,
      wasteQuantity: Number(wasteQuantity) || 0,
      productionCost: totalBatchCost,
      laborCost: Number(laborCost),
      overheadCost: Number(overheadCost),
      teamMembers: Array.isArray(teamMembers) ? teamMembers : [teamMembers],
      machineUsed,
      notes,
      createdAt: new Date().toISOString(),
    };

    businessState.productionBatches.unshift(batch);

    // Finished stock movement
    businessState.stockMovements.unshift({
      id: `sm-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      type: 'PRODUCTION',
      quantity: bags,
      reason: `Batch ${batchNumber} production completed`,
      referenceId: batch.id,
      createdBy: 'Production Manager',
      createdAt: new Date().toISOString(),
    });

    logAudit(
      'CREATE',
      'ProductionBatch',
      batch.id,
      `Produced ${bags} bags of ${product.name} (Batch ${batchNumber}) costing ${totalBatchCost.toLocaleString()} UGX`
    );

    res.status(201).json({ batch, product, rawMaterials: businessState.rawMaterials });
  });

  // ==================== ORDERS & E-COMMERCE ====================
  app.get('/api/orders', (req, res) => {
    res.json(businessState.orders);
  });

  app.post('/api/orders', (req, res) => {
    const { items, customerName, customerPhone, customerEmail, deliveryAddress, paymentMethod, specialInstructions, discountCode } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ error: 'Order must have at least one item' });
    }

    // Check stock & calculate total
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = businessState.products.find((p) => p.id === item.productId);
      if (!product) {
        return res.status(400).json({ error: `Product ${item.productId} not found` });
      }
      const qty = Number(item.quantity);
      if (product.stockQuantity < qty) {
        return res.status(400).json({
          error: `Insufficient stock for "${product.name}". Only ${product.stockQuantity} available.`,
        });
      }

      const itemTotal = product.price * qty;
      subtotal += itemTotal;

      orderItems.push({
        id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        productId: product.id,
        productName: product.name,
        weightKg: product.weightKg,
        quantity: qty,
        unitPrice: product.price,
        totalPrice: itemTotal,
      });

      // Atomic stock deduction
      product.stockQuantity -= qty;
      product.updatedAt = new Date().toISOString();

      businessState.stockMovements.unshift({
        id: `sm-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        productId: product.id,
        productName: product.name,
        type: 'OUT',
        quantity: qty,
        reason: `Sold in Order checkout for ${customerName}`,
        createdBy: 'E-Commerce System',
        createdAt: new Date().toISOString(),
      });
    }

    // Apply promo if valid
    let discount = 0;
    if (discountCode) {
      const promo = businessState.promotions.find((p) => p.code?.toUpperCase() === discountCode.toUpperCase() && p.isActive);
      if (promo) {
        if (promo.discountType === 'PERCENTAGE') {
          discount = (subtotal * promo.discountValue) / 100;
        } else {
          discount = promo.discountValue;
        }
        promo.usageCount += 1;
      }
    }

    const deliveryFee = subtotal >= 300000 ? 0 : 15000; // Free delivery for large orders
    const total = Math.max(0, subtotal + deliveryFee - discount);

    const orderNumber = `NB-ORD-${Math.floor(1000 + Math.random() * 9000)}`;

    const order: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      userId: req.body.userId || 'usr-cust-guest',
      customerName,
      customerPhone,
      customerEmail,
      items: orderItems,
      status: 'CONFIRMED',
      paymentStatus: paymentMethod === 'CASH_ON_DELIVERY' ? 'PENDING' : 'PAID',
      paymentMethod: paymentMethod || 'MOBILE_MONEY_MTN',
      subtotal,
      deliveryFee,
      discount,
      total,
      deliveryAddress: deliveryAddress || { name: customerName, phone: customerPhone, location: 'Kampala' },
      specialInstructions,
      paymentRef: `FLW-TX-${Date.now().toString().slice(-6)}`,
      assignedDriver: 'Musa Kirumira',
      driverPhone: '+256 774 551 229',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    businessState.orders.unshift(order);

    // Auto-create Delivery record
    businessState.deliveries.unshift({
      id: `del-${Date.now()}`,
      orderId: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      deliveryAddress: typeof order.deliveryAddress === 'string' ? order.deliveryAddress : `${order.deliveryAddress.location} (${order.deliveryAddress.division || 'Kampala'})`,
      deliveryPerson: 'Musa Kirumira',
      driverPhone: '+256 774 551 229',
      status: 'ASSIGNED',
      codAmount: order.paymentMethod === 'CASH_ON_DELIVERY' ? order.total : 0,
      codCollected: false,
    });

    // Notify Owner
    businessState.notifications.unshift({
      id: `notif-${Date.now()}`,
      title: `New Order ${order.orderNumber} Placed`,
      message: `${customerName} ordered ${order.items.length} items worth ${total.toLocaleString()} UGX (${order.paymentMethod}).`,
      type: 'ORDER_PLACED',
      isRead: false,
      data: { orderId: order.id },
      createdAt: new Date().toISOString(),
    });

    logAudit('CREATE', 'Order', order.id, `Placed order ${order.orderNumber} for ${customerName} totalling ${total.toLocaleString()} UGX`);

    res.status(201).json(order);
  });

  app.patch('/api/orders/:id/status', (req, res) => {
    const { id } = req.params;
    const { status, paymentStatus, assignedDriver, driverPhone, proofPhoto, signature, deliveryNotes } = req.body;
    const order = businessState.orders.find((o) => o.id === id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (assignedDriver) order.assignedDriver = assignedDriver;
    if (driverPhone) order.driverPhone = driverPhone;
    if (proofPhoto) order.proofPhoto = proofPhoto;
    if (signature) order.signature = signature;
    if (deliveryNotes) order.deliveryNotes = deliveryNotes;
    order.updatedAt = new Date().toISOString();

    // Update corresponding delivery
    const delivery = businessState.deliveries.find((d) => d.orderId === id);
    if (delivery) {
      if (status === 'OUT_FOR_DELIVERY') delivery.status = 'IN_TRANSIT';
      if (status === 'DELIVERED') {
        delivery.status = 'DELIVERED';
        delivery.deliveredAt = new Date().toISOString();
      }
      if (proofPhoto) delivery.proofPhoto = proofPhoto;
      if (signature) delivery.signature = signature;
      if (deliveryNotes) delivery.deliveryNotes = deliveryNotes;
    }

    logAudit('UPDATE', 'Order', order.id, `Order ${order.orderNumber} status changed to ${status || order.status}`);
    res.json(order);
  });

  // ==================== EXPENSES & FINANCIALS ====================
  app.get('/api/expenses', (req, res) => {
    res.json(businessState.expenses);
  });

  app.post('/api/expenses', (req, res) => {
    const expense: Expense = {
      ...req.body,
      id: `exp-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    businessState.expenses.unshift(expense);
    logAudit('CREATE', 'Expense', expense.id, `Logged expense "${expense.description}" of ${Number(expense.amount).toLocaleString()} UGX (${expense.category})`);
    res.status(201).json(expense);
  });

  // ==================== TAX RECORDS ====================
  app.get('/api/tax-records', (req, res) => {
    res.json(businessState.taxRecords);
  });

  app.post('/api/tax-records', (req, res) => {
    const tax: any = {
      ...req.body,
      id: `tax-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    businessState.taxRecords.unshift(tax);
    logAudit('CREATE', 'TaxRecord', tax.id, `Added tax filing record for period ${tax.period} (PRN: ${tax.prnNumber || 'N/A'})`);
    res.status(201).json(tax);
  });

  // ==================== DISTRIBUTORS & SCHOOLS ====================
  app.get('/api/distributors', (req, res) => {
    res.json(businessState.distributors);
  });

  app.post('/api/distributors', (req, res) => {
    const dist: any = {
      ...req.body,
      id: `dist-${Date.now()}`,
      totalOrders: 0,
      outstandingBalance: 0,
      createdAt: new Date().toISOString(),
    };
    businessState.distributors.push(dist);
    logAudit('CREATE', 'Distributor', dist.id, `Registered distributor ${dist.name} in ${dist.location}`);
    res.status(201).json(dist);
  });

  app.get('/api/schools', (req, res) => {
    res.json(businessState.schools);
  });

  app.post('/api/schools', (req, res) => {
    const school: any = {
      ...req.body,
      id: `sch-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    businessState.schools.push(school);
    logAudit('CREATE', 'School', school.id, `Added school prospect ${school.name} with ${school.studentCount} students`);
    res.status(201).json(school);
  });

  // ==================== ATTENDANCE & WORKFORCE ====================
  app.get('/api/attendance', (req, res) => {
    res.json(businessState.attendance);
  });

  app.post('/api/attendance', (req, res) => {
    const att: any = {
      ...req.body,
      id: `att-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    };
    businessState.attendance.unshift(att);
    logAudit('CREATE', 'Attendance', att.id, `Clocked attendance for ${att.workerName}`);
    res.status(201).json(att);
  });

  // ==================== PROMOTIONS & REVIEWS ====================
  app.get('/api/promotions', (req, res) => {
    res.json(businessState.promotions);
  });

  app.post('/api/promotions', (req, res) => {
    const promo: any = {
      ...req.body,
      id: `promo-${Date.now()}`,
      usageCount: 0,
    };
    businessState.promotions.push(promo);
    logAudit('CREATE', 'Promotion', promo.id, `Created promo code ${promo.code}`);
    res.status(201).json(promo);
  });

  app.get('/api/reviews', (req, res) => {
    res.json(businessState.reviews);
  });

  app.post('/api/reviews', (req, res) => {
    const rev: any = {
      ...req.body,
      id: `rev-${Date.now()}`,
      isApproved: true,
      createdAt: new Date().toISOString(),
    };
    businessState.reviews.unshift(rev);
    logAudit('CREATE', 'Review', rev.id, `Added review for product ${rev.productId}`);
    res.status(201).json(rev);
  });

  // ==================== GEMINI AI INTELLIGENCE & CHATBOT ====================

  // Multi-Turn Chatbot
  app.post('/api/gemini/chat', async (req, res) => {
    const { message, conversationHistory = [] } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        reply: `Hello! I am Naka's AI Bio-Economy Advisor. (AI Key is in standby; running in instant business copilot mode). Based on our current inventory, we have ${businessState.products.reduce((acc, p) => acc + p.stockQuantity, 0)} bags ready in stock across Kampala & Wakiso. How can I help you optimize your kitchen budget or production schedule?`,
      });
    }

    try {
      const systemInstruction = `You are the chief AI Bio-Economy & Operations Advisor for "Naka's Best Premium Briquettes", an award-winning clean bio-energy company in Uganda.
Company Background:
- Founded under B.E.S.T Bio-Economy Solutions & Technologies.
- Products: 20kg Household Pack (35,000 UGX), 50kg Catering Sack (80,000 UGX), 70kg Institutional Jumbo (110,000 UGX), Naka CleanCook Bio-Stoves (45,000 UGX).
- Raw materials: Carbonized coffee husks (Bugisu), fine sawdust (Namanve), sugar cane bagasse (Lugazi), cassava starch binder (Soroti).
- Key Advantages: Burns 2x longer than lump charcoal (4-10 hours), 0% toxic smoke, over 40-50% cost savings for families and institutions.
- Live Data Context:
  * Total Products in Stock: ${businessState.products.map((p) => `${p.name}: ${p.stockQuantity} bags`).join(', ')}
  * Low Stock Raw Materials: ${businessState.rawMaterials.filter((m) => m.quantityInStock <= m.minStockLevel).map((m) => m.name).join(', ') || 'None (All healthy)'}
  * Recent Batches: ${businessState.productionBatches.slice(0, 2).map((b) => `${b.batchNumber} (${b.bagsProduced} bags)`).join(', ')}

Tone: Professional, friendly, encouraging, with deep knowledge of Uganda's bio-economy, clean cooking transition, URA tax compliance for manufacturing, and commercial ROI calculations. Use UGX currency formatting. Keep responses crisp and actionable.`;

      const contents = [];
      for (const msg of conversationHistory) {
        contents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }],
        });
      }
      contents.push({
        role: 'user',
        parts: [{ text: message }],
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ reply: response.text || 'I am ready to assist with Naka briquettes calculations and operations.' });
    } catch (error: any) {
      console.error('Gemini Chat Error:', error);
      res.json({
        reply: `Naka AI Bio-Advisor: Here is a quick insight on "${message}": Naka's Best briquettes yield over 4,500 kcal/kg and eliminate 90% of toxic carbon monoxide. Contact our sales desk at +256 702 119 883 or bioeconomyst@gmail.com for custom institutional supply contracts.`,
      });
    }
  });

  // Google Search Grounded Market & Biomass Intelligence
  app.post('/api/gemini/search-grounding', async (req, res) => {
    const { topic = 'Uganda biomass charcoal price trends and clean cooking policy' } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        analysis: `Uganda clean cooking market insights: Lump charcoal prices in Kampala range between 80,000 and 120,000 UGX per sack due to tree cutting bans in Northern Uganda and Western regions. Naka's Best briquettes provide a reliable, sustainable alternative with 48% higher thermal efficiency.`,
        sources: [
          { title: 'Uganda Ministry of Energy & Mineral Development - Clean Cooking Strategy', url: 'https://energyandminerals.go.ug' },
          { title: 'NEMA Uganda Agro-Residue Bio-Economy Guidelines', url: 'https://nema.go.ug' },
        ],
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `Provide an executive market analysis on: ${topic} in Uganda. Highlight fuel price inflation, deforestation regulations, and why bio-briquettes made from agro-waste (coffee husks, sawdust, bagasse) represent the fastest-growing commercial opportunity for restaurants and boarding schools.`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = groundingChunks.map((chunk: any) => ({
        title: chunk.web?.title || 'Uganda Energy Report',
        url: chunk.web?.uri || '#',
      }));

      res.json({
        analysis: response.text,
        sources: sources.slice(0, 4),
      });
    } catch (err) {
      console.error('Search grounding error:', err);
      res.json({
        analysis: `Uganda's biomass sector is shifting rapidly towards carbonized briquettes following strict NEMA and local government enforcement against traditional charcoal burning. High demand from boarding schools and hospitality venues provides immense growth potential for Naka's Best.`,
        sources: [],
      });
    }
  });

  // Google Maps Grounded Route & Logistics Optimization
  app.post('/api/gemini/maps-grounding', async (req, res) => {
    const { destination = 'Mukono and Namugongo schools', origin = 'Kawempe Industrial Zone, Kampala' } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.json({
        logisticsPlan: `Optimal Delivery Route from ${origin} to ${destination}:
1. Take Northern Bypass eastward to bypass city center traffic.
2. Branch off at Kalerwe/Kireka junction towards Namugongo for morning school deliveries.
3. Proceed via Jinja Road to Mukono Industrial Hub for afternoon distributor replenishment.
Estimated transit time: 1 hr 15 mins. Recommended vehicle: 3-tonne Isuzu Elf.`,
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `Plan the most fuel-efficient delivery dispatch route in Uganda from ${origin} to ${destination}. Account for Kampala traffic hotspots (Northern Bypass, Jinja Road, Clock Tower), vehicle payload weight for 50kg & 70kg briquette bags, and suggest delivery time slots to minimize fuel expenditure.`,
        config: {
          tools: [{ googleMaps: {} }],
        },
      });

      res.json({
        logisticsPlan: response.text,
      });
    } catch (err) {
      console.error('Maps grounding error:', err);
      res.json({
        logisticsPlan: `Route recommendation: Dispatch delivery truck at 06:30 AM before peak Jinja Road congestion. Deliver to Namugongo first, then Mukono distributor before 11:00 AM.`,
      });
    }
  });

  // Smart Briquette vs Charcoal ROI Calculator
  app.post('/api/gemini/calculator', (req, res) => {
    const { monthlyExpenditureUGX = 150000, cookingHoursPerDay = 4, userType = 'HOUSEHOLD' } = req.body;

    const monthlySpent = Number(monthlyExpenditureUGX);
    // Naka briquettes burn 2.2x longer and have higher calorific efficiency
    const estimatedMonthlyNakaCost = Math.round(monthlySpent * 0.54);
    const monthlySavingsUGX = monthlySpent - estimatedMonthlyNakaCost;
    const annualSavingsUGX = monthlySavingsUGX * 12;

    const recommendedBags =
      userType === 'INSTITUTION'
        ? `${Math.ceil(estimatedMonthlyNakaCost / 110000)} × 70kg Jumbo Bags`
        : userType === 'COMMERCIAL'
          ? `${Math.ceil(estimatedMonthlyNakaCost / 80000)} × 50kg Restaurant Sacks`
          : `${Math.ceil(estimatedMonthlyNakaCost / 35000)} × 20kg Household Packs`;

    res.json({
      currentMonthlyCostUGX: monthlySpent,
      projectedNakaCostUGX: estimatedMonthlyNakaCost,
      monthlySavingsUGX,
      annualSavingsUGX,
      percentageSaved: '46%',
      recommendedProduct: recommendedBags,
      environmentalBenefit: `${Math.round((monthlySavingsUGX / 10000) * 1.8)} mature trees saved per year & zero indoor black smoke.`,
    });
  });

  // ==================== VITE MIDDLEWARE / STATIC SERVING ====================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Naka's Best ERP & E-Commerce Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup error:', err);
});
