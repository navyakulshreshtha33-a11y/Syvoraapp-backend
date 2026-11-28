// const express = require('express');
// const jwt = require('jsonwebtoken');

// module.exports = function (prisma) {
//   const router = express.Router();

//   // --- Admin Verification Helper ---
//   async function verifyAdmin(req) {
//     const authHeader = req.headers.authorization;
//     if (!authHeader) throw new Error("Unauthorized");
//     const token = authHeader.split(' ')[1];
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
//     const user = await prisma.user.findUnique({ where: { id: decoded.id } });
//     if (!user || user.role !== 'ADMIN') throw new Error("Access denied: Admins only");
//     return user.id;
//   }

//   // =========================================================================
//   // ADMIN DASHBOARD - 4 DABBE ANALYTICS API
//   // =========================================================================
//   router.get('/admin/analytics', async (req, res) => {
//     try {
//       await verifyAdmin(req);

//       // 1. Total Try-Ons Count (Dabba 1)
//       const totalTryOns = await prisma.tryOn.count();

//       // 2. Total Orders & Total Revenue (Dabba 2)
//       const orders = await prisma.order.findMany({
//         select: { totalAmount: true, shippingPincode: true, shippingCity: true }
//       });
//       const totalOrders = orders.length;
//       const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

//       // 3. Top Pincodes / Areas (Dabba 3 - Kahan se sabse zyada orders aa rahe hain)
//       const pincodeMap = {};
//       orders.forEach(o => {
//         if (o.shippingPincode) {
//           pincodeMap[o.shippingPincode] = (pincodeMap[o.shippingPincode] || 0) + 1;
//         }
//       });
//       const topPincodes = Object.entries(pincodeMap)
//         .sort((a, b) => b[1] - a[1])
//         .slice(0, 5) // Top 5 areas
//         .map(([pincode, count]) => ({ pincode, orderCount: count }));

//       // 4. Try-On vs Orders Insights (Dabba 4 - Konsa product try-on hua par order nahi convert hua)
//       // Sabse zyada try-on hone wale garments aur unka product mapping nikalna
//       const popularTryOns = await prisma.tryOn.groupBy({
//         by: ['garmentId'],
//         _count: { garmentId: true },
//         orderBy: { _count: { garmentId: 'desc' } },
//         take: 5
//       });

//       const garmentInsights = [];
//       for (const t of popularTryOns) {
//         const garment = await prisma.garment.findUnique({
//           where: { id: t.garmentId },
//           include: { product: true }
//         });
//         if (garment) {
//           garmentInsights.live = {
//             garmentName: garment.name,
//             tryOnCount: t._count.garmentId,
//             productId: garment.productId || null
//           };
//           garmentInsights.push(garmentInsights.live);
//         }
//       }

//       res.json({
//         success: true,
//         analytics: {
//           totalTryOns,                  // 1. Try-On count
//           totalOrders,                  // 2. Total Orders
//           totalRevenue: parseFloat(totalRevenue.toFixed(2)), // 2. Total Paisa
//           topPincodes,                  // 3. Top Areas/Pincodes
//           garmentInsights               // 4. Try-On product trends
//         }
//       });

//     } catch (error) {
//       console.error("Admin Analytics Error:", error.message);
//       if (error.message.includes("Unauthorized") || error.message.includes("Access denied")) {
//         return res.status(403).json({ error: error.message });
//       }
//       res.status(500).json({ error: "Internal Server Error" });
//     }
//   });

//   return router;
// };
















// const express = require('express');
// const jwt = require('jsonwebtoken');

// module.exports = function (prisma, sendNotification) {
//   const router = express.Router();

//   // --- Admin Verification Helper ---
//   async function verifyAdmin(req) {
//     const authHeader = req.headers.authorization;
//     if (!authHeader || !authHeader.startsWith('Bearer ')) throw new Error("Unauthorized");
//     const token = authHeader.split(' ')[1];
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     const user = await prisma.user.findUnique({ where: { id: Number(decoded.id) } });
//     if (!user || user.role !== 'ADMIN') throw new Error("Access denied: Admins only");
//     return user.id;
//   }

//   function handleAdminError(res, error, logLabel) {
//     if (logLabel) console.error(logLabel, error);
//     if (
//       error.message === "Unauthorized" ||
//       error.name === "JsonWebTokenError" ||
//       error.name === "TokenExpiredError"
//     ) {
//       return res.status(401).json({ error: "Unauthorized" });
//     }
//     if (error.message === "Access denied: Admins only") {
//       return res.status(403).json({ error: error.message });
//     }
//     return res.status(500).json({ error: "Internal Server Error" });
//   }

//   async function notifyUserSafe(payload) {
//     if (typeof sendNotification !== 'function') return;
//     try {
//       await sendNotification(payload);
//     } catch (err) {
//       console.error("⚠️ Admin notification error:", err.message);
//     }
//   }

//   // =========================================================================
//   // ADMIN DASHBOARD - 4 DABBE ANALYTICS API
//   // =========================================================================
//   router.get('/admin/analytics', async (req, res) => {
//     try {
//       await verifyAdmin(req);

//       const totalTryOns = await prisma.tryOn.count();

//       const orders = await prisma.order.findMany({
//         select: { totalAmount: true, shippingPincode: true, shippingCity: true }
//       });
//       const totalOrders = orders.length;
//       const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

//       const pincodeMap = {};
//       orders.forEach(o => {
//         if (o.shippingPincode) {
//           pincodeMap[o.shippingPincode] = (pincodeMap[o.shippingPincode] || 0) + 1;
//         }
//       });
//       const topPincodes = Object.entries(pincodeMap)
//         .sort((a, b) => b[1] - a[1])
//         .slice(0, 5)
//         .map(([pincode, count]) => ({ pincode, orderCount: count }));

//       const popularTryOns = await prisma.tryOn.groupBy({
//         by: ['garmentId'],
//         _count: { garmentId: true },
//         orderBy: { _count: { garmentId: 'desc' } },
//         take: 5
//       });

//       const garmentInsights = [];
//       for (const t of popularTryOns) {
//         const garment = await prisma.garment.findUnique({
//           where: { id: t.garmentId },
//           include: { product: true }
//         });
//         if (garment) {
//           garmentInsights.push({
//             garmentName: garment.name,
//             tryOnCount: t._count.garmentId,
//             productId: garment.productId || null
//           });
//         }
//       }

//       res.json({
//         success: true,
//         analytics: {
//           totalTryOns,
//           totalOrders,
//           totalRevenue: parseFloat(totalRevenue.toFixed(2)),
//           topPincodes,
//           garmentInsights
//         }
//       });
//     } catch (error) {
//       return handleAdminError(res, error, "Admin Analytics Error:");
//     }
//   });

//   // =========================================================================
//   // STORE CONFIG - COD HANDLING FEE
//   // =========================================================================
//   router.get('/admin/store-config/cod-fee', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const config = await prisma.storeConfig.findFirst({ where: { id: 1 } });
//       return res.json({ codFee: config?.codFee ?? 0, config });
//     } catch (error) {
//       return handleAdminError(res, error, "Get COD Fee Error:");
//     }
//   });

//   router.patch('/admin/store-config/cod-fee', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const numericFee = Number(req.body?.codFee);
//       if (!Number.isFinite(numericFee) || numericFee < 0 || numericFee > 1000) {
//         return res.status(400).json({ error: "codFee must be a valid number between 0 and 1000" });
//       }

//       const roundedFee = parseFloat(numericFee.toFixed(2));
//       const existing = await prisma.storeConfig.findFirst({ where: { id: 1 } });

//       const updatedConfig = existing
//         ? await prisma.storeConfig.update({
//             where: { id: existing.id },
//             data: { codFee: roundedFee }
//           })
//         : await prisma.storeConfig.create({
//             data: { id: 1, codFee: roundedFee }
//           });

//       return res.json({
//         message: "COD fee updated successfully",
//         codFee: updatedConfig.codFee,
//         config: updatedConfig
//       });
//     } catch (error) {
//       return handleAdminError(res, error, "Update COD Fee Error:");
//     }
//   });

