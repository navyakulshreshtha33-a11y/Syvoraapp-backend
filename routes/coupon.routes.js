// const express = require('express');
// const jwt = require('jsonwebtoken');

// module.exports = function (prisma) {
//   const router = express.Router();

//   const verifyToken = (req, res, next) => {
//     try {
//       const authHeader = req.headers.authorization;
//       if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
//       const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;
//       if (!token) return res.status(401).json({ error: "Unauthorized" });
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);
//       const userId = Number(decoded.id);
//       if (!Number.isInteger(userId) || userId <= 0) {
//         return res.status(401).json({ error: "Invalid token" });
//       }
//       req.userId = userId;
//       next();
//     } catch {
//       return res.status(401).json({ error: "Invalid token" });
//     }
//   };

//   // 1. Validate / Apply Coupon
//   router.post('/apply', verifyToken, async (req, res) => {
//     try {
//       const { code } = req.body || {};
//       if (typeof code !== 'string' || !code.trim()) {
//         return res.status(400).json({ error: "Coupon code required" });
//       }

//       const cleanCode = code.toUpperCase().trim();
//       if (cleanCode.length > 30) {
//         return res.status(400).json({ error: "Invalid coupon code" });
//       }

//       const coupon = await prisma.coupon.findUnique({ where: { code: cleanCode } });

//       if (!coupon || !coupon.isActive) {
//         return res.status(400).json({ error: "Invalid or expired coupon code" });
//       }

//       if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
//         return res.status(400).json({ error: "Invalid or expired coupon code" });
//       }

//       // Total usage limit check
//       if (coupon.usedCount >= coupon.usageLimit) {
//         return res.status(400).json({ error: "Offer limit reached! This coupon is no longer available." });
//       }

//       // Per-user single-use check
//       const alreadyUsed = await prisma.couponRedemption.findUnique({
//         where: {
//           couponId_userId: {
//             couponId: coupon.id,
//             userId: req.userId
//           }
//         }
//       });

//       if (alreadyUsed) {
//         return res.status(400).json({ error: "You have already used this coupon code once!" });
//       }

//       res.json({
//         success: true,
//         couponId: coupon.id,
//         code: coupon.code,
//         discountPct: coupon.discountPct,
//         message: `${coupon.discountPct}% discount code applied!`
//       });
//     } catch (error) {
//       console.error("Coupon verification error:", error);
//       res.status(500).json({ error: "Internal Server Error" });
//     }
//   });

//   // 2. Admin: Create Coupon
//   router.post('/', verifyToken, verifyAdminUser, async (req, res) => {
//     try {
//       const rawCode = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
//       const pct = Number(req.body?.discountPct);
//       const limit = req.body?.usageLimit !== undefined && req.body?.usageLimit !== ''
//         ? Number(req.body.usageLimit)
//         : 5;
//       const isActive = req.body?.isActive !== undefined ? Boolean(req.body.isActive) : true;

//       if (!rawCode || !/^[A-Z0-9_-]{3,25}$/.test(rawCode)) {
//         return res.status(400).json({
//           error: "Coupon code must be 3-25 letters/numbers/underscores/hyphens (e.g. SYVORA15).",
//         });
//       }
//       if (!Number.isFinite(pct) || pct <= 0 || pct > 90) {
//         return res.status(400).json({ error: "Discount percentage must be between 1 and 90." });
//       }
//       if (!Number.isInteger(limit) || limit <= 0 || limit > 1000000) {
//         return res.status(400).json({ error: "Usage limit must be a positive whole number." });
//       }

//       const existing = await prisma.coupon.findUnique({ where: { code: rawCode } });
//       if (existing) {
//         return res.status(409).json({ error: `Coupon code ${rawCode} already exists.` });
//       }

//       const created = await prisma.coupon.create({
//         data: {
//           code: rawCode,
//           discountPct: pct,
//           usageLimit: limit,
//           usedCount: 0,
//           isActive,
//         },
//       });

//       return res.status(201).json({
//         message: `Coupon ${created.code} created!`,
//         coupon: created,
//       });
//     } catch (error) {
//       console.error("Create coupon error:", error);
//       return res.status(500).json({ error: "Internal Server Error" });
//     }
//   });