//   // =========================================================================
//   // ADMIN RETURN / EXCHANGE / DAMAGED-REFUND MANAGEMENT
//   // =========================================================================
//   const ALLOWED_RETURN_STATUSES = [
//     'REQUESTED',
//     'APPROVED',
//     'PICKUP_SCHEDULED',
//     'RECEIVED',
//     'INSPECTED',
//     'EXCHANGE_DISPATCHED',
//     'REFUND_INITIATED',
//     'COMPLETED',
//     'REJECTED'
//   ];

//   router.get('/admin/returns', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const where = {};
//       if (req.query?.status && String(req.query.status).toUpperCase() !== 'ALL') {
//         where.status = String(req.query.status).toUpperCase();
//       }
//       if (req.query?.type && String(req.query.type).toUpperCase() !== 'ALL') {
//         where.type = String(req.query.type).toUpperCase();
//       }

//       const requests = await prisma.returnRequest.findMany({
//         where,
//         include: {
//           user: { include: { profile: true } },
//           order: { select: { id: true, status: true, shippingName: true, shippingPhone: true, shippingCity: true } },
//           orderItem: { include: { product: { include: { images: true, brand: true } } } }
//         },
//         orderBy: { createdAt: 'desc' }
//       });

//       return res.json({ count: requests.length, requests });
//     } catch (error) {
//       return handleAdminError(res, error, "Admin List Returns Error:");
//     }
//   });

//   router.patch('/admin/returns/:returnId/status', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const returnId = Number(req.params.returnId);
//       if (!Number.isInteger(returnId) || returnId <= 0) {
//         return res.status(400).json({ error: "Invalid return request ID" });
//       }

//       const existing = await prisma.returnRequest.findUnique({
//         where: { id: returnId },
//         include: {
//           orderItem: { include: { product: true } }
//         }
//       });
//       if (!existing) {
//         return res.status(404).json({ error: "Return request not found" });
//       }

//       const nextStatus = req.body?.status ? String(req.body.status).toUpperCase() : null;
//       if (!nextStatus || !ALLOWED_RETURN_STATUSES.includes(nextStatus)) {
//         return res.status(400).json({ error: "Invalid return status" });
//       }

//       if (existing.type === 'REFUND' && nextStatus === 'EXCHANGE_DISPATCHED') {
//         return res.status(400).json({ error: "Cannot dispatch exchange for a REFUND request" });
//       }
//       if (existing.type === 'EXCHANGE' && nextStatus === 'REFUND_INITIATED') {
//         return res.status(400).json({ error: "Cannot initiate refund for an EXCHANGE request" });
//       }

//       const updateData = { status: nextStatus };
//       if (typeof req.body?.adminNote === 'string') {
//         updateData.adminNote = req.body.adminNote.trim() || null;
//       }
//       if (typeof req.body?.refundRef === 'string') {
//         updateData.refundRef = req.body.refundRef.trim() || null;
//       }

//       const updated = await prisma.returnRequest.update({
//         where: { id: returnId },
//         data: updateData,
//         include: {
//           orderItem: { include: { product: true } }
//         }
//       });

//       await notifyUserSafe({
//         userId: existing.userId,
//         title: `${existing.type === 'REFUND' ? 'Refund' : 'Exchange'} Update — ${nextStatus}`,
//         message: `Your ${existing.type.toLowerCase()} request for Order #SYV-${existing.orderId} is now ${nextStatus}.`,
//         orderId: existing.orderId,
//         productId: existing.orderItem?.productId || null
//       });

//       return res.json({
//         message: "Return request updated successfully",
//         returnRequest: updated
//       });
//     } catch (error) {
//       return handleAdminError(res, error, "Admin Update Return Error:");
//     }
//   });

//   return router;
// };





















// const express = require('express');
// const jwt = require('jsonwebtoken');

// module.exports = function (prisma, sendNotification) {
//   const router = express.Router();

//   const ALLOWED_RETURN_STATUSES = [
//     'REQUESTED',
//     'APPROVED',
//     'PICKUP_SCHEDULED',
//     'RECEIVED',
//     'INSPECTED',
//     'EXCHANGE_DISPATCHED',
//     'REFUND_INITIATED',
//     'COMPLETED',
//     'REJECTED'
//   ];

//   const ALLOWED_RETURN_TYPES = ['EXCHANGE', 'REFUND'];

//   // --- Admin Verification Helper ---
//   async function verifyAdmin(req) {
//     const authHeader = req.headers.authorization;
//     if (!authHeader || !authHeader.startsWith('Bearer ')) throw new Error("Unauthorized");
//     const token = authHeader.split(' ')[1];
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     const user = await prisma.user.findUnique({ where: { id: Number(decoded.id) } });
//     if (!user || user.role !== 'ADMIN') throw new Error("Access denied: Admins only");
//     return user.id;
//   }

//   function handleAdminError(res, error, logLabel) {
//     if (logLabel) console.error(logLabel, error);
//     if (
//       error.message === "Unauthorized" ||
//       error.name === "JsonWebTokenError" ||
//       error.name === "TokenExpiredError"
//     ) {
//       return res.status(401).json({ error: "Unauthorized" });
//     }
//     if (error.message === "Access denied: Admins only") {
//       return res.status(403).json({ error: error.message });
//     }
//     return res.status(500).json({ error: "Internal Server Error" });
//   }

//   async function notifyUserSafe(payload) {
//     if (typeof sendNotification !== 'function') return;
//     try {
//       await sendNotification(payload);
//     } catch (err) {
//       console.error("⚠️ Admin notification error:", err.message);
//     }
//   }

//   // =========================================================================
//   // ADMIN DASHBOARD - 4 DABBE ANALYTICS API
//   // =========================================================================
//   router.get('/admin/analytics', async (req, res) => {
//     try {
//       await verifyAdmin(req);

//       const totalTryOns = await prisma.tryOn.count();

//       const orders = await prisma.order.findMany({
//         select: { totalAmount: true, shippingPincode: true, shippingCity: true }
//       });
//       const totalOrders = orders.length;
//       const totalRevenue = orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

//       const pincodeMap = {};
//       orders.forEach(o => {
//         if (o.shippingPincode) {
//           const pin = String(o.shippingPincode).trim();
//           if (pin) pincodeMap[pin] = (pincodeMap[pin] || 0) + 1;
//         }
//       });
//       const topPincodes = Object.entries(pincodeMap)
//         .sort((a, b) => b[1] - a[1])
//         .slice(0, 5)
//         .map(([pincode, count]) => ({ pincode, orderCount: count }));

//       const popularTryOns = await prisma.tryOn.groupBy({
//         by: ['garmentId'],
//         _count: { garmentId: true },
//         orderBy: { _count: { garmentId: 'desc' } },
//         take: 5
//       });

//       const garmentInsights = [];
//       for (const t of popularTryOns) {
//         if (!t.garmentId) continue;
//         const garment = await prisma.garment.findUnique({
//           where: { id: t.garmentId },
//           include: { product: true }
//         });
//         if (garment) {
//           garmentInsights.push({
//             garmentName: garment.name,
//             tryOnCount: t._count.garmentId,
//             productId: garment.productId || null
//           });
//         }
//       }

//       res.json({
//         success: true,
//         analytics: {
//           totalTryOns,
//           totalOrders,
//           totalRevenue: parseFloat(totalRevenue.toFixed(2)),
//           topPincodes,
//           garmentInsights
//         }
//       });
//     } catch (error) {
//       return handleAdminError(res, error, "Admin Analytics Error:");
//     }
//   });

//   // =========================================================================
//   // STORE CONFIG - COD HANDLING FEE
//   // =========================================================================
//   router.get('/admin/store-config/cod-fee', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const config = await prisma.storeConfig.findFirst({ where: { id: 1 } });
//       return res.json({ codFee: config?.codFee ?? 0, config });
//     } catch (error) {
//       return handleAdminError(res, error, "Get COD Fee Error:");
//     }
//   });

//   router.patch('/admin/store-config/cod-fee', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const numericFee = Number(req.body?.codFee);
//       if (!Number.isFinite(numericFee) || numericFee < 0 || numericFee > 1000) {
//         return res.status(400).json({ error: "codFee must be a valid number between 0 and 1000" });
//       }

//       const roundedFee = parseFloat(numericFee.toFixed(2));
//       const existing = await prisma.storeConfig.findFirst({ where: { id: 1 } });

//       const updatedConfig = existing
//         ? await prisma.storeConfig.update({
//             where: { id: existing.id },
//             data: { codFee: roundedFee }
//           })
//         : await prisma.storeConfig.create({
//             data: { id: 1, codFee: roundedFee }
//           });

//       return res.json({
//         message: "COD fee updated successfully",
//         codFee: updatedConfig.codFee,
//         config: updatedConfig
//       });
//     } catch (error) {
//       return handleAdminError(res, error, "Update COD Fee Error:");
//     }
//   });

//   // =========================================================================
//   // ADMIN RETURN / EXCHANGE / DAMAGED-REFUND MANAGEMENT
//   // =========================================================================
//   router.get('/admin/returns', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const where = {};

//       if (req.query?.status && String(req.query.status).toUpperCase() !== 'ALL') {
//         const normalizedStatus = String(req.query.status).toUpperCase();
//         if (!ALLOWED_RETURN_STATUSES.includes(normalizedStatus)) {
//           return res.status(400).json({ error: "Invalid return status filter" });
//         }
//         where.status = normalizedStatus;
//       }

//       if (req.query?.type && String(req.query.type).toUpperCase() !== 'ALL') {
//         const normalizedType = String(req.query.type).toUpperCase();
//         if (!ALLOWED_RETURN_TYPES.includes(normalizedType)) {
//           return res.status(400).json({ error: "Invalid return type filter" });
//         }
//         where.type = normalizedType;
//       }

//       const requests = await prisma.returnRequest.findMany({
//         where,
//         include: {
//           user: { include: { profile: true } },
//           order: { select: { id: true, status: true, shippingName: true, shippingPhone: true, shippingCity: true } },
//           orderItem: { include: { product: { include: { images: true, brand: true } } } }
//         },
//         orderBy: { createdAt: 'desc' }
//       });

//       return res.json({ count: requests.length, requests });
//     } catch (error) {
//       return handleAdminError(res, error, "Admin List Returns Error:");
//     }
//   });

//   router.patch('/admin/returns/:returnId/status', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const returnId = Number(req.params.returnId);
//       if (!Number.isInteger(returnId) || returnId <= 0) {
//         return res.status(400).json({ error: "Invalid return request ID" });
//       }

//       const existing = await prisma.returnRequest.findUnique({
//         where: { id: returnId },
//         include: {
//           orderItem: { include: { product: true } }
//         }
//       });
//       if (!existing) {
//         return res.status(404).json({ error: "Return request not found" });
//       }

//       const nextStatus = req.body?.status ? String(req.body.status).toUpperCase() : null;
//       if (!nextStatus || !ALLOWED_RETURN_STATUSES.includes(nextStatus)) {
//         return res.status(400).json({ error: "Invalid return status" });
//       }

//       if (existing.type === 'REFUND' && nextStatus === 'EXCHANGE_DISPATCHED') {
//         return res.status(400).json({ error: "Cannot dispatch exchange for a REFUND request" });
//       }
//       if (existing.type === 'EXCHANGE' && nextStatus === 'REFUND_INITIATED') {
//         return res.status(400).json({ error: "Cannot initiate refund for an EXCHANGE request" });
//       }

//       const updateData = { status: nextStatus };
//       if (typeof req.body?.adminNote === 'string') {
//         const trimmedNote = req.body.adminNote.trim();
//         if (trimmedNote.length > 500) {
//           return res.status(400).json({ error: "adminNote cannot exceed 500 characters" });
//         }
//         updateData.adminNote = trimmedNote || null;
//       }
//       if (typeof req.body?.refundRef === 'string') {
//         const trimmedRef = req.body.refundRef.trim();
//         if (trimmedRef.length > 100) {
//           return res.status(400).json({ error: "refundRef cannot exceed 100 characters" });
//         }
//         updateData.refundRef = trimmedRef || null;
//       }

//       const updated = await prisma.returnRequest.update({
//         where: { id: returnId },
//         data: updateData,
//         include: {
//           orderItem: { include: { product: true } }
//         }
//       });

//       await notifyUserSafe({
//         userId: existing.userId,
//         title: `${existing.type === 'REFUND' ? 'Refund' : 'Exchange'} Update — ${nextStatus}`,
//         message: `Your ${existing.type.toLowerCase()} request for Order #SYV-${existing.orderId} is now ${nextStatus}.`,
//         orderId: existing.orderId,
//         productId: existing.orderItem?.productId || null
//       });

//       return res.json({
//         message: "Return request updated successfully",
//         returnRequest: updated
//       });
//     } catch (error) {
//       return handleAdminError(res, error, "Admin Update Return Error:");
//     }
//   });

//   return router;
// };














// const express = require('express');
// const jwt = require('jsonwebtoken');

// module.exports = function (prisma, sendNotification) {
//   const router = express.Router();

//   const ALLOWED_RETURN_STATUSES = [
//     'REQUESTED',
//     'APPROVED',
//     'PICKUP_SCHEDULED',
//     'RECEIVED',
//     'INSPECTED',
//     'EXCHANGE_DISPATCHED',
//     'REFUND_INITIATED',
//     'COMPLETED',
//     'REJECTED'
//   ];

//   const ALLOWED_RETURN_TYPES = ['EXCHANGE', 'REFUND'];

//   async function verifyAdmin(req) {
//     const authHeader = req.headers.authorization;
//     if (!authHeader || !authHeader.startsWith('Bearer ')) throw new Error("Unauthorized");
//     const token = authHeader.split(' ')[1];
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     const userId = Number(decoded?.id ?? decoded?.userId);
//     if (!Number.isInteger(userId) || userId <= 0) throw new Error("Unauthorized");

//     const user = await prisma.user.findUnique({ where: { id: userId } });
//     if (!user || user.role !== 'ADMIN') throw new Error("Access denied: Admins only");
//     return user.id;
//   }

//   function handleAdminError(res, error, logLabel) {
//     if (logLabel) console.error(logLabel, error);
//     if (
//       error.message === "Unauthorized" ||
//       error.name === "JsonWebTokenError" ||
//       error.name === "TokenExpiredError"
//     ) {
//       return res.status(401).json({ error: "Unauthorized" });
//     }
//     if (error.message === "Access denied: Admins only") {
//       return res.status(403).json({ error: error.message });
//     }
//     return res.status(500).json({ error: "Internal Server Error" });
//   }

//   async function notifyUserSafe(payload) {
//     if (typeof sendNotification !== 'function') return;
//     try {
//       await sendNotification(payload);
//     } catch (err) {
//       console.error("⚠️ Admin notification error:", err.message);
//     }
//   }

//   // =========================================================================
//   // ADMIN DASHBOARD - ANALYTICS & FULFILLMENT SNAPSHOT
//   // =========================================================================
//   router.get('/admin/analytics', async (req, res) => {
//     try {
//       await verifyAdmin(req);

//       const totalTryOns = await prisma.tryOn.count();

//       const orders = await prisma.order.findMany({
//         select: { totalAmount: true, shippingPincode: true, shippingCity: true, status: true }
//       });
//       const totalOrders = orders.length;
//       const totalRevenue = orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

//       const orderStatusCounts = {
//         PENDING: 0,
//         SHIPPED: 0,
//         DELIVERED: 0,
//         RETURNS: 0
//       };

//       const pincodeMap = {};
//       orders.forEach((o) => {
//         const st = String(o.status || '').toUpperCase();
//         if (st === 'PENDING' || st === 'CONFIRMED' || st === 'PACKED') {
//           orderStatusCounts.PENDING += 1;
//         } else if (st === 'SHIPPED' || st === 'IN_TRANSIT' || st === 'OUT_FOR_DELIVERY') {
//           orderStatusCounts.SHIPPED += 1;
//         } else if (st === 'DELIVERED') {
//           orderStatusCounts.DELIVERED += 1;
//         } else if (st.includes('RETURN') || st.includes('EXCHANGE') || st.includes('REFUND')) {
//           orderStatusCounts.RETURNS += 1;
//         }

//         if (o.shippingPincode) {
//           const pin = String(o.shippingPincode).trim();
//           if (pin) pincodeMap[pin] = (pincodeMap[pin] || 0) + 1;
//         }
//       });