//   // 3. Admin: Toggle Coupon Active Status
//   router.patch('/:id/toggle', verifyToken, verifyAdminUser, async (req, res) => {
//     try {
//       const couponId = Number(req.params.id);
//       if (!Number.isInteger(couponId) || couponId <= 0) {
//         return res.status(400).json({ error: "Invalid coupon ID" });
//       }

//       const existing = await prisma.coupon.findUnique({ where: { id: couponId } });
//       if (!existing) {
//         return res.status(404).json({ error: "Coupon not found" });
//       }

//       const updated = await prisma.coupon.update({
//         where: { id: couponId },
//         data: { isActive: !existing.isActive },
//       });

//       return res.json({
//         message: `Coupon ${updated.code} is now ${updated.isActive ? 'ACTIVE' : 'INACTIVE'}.`,
//         coupon: updated,
//       });
//     } catch (error) {
//       console.error("Toggle coupon error:", error);
//       return res.status(500).json({ error: "Internal Server Error" });
//     }
//   });

//   return router;
// };
























// const express = require('express');
// const jwt = require('jsonwebtoken');

// module.exports = function (prisma) {
//   const router = express.Router();

//   const verifyToken = (req, res, next) => {
//     try {
//       const authHeader = req.headers.authorization;
//       if (!authHeader) return res.status(401).json({ error: "Unauthorized" });
//       const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;
//       if (!token) return res.status(401).json({ error: "Unauthorized" });
//       const decoded = jwt.verify(token, process.env.JWT_SECRET);
//       const userId = Number(decoded.id);
//       if (!Number.isInteger(userId) || userId <= 0) {
//         return res.status(401).json({ error: "Invalid token" });
//       }
//       req.userId = userId;
//       req.userRole = decoded.role || null;
//       next();
//     } catch {
//       return res.status(401).json({ error: "Invalid token" });
//     }
//   };

//   const verifyAdminUser = async (req, res, next) => {
//     try {
//       if (!req.userId) {
//         return res.status(401).json({ error: "Unauthorized" });
//       }
//       const user = await prisma.user.findUnique({
//         where: { id: req.userId },
//         select: { id: true, role: true },
//       });
//       if (!user) {
//         return res.status(401).json({ error: "Unauthorized" });
//       }
//       if (String(user.role || '').toUpperCase() !== 'ADMIN') {
//         return res.status(403).json({ error: "Admins only!" });
//       }
//       next();
//     } catch (error) {
//       console.error("Admin check error:", error);
//       return res.status(500).json({ error: "Internal Server Error" });
//     }
//   };

//   // 1. Validate / Apply Coupon
//   router.post('/apply', verifyToken, async (req, res) => {
//     try {
//       const { code } = req.body || {};
//       if (typeof code !== 'string' || !code.trim()) {
//         return res.status(400).json({ error: "Coupon code required" });
//       }

//       const cleanCode = code.toUpperCase().trim();
//       if (cleanCode.length > 30) {
//         return res.status(400).json({ error: "Invalid coupon code" });
//       }

//       const coupon = await prisma.coupon.findUnique({ where: { code: cleanCode } });

//       if (!coupon || !coupon.isActive) {
//         return res.status(400).json({ error: "Invalid or expired coupon code" });
//       }

//       if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
//         return res.status(400).json({ error: "Invalid or expired coupon code" });
//       }

//       // Total usage limit check
//       if (coupon.usedCount >= coupon.usageLimit) {
//         return res.status(400).json({ error: "Offer limit reached! This coupon is no longer available." });
//       }

//       // Per-user single-use check
//       const alreadyUsed = await prisma.couponRedemption.findUnique({
//         where: {
//           couponId_userId: {
//             couponId: coupon.id,
//             userId: req.userId
//           }
//         }
//       });

//       if (alreadyUsed) {
//         return res.status(400).json({ error: "You have already used this coupon code once!" });
//       }

//       res.json({
//         success: true,
//         couponId: coupon.id,
//         code: coupon.code,
//         discountPct: coupon.discountPct,
//         message: `${coupon.discountPct}% discount code applied!`
//       });
//     } catch (error) {
//       console.error("Coupon verification error:", error);
//       res.status(500).json({ error: "Internal Server Error" });
//     }
//   });

//   // 2. Admin: Create Coupon
//   router.post('/', verifyToken, verifyAdminUser, async (req, res) => {
//     try {
//       const rawCode = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
//       const pct = Number(req.body?.discountPct);
//       const limit = req.body?.usageLimit !== undefined && req.body?.usageLimit !== ''
//         ? Number(req.body.usageLimit)
//         : 5;
//       const isActive = req.body?.isActive !== undefined ? Boolean(req.body.isActive) : true;