//       const topPincodes = Object.entries(pincodeMap)
//         .sort((a, b) => b[1] - a[1])
//         .slice(0, 5)
//         .map(([pincode, count]) => ({ pincode, orderCount: count }));

//       const popularTryOns = await prisma.tryOn.groupBy({
//         by: ['garmentId'],
//         _count: { garmentId: true },
//         orderBy: { _count: { garmentId: 'desc' } },
//         take: 5
//       });

//       const garmentIds = popularTryOns.map((t) => t.garmentId).filter(Boolean);
//       const garments = garmentIds.length
//         ? await prisma.garment.findMany({
//             where: { id: { in: garmentIds } },
//             include: { product: true }
//           })
//         : [];
//       const garmentMap = new Map(garments.map((g) => [g.id, g]));

//       const garmentInsights = popularTryOns
//         .map((t) => {
//           const g = garmentMap.get(t.garmentId);
//           if (!g) return null;
//           return {
//             garmentName: g.name,
//             tryOnCount: t._count.garmentId,
//             productId: g.productId || null
//           };
//         })
//         .filter(Boolean);

//       let lowStockCount = 0;
//       if (prisma.product?.count) {
//         try {
//           lowStockCount = await prisma.product.count({
//             where: {
//               OR: [{ isOutOfStock: true }, { stock: { lte: 3 } }]
//             }
//           });
//         } catch {
//           lowStockCount = 0;
//         }
//       }

//       res.json({
//         success: true,
//         analytics: {
//           totalTryOns,
//           totalOrders,
//           totalRevenue: parseFloat(totalRevenue.toFixed(2)),
//           topPincodes,
//           garmentInsights,
//           orderStatusCounts,
//           lowStockCount
//         }
//       });
//     } catch (error) {
//       return handleAdminError(res, error, "Admin Analytics Error:");
//     }
//   });

//   // =========================================================================
//   // ADMIN PUSH NOTIFICATION TRIGGER (DISPATCHES VIA BACKEND HELPER)
//   // =========================================================================
//   router.post('/admin/notifications/send', async (req, res) => {
//     try {
//       await verifyAdmin(req);

//       const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
//       const message =
//         typeof req.body?.message === 'string'
//           ? req.body.message.trim()
//           : typeof req.body?.body === 'string'
//           ? req.body.body.trim()
//           : '';

//       if (!title || !message) {
//         return res.status(400).json({ error: "title and message are required" });
//       }
//       if (title.length > 120 || message.length > 500) {
//         return res.status(400).json({ error: "title or message exceeds allowed length" });
//       }

//       const rawTarget = req.body?.targetUserId;
//       let targetUserId = null;
//       if (rawTarget !== undefined && rawTarget !== null && String(rawTarget).trim() !== '') {
//         const parsed = Number(rawTarget);
//         if (!Number.isInteger(parsed) || parsed <= 0) {
//           return res.status(400).json({ error: "Invalid targetUserId" });
//         }
//         targetUserId = parsed;
//       }

//       if (typeof sendNotification !== 'function') {
//         return res.status(503).json({ error: "Notification service is not configured on server" });
//       }

//       await sendNotification({
//         userId: targetUserId,
//         audience: targetUserId ? 'USER' : 'ALL',
//         title,
//         message
//       });

//       return res.json({
//         success: true,
//         message: "Notification dispatched successfully"
//       });
//     } catch (error) {
//       return handleAdminError(res, error, "Admin Send Notification Error:");
//     }
//   });

//   // =========================================================================
//   // STORE CONFIG - COD HANDLING FEE
//   // =========================================================================
//   router.get('/admin/store-config/cod-fee', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const config = await prisma.storeConfig.findFirst({ where: { id: 1 } });
//       return res.json({ codFee: config?.codFee ?? 0, config });
//     } catch (error) {
//       return handleAdminError(res, error, "Get COD Fee Error:");
//     }
//   });

//   router.patch('/admin/store-config/cod-fee', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const numericFee = Number(req.body?.codFee);
//       if (!Number.isFinite(numericFee) || numericFee < 0 || numericFee > 1000) {
//         return res.status(400).json({ error: "codFee must be a valid number between 0 and 1000" });
//       }

//       const roundedFee = parseFloat(numericFee.toFixed(2));
//       const existing = await prisma.storeConfig.findFirst({ where: { id: 1 } });

//       const updatedConfig = existing
//         ? await prisma.storeConfig.update({
//             where: { id: existing.id },
//             data: { codFee: roundedFee }
//           })
//         : await prisma.storeConfig.create({
//             data: { id: 1, codFee: roundedFee }
//           });

//       return res.json({
//         message: "COD fee updated successfully",
//         codFee: updatedConfig.codFee,
//         config: updatedConfig
//       });
//     } catch (error) {
//       return handleAdminError(res, error, "Update COD Fee Error:");
//     }
//   });

//   // =========================================================================
//   // ADMIN RETURN / EXCHANGE / DAMAGED-REFUND MANAGEMENT
//   // =========================================================================
//   router.get('/admin/returns', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const where = {};

//       if (req.query?.status && String(req.query.status).toUpperCase() !== 'ALL') {
//         const normalizedStatus = String(req.query.status).toUpperCase();
//         if (!ALLOWED_RETURN_STATUSES.includes(normalizedStatus)) {
//           return res.status(400).json({ error: "Invalid return status filter" });
//         }
//         where.status = normalizedStatus;
//       }

//       if (req.query?.type && String(req.query.type).toUpperCase() !== 'ALL') {
//         const normalizedType = String(req.query.type).toUpperCase();
//         if (!ALLOWED_RETURN_TYPES.includes(normalizedType)) {
//           return res.status(400).json({ error: "Invalid return type filter" });
//         }
//         where.type = normalizedType;
//       }

//       const requests = await prisma.returnRequest.findMany({
//         where,
//         include: {
//           user: { include: { profile: true } },
//           order: { select: { id: true, status: true, shippingName: true, shippingPhone: true, shippingCity: true } },
//           orderItem: { include: { product: { include: { images: true, brand: true } } } }
//         },
//         orderBy: { createdAt: 'desc' }
//       });

//       return res.json({ count: requests.length, requests });
//     } catch (error) {
//       return handleAdminError(res, error, "Admin List Returns Error:");
//     }
//   });

//   router.patch('/admin/returns/:returnId/status', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const returnId = Number(req.params.returnId);
//       if (!Number.isInteger(returnId) || returnId <= 0) {
//         return res.status(400).json({ error: "Invalid return request ID" });
//       }

//       const existing = await prisma.returnRequest.findUnique({
//         where: { id: returnId },
//         include: {
//           orderItem: { include: { product: true } }
//         }
//       });
//       if (!existing) {
//         return res.status(404).json({ error: "Return request not found" });
//       }

//       const nextStatus = req.body?.status ? String(req.body.status).toUpperCase() : null;
//       if (!nextStatus || !ALLOWED_RETURN_STATUSES.includes(nextStatus)) {
//         return res.status(400).json({ error: "Invalid return status" });
//       }

//       if (existing.type === 'REFUND' && nextStatus === 'EXCHANGE_DISPATCHED') {
//         return res.status(400).json({ error: "Cannot dispatch exchange for a REFUND request" });
//       }
//       if (existing.type === 'EXCHANGE' && nextStatus === 'REFUND_INITIATED') {
//         return res.status(400).json({ error: "Cannot initiate refund for an EXCHANGE request" });
//       }

//       const updateData = { status: nextStatus };
//       if (typeof req.body?.rejectionReason === 'string') {
//         const trimmedReason = req.body.rejectionReason.trim();
//         if (trimmedReason.length > 500) {
//           return res.status(400).json({ error: "rejectionReason cannot exceed 500 characters" });
//         }
//         updateData.rejectionReason = trimmedReason || null;
//       }
//       if (typeof req.body?.gatewayRefundId === 'string') {
//         const trimmedRef = req.body.gatewayRefundId.trim();
//         if (trimmedRef.length > 100) {
//           return res.status(400).json({ error: "gatewayRefundId cannot exceed 100 characters" });
//         }
//         updateData.gatewayRefundId = trimmedRef || null;
//       }