//       if (!rawCode || !/^[A-Z0-9_-]{3,25}$/.test(rawCode)) {
//         return res.status(400).json({
//           error: "Coupon code must be 3-25 letters/numbers/underscores/hyphens (e.g. SYVORA15).",
//         });
//       }
//       if (!Number.isFinite(pct) || pct <= 0 || pct > 90) {
//         return res.status(400).json({ error: "Discount percentage must be between 1 and 90." });
//       }
//       if (!Number.isInteger(limit) || limit <= 0 || limit > 1000000) {
//         return res.status(400).json({ error: "Usage limit must be a positive whole number." });
//       }

//       const existing = await prisma.coupon.findUnique({ where: { code: rawCode } });
//       if (existing) {
//         return res.status(409).json({ error: `Coupon code ${rawCode} already exists.` });
//       }

//       const created = await prisma.coupon.create({
//         data: {
//           code: rawCode,
//           discountPct: pct,
//           usageLimit: limit,
//           usedCount: 0,
//           isActive,
//         },
//       });

//       return res.status(201).json({
//         message: `Coupon ${created.code} created!`,
//         coupon: created,
//       });
//     } catch (error) {
//       console.error("Create coupon error:", error);
//       return res.status(500).json({ error: "Internal Server Error" });
//     }
//   });

//   // 3. Admin: Toggle Coupon Active Status
//   router.patch('/:id/toggle', verifyToken, verifyAdminUser, async (req, res) => {
//     try {
//       const couponId = Number(req.params.id);
//       if (!Number.isInteger(couponId) || couponId <= 0) {
//         return res.status(400).json({ error: "Invalid coupon ID" });
//       }

//       const existing = await prisma.coupon.findUnique({ where: { id: couponId } });
//       if (!existing) {
//         return res.status(404).json({ error: "Coupon not found" });
//       }

//       const updated = await prisma.coupon.update({
//         where: { id: couponId },
//         data: { isActive: !existing.isActive },
//       });

//       return res.json({
//         message: `Coupon ${updated.code} is now ${updated.isActive ? 'ACTIVE' : 'INACTIVE'}.`,
//         coupon: updated,
//       });
//     } catch (error) {
//       console.error("Toggle coupon error:", error);
//       return res.status(500).json({ error: "Internal Server Error" });
//     }
//   });

//   return router;
// };














const express = require('express');
const jwt = require('jsonwebtoken');

module.exports = function (prisma) {
  const router = express.Router();

  function getOptionalUser(req) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userId = Number(decoded?.id ?? decoded?.userId);
      return Number.isInteger(userId) && userId > 0 ? { id: userId, role: decoded?.role } : null;
    } catch {
      return null;
    }
  }

  async function verifyAdmin(req) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new Error('Unauthorized');
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = Number(decoded?.id ?? decoded?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      throw new Error('Unauthorized');
    }
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.role !== 'ADMIN') {
      throw new Error('Access denied: Admins only');
    }
    return user.id;
  }

  function normalizeCoupon(raw, subtotal = 0, isRedeemed = false) {
    const code = String(raw?.code || '').trim().toUpperCase();
    const discountPct = Number(raw?.discountPct ?? raw?.discountPercent ?? 0);
    const maxDiscount =
      raw?.maxDiscount !== undefined && raw?.maxDiscount !== null
        ? Number(raw.maxDiscount)
        : null;
    const minOrderAmount = Number(raw?.minOrderAmount ?? raw?.minCartValue ?? 0);
    const usageLimit = Number(raw?.usageLimit ?? 0);
    const usedCount = Number(raw?.usedCount ?? 0);
    const isActive = raw?.isActive !== false;

    const now = Date.now();
    const expiresAt = raw?.expiresAt ? new Date(raw.expiresAt).getTime() : null;
    const isExpired = expiresAt !== null && !Number.isNaN(expiresAt) && expiresAt < now;
    const isLimitReached = usageLimit > 0 && usedCount >= usageLimit;
    const meetsMinOrder = subtotal <= 0 || subtotal >= minOrderAmount;

    let discountAmount = 0;
    if (subtotal > 0 && discountPct > 0 && meetsMinOrder) {
      discountAmount = (subtotal * discountPct) / 100;
      if (maxDiscount !== null && maxDiscount > 0) {
        discountAmount = Math.min(discountAmount, maxDiscount);
      }
      discountAmount = Math.min(discountAmount, subtotal);
      discountAmount = Number(discountAmount.toFixed(2));
    }

    const eligible =
      isActive && !isRedeemed && !isExpired && !isLimitReached && meetsMinOrder;

    let ineligibleReason = null;
    if (!isActive) ineligibleReason = 'Coupon is currently inactive';
    else if (isRedeemed) ineligibleReason = 'Already redeemed on this account';
    else if (isExpired) ineligibleReason = 'Coupon has expired';
    else if (isLimitReached) ineligibleReason = 'Coupon usage limit reached';
    else if (!meetsMinOrder) {
      ineligibleReason = `Add ₹${Math.max(
        0,
        Math.ceil(minOrderAmount - subtotal)
      ).toLocaleString('en-IN')} more to unlock`;
    }

    const remainingUses = usageLimit > 0 ? Math.max(0, usageLimit - usedCount) : null;

    return {
      id: raw?.id ?? code,
      code,
      discountPct,
      maxDiscount,
      minOrderAmount,
      usageLimit,
      usedCount,
      remainingUses,
      expiresAt: raw?.expiresAt ?? null,
      isActive,
      isRedeemed,
      isExpired,
      isLimitReached,
      meetsMinOrder,
      eligible,
      isUsable: eligible,
      ineligibleReason,
      statusReason:
        ineligibleReason ||
        (minOrderAmount > 0
          ? `Flat ${discountPct}% OFF on orders above ₹${minOrderAmount.toLocaleString('en-IN')}`
          : `Flat ${discountPct}% OFF on eligible Syvora orders`),
      estimatedSavings: eligible ? discountAmount : 0,
      estimatedDiscount: eligible ? discountAmount : 0,
    };
  }

  async function findRedeemedCouponIds(userId) {
    if (!userId || !prisma?.couponRedemption?.findMany) return new Set();
    try {
      const records = await prisma.couponRedemption.findMany({
        where: { userId },
        select: { couponId: true },
      });
      return new Set(records.map((r) => r.couponId));
    } catch {
      return new Set();
    }
  }

  // GET /api/coupons?subtotal=1999&includeAll=true
  router.get('/', async (req, res) => {
    try {
      const subtotal = Math.max(0, Number(req.query?.subtotal || 0));
      const includeAll = String(req.query?.includeAll || '').toLowerCase() === 'true';
      const user = getOptionalUser(req);
      const redeemedIds = await findRedeemedCouponIds(user?.id);

      let rows = [];
      if (prisma?.coupon?.findMany) {
        rows = await prisma.coupon.findMany({
          orderBy: { id: 'desc' },
        });
      }

      const normalized = rows
        .map((r) => normalizeCoupon(r, subtotal, redeemedIds.has(r.id)))
        .filter((c) => (includeAll ? true : c.isActive));

      const eligibleOnly = normalized.filter((c) => c.eligible);
      eligibleOnly.sort(
        (a, b) =>
          b.estimatedSavings - a.estimatedSavings || b.discountPct - a.discountPct
      );
      const bestCouponCode = eligibleOnly[0]?.code || null;

      return res.json({
        success: true,
        coupons: normalized,
        bestCouponCode,
      });
    } catch (error) {
      console.error('GET /coupons error:', error);
      return res.status(500).json({ error: 'Failed to load coupons' });
    }
  });

  async function evaluateCouponCode(req, res) {
    const cleanCode = String(req.body?.code || '').trim().toUpperCase();
    const subtotal = Math.max(0, Number(req.body?.subtotal || 0));

    if (!cleanCode) {
      return res.status(400).json({ valid: false, error: 'Please enter a coupon code' });
    }

    if (!prisma?.coupon?.findFirst) {
      return res.status(404).json({ valid: false, error: 'Coupon service unavailable' });
    }

    const coupon = await prisma.coupon.findFirst({
      where: {
        code: { equals: cleanCode, mode: 'insensitive' },
      },
    });

    if (!coupon) {
      return res.status(404).json({ valid: false, error: 'Invalid coupon code' });
    }

    const user = getOptionalUser(req);
    const redeemedIds = await findRedeemedCouponIds(user?.id);
    const info = normalizeCoupon(coupon, subtotal, redeemedIds.has(coupon.id));

    if (!info.eligible) {
      return res.status(400).json({
        valid: false,
        error: info.ineligibleReason || 'Coupon is not eligible for this order',
        coupon: info,
      });
    }

    const discountedSubtotal = Math.max(
      0,
      Number((subtotal - info.estimatedSavings).toFixed(2))
    );

    return res.json({
      valid: true,
      success: true,
      couponId: coupon.id,
      code: info.code,
      discountPct: info.discountPct,
      discountAmount: info.estimatedSavings,
      discountedSubtotal,
      finalAmount: discountedSubtotal,
      message: `${info.discountPct}% discount applied`,
      coupon: info,
    });
  }

  // POST /api/coupons/apply & POST /api/coupons/validate
  router.post('/apply', async (req, res) => {
    try {
      return await evaluateCouponCode(req, res);
    } catch (error) {
      console.error('POST /coupons/apply error:', error);
      return res.status(500).json({ valid: false, error: 'Could not apply coupon' });
    }
  });

  router.post('/validate', async (req, res) => {
    try {
      return await evaluateCouponCode(req, res);
    } catch (error) {
      console.error('POST /coupons/validate error:', error);
      return res.status(500).json({ valid: false, error: 'Could not validate coupon' });
    }
  });

  // POST /api/coupons (Admin create)
  router.post('/', async (req, res) => {
    try {
      await verifyAdmin(req);
      const code = String(req.body?.code || '').trim().toUpperCase();
      const discountPct = Number(req.body?.discountPct);
      const usageLimit = Number(req.body?.usageLimit ?? 100);
      const minOrderAmount = Number(req.body?.minOrderAmount ?? 0);
      const maxDiscount =
        req.body?.maxDiscount !== undefined &&
        req.body?.maxDiscount !== null &&
        req.body?.maxDiscount !== ''
          ? Number(req.body?.maxDiscount)
          : null;

      if (!code) {
        return res.status(400).json({ error: 'Coupon code is required' });
      }
      if (!Number.isFinite(discountPct) || discountPct <= 0 || discountPct > 90) {
        return res.status(400).json({ error: 'Discount % must be between 1 and 90' });
      }
      if (!Number.isInteger(usageLimit) || usageLimit <= 0) {
        return res.status(400).json({ error: 'Usage limit must be a positive integer' });
      }

      const created = await prisma.coupon.create({
        data: {
          code,
          discountPct,
          usageLimit,
          usedCount: 0,
          minOrderAmount:
            Number.isFinite(minOrderAmount) && minOrderAmount > 0 ? minOrderAmount : 0,
          maxDiscount:
            maxDiscount !== null && Number.isFinite(maxDiscount) && maxDiscount > 0
              ? maxDiscount
              : null,
          isActive: req.body?.isActive !== false,
        },
      });

      return res.status(201).json({
        success: true,
        message: `Coupon ${code} created`,
        coupon: normalizeCoupon(created),
      });
    } catch (error) {
      if (error.message === 'Unauthorized' || error.name === 'JsonWebTokenError') {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      if (error.message === 'Access denied: Admins only') {
        return res.status(403).json({ error: error.message });
      }
      if (error.code === 'P2002') {
        return res.status(409).json({ error: 'Coupon code already exists' });
      }
      console.error('POST /coupons error:', error);
      return res.status(500).json({ error: 'Failed to create coupon' });
    }
  });

  // PATCH /api/coupons/:id/toggle (Admin toggle)
  router.patch('/:id/toggle', async (req, res) => {
    try {
      await verifyAdmin(req);
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid coupon ID' });
      }

      const existing = await prisma.coupon.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ error: 'Coupon not found' });
      }

      const updated = await prisma.coupon.update({
        where: { id },
        data: { isActive: !existing.isActive },
      });

      return res.json({
        success: true,
        coupon: normalizeCoupon(updated),
      });
    } catch (error) {
      if (error.message === 'Unauthorized' || error.name === 'JsonWebTokenError') {
        return res.status(401).json({ error: 'Unauthorized' });
      }
      if (error.message === 'Access denied: Admins only') {
        return res.status(403).json({ error: error.message });
      }
      console.error('PATCH /coupons/:id/toggle error:', error);
      return res.status(500).json({ error: 'Failed to toggle coupon' });
    }
  });

  return router;
};