//       const updated = await prisma.returnRequest.update({
//         where: { id: returnId },
//         data: updateData,
//         include: {
//           orderItem: { include: { product: true } }
//         }
//       });

//       await notifyUserSafe({
//         userId: existing.userId,
//         title: `${existing.type === 'REFUND' ? 'Refund' : 'Exchange'} Update — ${nextStatus}`,
//         message: `Your ${existing.type.toLowerCase()} request for Order #SYV-${existing.orderId} is now ${nextStatus}.`,
//         orderId: existing.orderId,
//         productId: existing.orderItem?.productId || null
//       });

//       return res.json({
//         message: "Return request updated successfully",
//         returnRequest: updated
//       });
//     } catch (error) {
//       return handleAdminError(res, error, "Admin Update Return Error:");
//     }
//   });

//   return router;
// };






















// const express = require('express');
// const jwt = require('jsonwebtoken');

// module.exports = function (prisma, sendNotification) {
//   const router = express.Router();

//   const ALLOWED_RETURN_STATUSES = [
//     'REQUESTED',
//     'APPROVED',
//     'PICKUP_SCHEDULED',
//     'RECEIVED',
//     'INSPECTED',
//     'EXCHANGE_DISPATCHED',
//     'REFUND_INITIATED',
//     'COMPLETED',
//     'REJECTED'
//   ];

//   const ALLOWED_RETURN_TYPES = ['EXCHANGE', 'REFUND'];

//   async function verifyAdmin(req) {
//     const authHeader = req.headers.authorization;
//     if (!authHeader || !authHeader.startsWith('Bearer ')) throw new Error("Unauthorized");
//     const token = authHeader.split(' ')[1];
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     const userId = Number(decoded?.id ?? decoded?.userId);
//     if (!Number.isInteger(userId) || userId <= 0) throw new Error("Unauthorized");

//     const user = await prisma.user.findUnique({ where: { id: userId } });
//     if (!user || user.role !== 'ADMIN') throw new Error("Access denied: Admins only");
//     return user.id;
//   }

//   function handleAdminError(res, error, logLabel) {
//     if (logLabel) console.error(logLabel, error);
//     if (
//       error.message === "Unauthorized" ||
//       error.name === "JsonWebTokenError" ||
//       error.name === "TokenExpiredError"
//     ) {
//       return res.status(401).json({ error: "Unauthorized" });
//     }
//     if (error.message === "Access denied: Admins only") {
//       return res.status(403).json({ error: error.message });
//     }
//     return res.status(500).json({ error: "Internal Server Error" });
//   }

//   async function notifyUserSafe(payload) {
//     if (typeof sendNotification !== 'function') return;
//     try {
//       await sendNotification(payload);
//     } catch (err) {
//       console.error("⚠️ Admin notification error:", err.message);
//     }
//   }

//   // =========================================================================
//   // ADMIN DASHBOARD - ANALYTICS & FULFILLMENT SNAPSHOT
//   // =========================================================================
//   router.get('/admin/analytics', async (req, res) => {
//     try {
//       await verifyAdmin(req);

//       const totalTryOns = await prisma.tryOn.count();

//       const orders = await prisma.order.findMany({
//         select: { totalAmount: true, shippingPincode: true, shippingCity: true, status: true }
//       });
//       const totalOrders = orders.length;
//       const totalRevenue = orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

//       const orderStatusCounts = {
//         PENDING: 0,
//         SHIPPED: 0,
//         DELIVERED: 0,
//         RETURNS: 0
//       };

//       const pincodeMap = {};
//       orders.forEach((o) => {
//         const st = String(o.status || '').toUpperCase();
//         if (st === 'PENDING' || st === 'CONFIRMED' || st === 'PACKED') {
//           orderStatusCounts.PENDING += 1;
//         } else if (st === 'SHIPPED' || st === 'IN_TRANSIT' || st === 'OUT_FOR_DELIVERY') {
//           orderStatusCounts.SHIPPED += 1;
//         } else if (st === 'DELIVERED') {
//           orderStatusCounts.DELIVERED += 1;
//         } else if (st.includes('RETURN') || st.includes('EXCHANGE') || st.includes('REFUND')) {
//           orderStatusCounts.RETURNS += 1;
//         }

//         if (o.shippingPincode) {
//           const pin = String(o.shippingPincode).trim();
//           if (pin) pincodeMap[pin] = (pincodeMap[pin] || 0) + 1;
//         }
//       });

//       const topPincodes = Object.entries(pincodeMap)
//         .sort((a, b) => b[1] - a[1])
//         .slice(0, 5)
//         .map(([pincode, count]) => ({ pincode, orderCount: count }));

//       const popularTryOns = await prisma.tryOn.groupBy({
//         by: ['garmentId'],
//         _count: { garmentId: true },
//         orderBy: { _count: { garmentId: 'desc' } },
//         take: 5
//       });

//       const garmentIds = popularTryOns.map((t) => t.garmentId).filter(Boolean);
//       const garments = garmentIds.length
//         ? await prisma.garment.findMany({
//             where: { id: { in: garmentIds } },
//             include: { product: true }
//           })
//         : [];
//       const garmentMap = new Map(garments.map((g) => [g.id, g]));

//       const garmentInsights = popularTryOns
//         .map((t) => {
//           const g = garmentMap.get(t.garmentId);
//           if (!g) return null;
//           return {
//             garmentName: g.name,
//             tryOnCount: t._count.garmentId,
//             productId: g.productId || null
//           };
//         })
//         .filter(Boolean);

//       let lowStockCount = 0;
//       if (prisma.product?.count) {
//         try {
//           lowStockCount = await prisma.product.count({
//             where: {
//               OR: [{ isOutOfStock: true }, { stock: { lte: 3 } }]
//             }
//           });
//         } catch {
//           lowStockCount = 0;
//         }
//       }

//       res.json({
//         success: true,
//         analytics: {
//           totalTryOns,
//           totalOrders,
//           totalRevenue: parseFloat(totalRevenue.toFixed(2)),
//           topPincodes,
//           garmentInsights,
//           orderStatusCounts,
//           lowStockCount
//         }
//       });
//     } catch (error) {
//       return handleAdminError(res, error, "Admin Analytics Error:");
//     }
//   });

//   // =========================================================================
//   // ADMIN PUSH NOTIFICATION TRIGGER (DISPATCHES VIA BACKEND HELPER)
//   // =========================================================================
//   router.post('/admin/notifications/send', async (req, res) => {
//     try {
//       await verifyAdmin(req);

//       const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
//       const message =
//         typeof req.body?.message === 'string'
//           ? req.body.message.trim()
//           : typeof req.body?.body === 'string'
//           ? req.body.body.trim()
//           : '';

//       if (!title || !message) {
//         return res.status(400).json({ error: "title and message are required" });
//       }
//       if (title.length > 120 || message.length > 500) {
//         return res.status(400).json({ error: "title or message exceeds allowed length" });
//       }

//       const rawTarget = req.body?.targetUserId;
//       let targetUserId = null;
//       if (rawTarget !== undefined && rawTarget !== null && String(rawTarget).trim() !== '') {
//         const parsed = Number(rawTarget);
//         if (!Number.isInteger(parsed) || parsed <= 0) {
//           return res.status(400).json({ error: "Invalid targetUserId" });
//         }
//         targetUserId = parsed;
//       }

//       if (typeof sendNotification !== 'function') {
//         return res.status(503).json({ error: "Notification service is not configured on server" });
//       }

//       await sendNotification({
//         userId: targetUserId,
//         audience: targetUserId ? 'USER' : 'ALL',
//         title,
//         message
//       });

//       return res.json({
//         success: true,
//         message: "Notification dispatched successfully"
//       });
//     } catch (error) {
//       return handleAdminError(res, error, "Admin Send Notification Error:");
//     }
//   });

//   // =========================================================================
//   // STORE CONFIG - COD HANDLING FEE
//   // =========================================================================
//   router.get('/admin/store-config/cod-fee', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const config = await prisma.storeConfig.findFirst({ where: { id: 1 } });
//       return res.json({ codFee: config?.codFee ?? 0, config });
//     } catch (error) {
//       return handleAdminError(res, error, "Get COD Fee Error:");
//     }
//   });

//   router.patch('/admin/store-config/cod-fee', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const numericFee = Number(req.body?.codFee);
//       if (!Number.isFinite(numericFee) || numericFee < 0 || numericFee > 1000) {
//         return res.status(400).json({ error: "codFee must be a valid number between 0 and 1000" });
//       }

//       const roundedFee = parseFloat(numericFee.toFixed(2));
//       const existing = await prisma.storeConfig.findFirst({ where: { id: 1 } });

//       const updatedConfig = existing
//         ? await prisma.storeConfig.update({
//             where: { id: existing.id },
//             data: { codFee: roundedFee }
//           })
//         : await prisma.storeConfig.create({
//             data: { id: 1, codFee: roundedFee }
//           });

//       return res.json({
//         message: "COD fee updated successfully",
//         codFee: updatedConfig.codFee,
//         config: updatedConfig
//       });
//     } catch (error) {
//       return handleAdminError(res, error, "Update COD Fee Error:");
//     }
//   });

//   // =========================================================================
//   // ADMIN RETURN / EXCHANGE / DAMAGED-REFUND MANAGEMENT
//   // =========================================================================
//   router.get('/admin/returns', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const where = {};

//       if (req.query?.status && String(req.query.status).toUpperCase() !== 'ALL') {
//         const normalizedStatus = String(req.query.status).toUpperCase();
//         if (!ALLOWED_RETURN_STATUSES.includes(normalizedStatus)) {
//           return res.status(400).json({ error: "Invalid return status filter" });
//         }
//         where.status = normalizedStatus;
//       }

//       if (req.query?.type && String(req.query.type).toUpperCase() !== 'ALL') {
//         const normalizedType = String(req.query.type).toUpperCase();
//         if (!ALLOWED_RETURN_TYPES.includes(normalizedType)) {
//           return res.status(400).json({ error: "Invalid return type filter" });
//         }
//         where.type = normalizedType;
//       }

//       const requests = await prisma.returnRequest.findMany({
//         where,
//         include: {
//           user: { include: { profile: true } },
//           order: { select: { id: true, status: true, shippingName: true, shippingPhone: true, shippingCity: true } },
//           orderItem: { include: { product: { include: { images: true, brand: true } } } }
//         },
//         orderBy: { createdAt: 'desc' }
//       });

//       return res.json({ count: requests.length, requests });
//     } catch (error) {
//       return handleAdminError(res, error, "Admin List Returns Error:");
//     }
//   });

//   router.patch('/admin/returns/:returnId/status', async (req, res) => {
//     try {
//       await verifyAdmin(req);
//       const returnId = Number(req.params.returnId);
//       if (!Number.isInteger(returnId) || returnId <= 0) {
//         return res.status(400).json({ error: "Invalid return request ID" });
//       }

//       const existing = await prisma.returnRequest.findUnique({
//         where: { id: returnId },
//         include: {
//           orderItem: { include: { product: true } }
//         }
//       });
//       if (!existing) {
//         return res.status(404).json({ error: "Return request not found" });
//       }

//       const nextStatus = req.body?.status ? String(req.body.status).toUpperCase() : null;
//       if (!nextStatus || !ALLOWED_RETURN_STATUSES.includes(nextStatus)) {
//         return res.status(400).json({ error: "Invalid return status" });
//       }

//       if (existing.type === 'REFUND' && nextStatus === 'EXCHANGE_DISPATCHED') {
//         return res.status(400).json({ error: "Cannot dispatch exchange for a REFUND request" });
//       }
//       if (existing.type === 'EXCHANGE' && nextStatus === 'REFUND_INITIATED') {
//         return res.status(400).json({ error: "Cannot initiate refund for an EXCHANGE request" });
//       }

//       const updateData = { status: nextStatus };
//       if (typeof req.body?.rejectionReason === 'string') {
//         const trimmedReason = req.body.rejectionReason.trim();
//         if (trimmedReason.length > 500) {
//           return res.status(400).json({ error: "rejectionReason cannot exceed 500 characters" });
//         }
//         updateData.rejectionReason = trimmedReason || null;
//       }
//       if (typeof req.body?.gatewayRefundId === 'string') {
//         const trimmedRef = req.body.gatewayRefundId.trim();
//         if (trimmedRef.length > 100) {
//           return res.status(400).json({ error: "gatewayRefundId cannot exceed 100 characters" });
//         }
//         updateData.gatewayRefundId = trimmedRef || null;
//       }

//       const updated = await prisma.returnRequest.update({
//         where: { id: returnId },
//         data: updateData,
//         include: {
//           orderItem: { include: { product: true } }
//         }
//       });

//       await notifyUserSafe({
//         userId: existing.userId,
//         title: `${existing.type === 'REFUND' ? 'Refund' : 'Exchange'} Update — ${nextStatus}`,
//         message: `Your ${existing.type.toLowerCase()} request for Order #SYV-${existing.orderId} is now ${nextStatus}.`,
//         orderId: existing.orderId,
//         productId: existing.orderItem?.productId || null
//       });

//       return res.json({
//         message: "Return request updated successfully",
//         returnRequest: updated
//       });
//     } catch (error) {
//       return handleAdminError(res, error, "Admin Update Return Error:");
//     }
//   });

//   return router;
// };


















const express = require('express');
const jwt = require('jsonwebtoken');

module.exports = function (prisma, sendNotification) {
  const router = express.Router();

  const ALLOWED_RETURN_STATUSES = [
    'REQUESTED',
    'APPROVED',
    'PICKUP_SCHEDULED',
    'RECEIVED',
    'INSPECTED',
    'EXCHANGE_DISPATCHED',
    'REFUND_INITIATED',
    'COMPLETED',
    'REJECTED'
  ];

  const ALLOWED_RETURN_TYPES = ['EXCHANGE', 'REFUND'];

  async function verifyAdmin(req) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) throw new Error("Unauthorized");
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const userId = Number(decoded?.id ?? decoded?.userId);
    if (!Number.isInteger(userId) || userId <= 0) throw new Error("Unauthorized");

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.role !== 'ADMIN') throw new Error("Access denied: Admins only");
    return user.id;
  }

  function handleAdminError(res, error, logLabel) {
    if (logLabel) console.error(logLabel, error);
    if (
      error.message === "Unauthorized" ||
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    if (error.message === "Access denied: Admins only") {
      return res.status(403).json({ error: error.message });
    }
    return res.status(500).json({ error: "Internal Server Error" });
  }

  async function notifyUserSafe(payload) {
    if (typeof sendNotification !== 'function') return;
    try {
      await sendNotification(payload);
    } catch (err) {
      console.error("⚠️ Admin notification error:", err.message);
    }
  }

  function getIstDayStart(dateInput = new Date(), dayOffset = 0) {
    const istOffsetMs = 5.5 * 60 * 60 * 1000;
    const istNow = new Date(dateInput.getTime() + istOffsetMs);
    const istMidnightUtcMs = Date.UTC(
      istNow.getUTCFullYear(),
      istNow.getUTCMonth(),
      istNow.getUTCDate() + dayOffset,
      0,
      0,
      0,
      0
    );
    return new Date(istMidnightUtcMs - istOffsetMs);
  }

  function formatIstShortDay(utcStartMs) {
    const istOffsetMs = 5.5 * 60 * 60 * 1000;
    const istDate = new Date(utcStartMs + istOffsetMs);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayName = days[istDate.getUTCDay()];
    const dayNum = istDate.getUTCDate();
    return `${dayName} ${dayNum}`;
  }

  function resolveCategoryName(product) {
    if (!product) return null;
    if (typeof product.category === 'string' && product.category.trim()) {
      return product.category.trim();
    }
    if (product.category && typeof product.category === 'object' && product.category.name) {
      return String(product.category.name).trim();
    }
    if (typeof product.vibeTag === 'string' && product.vibeTag.trim()) {
      return product.vibeTag.trim();
    }
    return null;
  }

  // =========================================================================
  // ADMIN DASHBOARD - ANALYTICS & FULFILLMENT SNAPSHOT
  // =========================================================================
  router.get('/admin/analytics', async (req, res) => {
    try {
      await verifyAdmin(req);

      const totalTryOns = await prisma.tryOn.count();

      let orders = [];
      try {
        orders = await prisma.order.findMany({
          select: {
            id: true,
            totalAmount: true,
            shippingPincode: true,
            shippingCity: true,
            status: true,
            createdAt: true,
            items: {
              select: {
                quantity: true,
                price: true,
                product: {
                  select: {
                    name: true,
                    price: true,
                    vibeTag: true,
                    brand: { select: { name: true } },
                    category: { select: { name: true } }
                  }
                }
              }
            }
          }
        });
      } catch {
        orders = await prisma.order.findMany({
          select: {
            id: true,
            totalAmount: true,
            shippingPincode: true,
            shippingCity: true,
            status: true,
            createdAt: true,
            items: {
              select: {
                quantity: true,
                price: true,
                product: {
                  select: {
                    name: true,
                    price: true,
                    vibeTag: true,
                    brand: { select: { name: true } }
                  }
                }
              }
            }
          }
        });
      }

      const totalOrders = orders.length;
      const totalRevenue = orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

      const now = new Date();
      const todayStart = getIstDayStart(now, 0);
      const tomorrowStart = getIstDayStart(now, 1);
      const yesterdayStart = getIstDayStart(now, -1);
      const weekStart = getIstDayStart(now, -6);

      let todayOrders = 0;
      let yesterdayOrders = 0;

      const dayBuckets = [];
      for (let i = 6; i >= 0; i -= 1) {
        const start = getIstDayStart(now, -i);
        const end = getIstDayStart(now, -i + 1);
        dayBuckets.push({
          label: i === 0 ? 'Today' : i === 1 ? 'Yesterday' : formatIstShortDay(start.getTime()),
          startMs: start.getTime(),
          endMs: end.getTime(),
          count: 0,
          revenue: 0
        });
      }

      const orderStatusCounts = {
        PENDING: 0,
        SHIPPED: 0,
        DELIVERED: 0,
        RETURNS: 0
      };

      const pincodeStatsMap = {};
      const brandWeeklyMap = {};
      const categorySalesMap = {};

      orders.forEach((o) => {
        const st = String(o.status || '').toUpperCase();
        if (st === 'PENDING' || st === 'CONFIRMED' || st === 'PACKED') {
          orderStatusCounts.PENDING += 1;
        } else if (st === 'SHIPPED' || st === 'IN_TRANSIT' || st === 'OUT_FOR_DELIVERY') {
          orderStatusCounts.SHIPPED += 1;
        } else if (st === 'DELIVERED') {
          orderStatusCounts.DELIVERED += 1;
        } else if (st.includes('RETURN') || st.includes('EXCHANGE') || st.includes('REFUND')) {
          orderStatusCounts.RETURNS += 1;
        }

        const amountNum = Number(o.totalAmount || 0);
        if (o.shippingPincode) {
          const pin = String(o.shippingPincode).trim();
          if (pin) {
            if (!pincodeStatsMap[pin]) {
              pincodeStatsMap[pin] = {
                pincode: pin,
                city: o.shippingCity ? String(o.shippingCity).trim() : null,
                orderCount: 0,
                revenue: 0
              };
            }
            pincodeStatsMap[pin].orderCount += 1;
            pincodeStatsMap[pin].revenue = parseFloat(
              (pincodeStatsMap[pin].revenue + amountNum).toFixed(2)
            );
          }
        }

        let createdMs = NaN;
        let isWithin7Days = false;
        if (o.createdAt) {
          createdMs = new Date(o.createdAt).getTime();
          if (!Number.isNaN(createdMs)) {
            if (createdMs >= todayStart.getTime() && createdMs < tomorrowStart.getTime()) {
              todayOrders += 1;
            } else if (createdMs >= yesterdayStart.getTime() && createdMs < todayStart.getTime()) {
              yesterdayOrders += 1;
            }

            if (createdMs >= weekStart.getTime() && createdMs < tomorrowStart.getTime()) {
              isWithin7Days = true;
            }

            for (const b of dayBuckets) {
              if (createdMs >= b.startMs && createdMs < b.endMs) {
                b.count += 1;
                b.revenue = parseFloat((b.revenue + amountNum).toFixed(2));
                break;
              }
            }
          }
        }

        const orderItems = Array.isArray(o.items) ? o.items : [];
        const seenBrandsInOrder = new Set();
        const seenCategoriesInOrder = new Set();

        for (const item of orderItems) {
          const qty = Math.max(1, Number(item?.quantity || 1));
          const unitPrice = Number(item?.price ?? item?.product?.price ?? 0);
          const lineAmount = unitPrice > 0 ? unitPrice * qty : amountNum / Math.max(1, orderItems.length);

          const brandName = item?.product?.brand?.name ? String(item.product.brand.name).trim() : '';
          if (brandName && isWithin7Days) {
            if (!brandWeeklyMap[brandName]) {
              brandWeeklyMap[brandName] = {
                brandName,
                weeklyRevenue: 0,
                ordersCount: 0
              };
            }
            brandWeeklyMap[brandName].weeklyRevenue = parseFloat(
              (brandWeeklyMap[brandName].weeklyRevenue + lineAmount).toFixed(2)
            );
            if (!seenBrandsInOrder.has(brandName)) {
              brandWeeklyMap[brandName].ordersCount += 1;
              seenBrandsInOrder.add(brandName);
            }
          }

          const catName = resolveCategoryName(item?.product);
          if (catName) {
            if (!categorySalesMap[catName]) {
              categorySalesMap[catName] = {
                categoryName: catName,
                ordersCount: 0,
                revenue: 0
              };
            }
            categorySalesMap[catName].revenue = parseFloat(
              (categorySalesMap[catName].revenue + lineAmount).toFixed(2)
            );
            if (!seenCategoriesInOrder.has(catName)) {
              categorySalesMap[catName].ordersCount += 1;
              seenCategoriesInOrder.add(catName);
            }
          }
        }
      });

      const allPincodes = Object.values(pincodeStatsMap).sort(
        (a, b) => b.orderCount - a.orderCount || b.revenue - a.revenue
      );

      const topPincodes = allPincodes
        .slice(0, 5)
        .map((p) => ({ pincode: p.pincode, orderCount: p.orderCount }));

      const last7DaysOrders = dayBuckets.map(({ label, count, revenue }) => ({
        label,
        count,
        revenue
      }));

      const weeklyBrandRevenue = Object.values(brandWeeklyMap).sort(
        (a, b) => b.weeklyRevenue - a.weeklyRevenue || b.ordersCount - a.ordersCount
      );

      const categorySales = Object.values(categorySalesMap).sort(
        (a, b) => b.ordersCount - a.ordersCount || b.revenue - a.revenue
      );

      const popularTryOns = await prisma.tryOn.groupBy({
        by: ['garmentId'],
        _count: { garmentId: true },
        orderBy: { _count: { garmentId: 'desc' } },
        take: 5
      });

      const garmentIds = popularTryOns.map((t) => t.garmentId).filter(Boolean);
      const garments = garmentIds.length
        ? await prisma.garment.findMany({
            where: { id: { in: garmentIds } },
            include: { product: true }
          })
        : [];
      const garmentMap = new Map(garments.map((g) => [g.id, g]));

      const garmentInsights = popularTryOns
        .map((t) => {
          const g = garmentMap.get(t.garmentId);
          if (!g) return null;
          return {
            garmentName: g.name,
            tryOnCount: t._count.garmentId,
            productId: g.productId || null
          };
        })
        .filter(Boolean);

      let outOfStockCount = 0;
      let lowStockOnlyCount = 0;
      let outOfStockProducts = [];
      let lowStockProducts = [];

      if (prisma.product?.findMany) {
        try {
          const allProducts = await prisma.product.findMany({
            select: {
              id: true,
              name: true,
              price: true,
              stock: true,
              isOutOfStock: true,
              vibeTag: true,
              brand: { select: { name: true } },
              category: { select: { name: true } },
              images: { orderBy: { sortOrder: 'asc' }, take: 1, select: { imageUrl: true } }
            },
            orderBy: { stock: 'asc' }
          });

          outOfStockProducts = allProducts.filter(
            (p) => Boolean(p.isOutOfStock) || Number(p.stock ?? 0) <= 0
          );
          lowStockProducts = allProducts.filter(
            (p) =>
              !Boolean(p.isOutOfStock) &&
              Number(p.stock ?? 0) > 0 &&
              Number(p.stock ?? 0) <= 3
          );

          outOfStockCount = outOfStockProducts.length;
          lowStockOnlyCount = lowStockProducts.length;
        } catch (stockErr) {
          console.error("⚠️ Stock analytics query warning:", stockErr.message);
          outOfStockCount = 0;
          lowStockOnlyCount = 0;
          outOfStockProducts = [];
          lowStockProducts = [];
        }
      }

      const lowStockCount = outOfStockCount + lowStockOnlyCount;

      res.json({
        success: true,
        analytics: {
          totalTryOns,
          totalOrders,
          todayOrders,
          yesterdayOrders,
          last7DaysOrders,
          totalRevenue: parseFloat(totalRevenue.toFixed(2)),
          topPincodes,
          allPincodes,
          weeklyBrandRevenue,
          categorySales,
          garmentInsights,
          orderStatusCounts,
          lowStockCount,
          outOfStockCount,
          lowStockOnlyCount,
          outOfStockProducts,
          lowStockProducts
        }
      });
    } catch (error) {
      return handleAdminError(res, error, "Admin Analytics Error:");
    }
  });

  // =========================================================================
  // ADMIN PUSH NOTIFICATION TRIGGER (DISPATCHES VIA BACKEND HELPER)
  // =========================================================================
  router.post('/admin/notifications/send', async (req, res) => {
    try {
      await verifyAdmin(req);

      const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
      const message =
        typeof req.body?.message === 'string'
          ? req.body.message.trim()
          : typeof req.body?.body === 'string'
          ? req.body.body.trim()
          : '';

      if (!title || !message) {
        return res.status(400).json({ error: "title and message are required" });
      }
      if (title.length > 120 || message.length > 500) {
        return res.status(400).json({ error: "title or message exceeds allowed length" });
      }

      const rawTarget = req.body?.targetUserId;
      let targetUserId = null;
      if (rawTarget !== undefined && rawTarget !== null && String(rawTarget).trim() !== '') {
        const parsed = Number(rawTarget);
        if (!Number.isInteger(parsed) || parsed <= 0) {
          return res.status(400).json({ error: "Invalid targetUserId" });
        }
        targetUserId = parsed;
      }

      if (typeof sendNotification !== 'function') {
        return res.status(503).json({ error: "Notification service is not configured on server" });
      }

      await sendNotification({
        userId: targetUserId,
        audience: targetUserId ? 'USER' : 'ALL',
        title,
        message
      });

      return res.json({
        success: true,
        message: "Notification dispatched successfully"
      });
    } catch (error) {
      return handleAdminError(res, error, "Admin Send Notification Error:");
    }
  });

  // =========================================================================
  // STORE CONFIG - COD HANDLING FEE
  // =========================================================================
  router.get('/admin/store-config/cod-fee', async (req, res) => {
    try {
      await verifyAdmin(req);
      const config = await prisma.storeConfig.findFirst({ where: { id: 1 } });
      return res.json({ codFee: config?.codFee ?? 0, config });
    } catch (error) {
      return handleAdminError(res, error, "Get COD Fee Error:");
    }
  });

  router.patch('/admin/store-config/cod-fee', async (req, res) => {
    try {
      await verifyAdmin(req);
      const numericFee = Number(req.body?.codFee);
      if (!Number.isFinite(numericFee) || numericFee < 0 || numericFee > 1000) {
        return res.status(400).json({ error: "codFee must be a valid number between 0 and 1000" });
      }

      const roundedFee = parseFloat(numericFee.toFixed(2));
      const existing = await prisma.storeConfig.findFirst({ where: { id: 1 } });

      const updatedConfig = existing
        ? await prisma.storeConfig.update({
            where: { id: existing.id },
            data: { codFee: roundedFee }
          })
        : await prisma.storeConfig.create({
            data: { id: 1, codFee: roundedFee }
          });

      return res.json({
        message: "COD fee updated successfully",
        codFee: updatedConfig.codFee,
        config: updatedConfig
      });
    } catch (error) {
      return handleAdminError(res, error, "Update COD Fee Error:");
    }
  });

  // =========================================================================
  // ADMIN RETURN / EXCHANGE / DAMAGED-REFUND MANAGEMENT
  // =========================================================================
  router.get('/admin/returns', async (req, res) => {
    try {
      await verifyAdmin(req);
      const where = {};

      if (req.query?.status && String(req.query.status).toUpperCase() !== 'ALL') {
        const normalizedStatus = String(req.query.status).toUpperCase();
        if (!ALLOWED_RETURN_STATUSES.includes(normalizedStatus)) {
          return res.status(400).json({ error: "Invalid return status filter" });
        }
        where.status = normalizedStatus;
      }

      if (req.query?.type && String(req.query.type).toUpperCase() !== 'ALL') {
        const normalizedType = String(req.query.type).toUpperCase();
        if (!ALLOWED_RETURN_TYPES.includes(normalizedType)) {
          return res.status(400).json({ error: "Invalid return type filter" });
        }
        where.type = normalizedType;
      }

      const requests = await prisma.returnRequest.findMany({
        where,
        include: {
          user: { include: { profile: true } },
          order: { select: { id: true, status: true, shippingName: true, shippingPhone: true, shippingCity: true } },
          orderItem: { include: { product: { include: { images: true, brand: true } } } }
        },
        orderBy: { requestedAt: 'desc' }
      });

      return res.json({ count: requests.length, requests });
    } catch (error) {
      return handleAdminError(res, error, "Admin List Returns Error:");
    }
  });

  router.patch('/admin/returns/:returnId/status', async (req, res) => {
    try {
      await verifyAdmin(req);
      const returnId = Number(req.params.returnId);
      if (!Number.isInteger(returnId) || returnId <= 0) {
        return res.status(400).json({ error: "Invalid return request ID" });
      }

      const existing = await prisma.returnRequest.findUnique({
        where: { id: returnId },
        include: {
          orderItem: { include: { product: true } }
        }
      });
      if (!existing) {
        return res.status(404).json({ error: "Return request not found" });
      }

      const nextStatus = req.body?.status ? String(req.body.status).toUpperCase() : null;
      if (!nextStatus || !ALLOWED_RETURN_STATUSES.includes(nextStatus)) {
        return res.status(400).json({ error: "Invalid return status" });
      }

      if (existing.type === 'REFUND' && nextStatus === 'EXCHANGE_DISPATCHED') {
        return res.status(400).json({ error: "Cannot dispatch exchange for a REFUND request" });
      }
      if (existing.type === 'EXCHANGE' && nextStatus === 'REFUND_INITIATED') {
        return res.status(400).json({ error: "Cannot initiate refund for an EXCHANGE request" });
      }

      const updateData = { status: nextStatus };
      if (typeof req.body?.rejectionReason === 'string') {
        const trimmedReason = req.body.rejectionReason.trim();
        if (trimmedReason.length > 500) {
          return res.status(400).json({ error: "rejectionReason cannot exceed 500 characters" });
        }
        updateData.rejectionReason = trimmedReason || null;
      }
      if (typeof req.body?.gatewayRefundId === 'string') {
        const trimmedRef = req.body.gatewayRefundId.trim();
        if (trimmedRef.length > 100) {
          return res.status(400).json({ error: "gatewayRefundId cannot exceed 100 characters" });
        }
        updateData.gatewayRefundId = trimmedRef || null;
      }

      const updated = await prisma.returnRequest.update({
        where: { id: returnId },
        data: updateData,
        include: {
          orderItem: { include: { product: true } }
        }
      });

      await notifyUserSafe({
        userId: existing.userId,
        title: `${existing.type === 'REFUND' ? 'Refund' : 'Exchange'} Update — ${nextStatus}`,
        message: `Your ${existing.type.toLowerCase()} request for Order #SYV-${existing.orderId} is now ${nextStatus}.`,
        orderId: existing.orderId,
        productId: existing.orderItem?.productId || null
      });

      return res.json({
        message: "Return request updated successfully",
        returnRequest: updated
      });
    } catch (error) {
      return handleAdminError(res, error, "Admin Update Return Error:");
    }
  });

  return router;
};