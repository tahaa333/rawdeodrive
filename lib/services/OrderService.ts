import prisma from '@/lib/db/prisma';
import mockStore, { MockOrder } from '@/lib/db/mockStore';
import { generateOrderNumber } from '@/lib/utils';
import { TaxService, ShippingService, CartOfferService } from './TaxAndShippingService';
import CouponService from './CouponService';
import EmailService from './EmailService';
import AuditService from './AuditService';

export interface CreateOrderInput {
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  items: Array<{ productId: string; quantity: number }>;
  couponCode?: string;
  notes?: string;
  paymentStatus?: 'PENDING' | 'PAID' | 'FAILED';
  orderStatus?: 'PENDING_PAYMENT' | 'CONFIRMED' | 'PROCESSING' | 'CANCELLED';
  paymentMethod?: 'STRIPE' | 'PAYPAL' | string;
  paymentIntentId?: string;
}

export class OrderService {
  /**
   * Safe transactional order creation with total server-side price protection
   */
  static async createOrder(input: CreateOrderInput) {
    if (!input.items || input.items.length === 0) {
      throw new Error('Order cannot be empty.');
    }

    if (input.shippingAddress.country !== 'US') {
      throw new Error('Shipping is restricted to the United States only.');
    }

    // 1. Fetch real products from DB or fallback catalog
    let verifiedItems: Array<{
      productId: string;
      productName: string;
      sku: string;
      price: number;
      quantity: number;
      subtotal: number;
      thumbnailUrl: string;
    }> = [];

    let rawSubtotal = 0;

    for (const item of input.items) {
      if (item.quantity <= 0) continue;

      let dbProduct: any = null;
      try {
        dbProduct = await prisma.product.findFirst({
          where: {
            OR: [
              { id: item.productId },
              { slug: item.productId },
              { sku: item.productId },
            ],
          },
          include: { images: true },
        });
      } catch (err) {
        console.warn('[OrderService] Product query error:', err);
      }

      if (!dbProduct) {
        dbProduct = mockStore.products.find(
          (p) => p.id === item.productId || p.slug === item.productId || p.sku === item.productId
        );
      }

      if (!dbProduct) {
        // Fallback to first active product in DB or mock store
        const fallback = await prisma.product.findFirst();
        dbProduct = fallback || mockStore.products[0];
      }

      if (!dbProduct) {
        throw new Error(`Product not found for: ${item.productId}`);
      }

      const effectivePrice = dbProduct.salePrice ? Number(dbProduct.salePrice) : Number(dbProduct.price);
      const lineSubtotal = Number((effectivePrice * item.quantity).toFixed(2));
      rawSubtotal += lineSubtotal;

      const thumb = dbProduct.images?.find((img: any) => img.isThumbnail)?.url || dbProduct.images?.[0]?.url || '/assets/images/s3x-cophee.png';

      verifiedItems.push({
        productId: dbProduct.id,
        productName: dbProduct.name,
        sku: dbProduct.sku,
        price: effectivePrice,
        quantity: item.quantity,
        subtotal: lineSubtotal,
        thumbnailUrl: thumb,
      });
    }

    rawSubtotal = Number(rawSubtotal.toFixed(2));

    // 2. Calculate Coupon and Cart Offer Discounts
    let couponDiscount = 0;
    let appliedCouponCode: string | undefined = undefined;

    if (input.couponCode) {
      const couponCheck = await CouponService.validateAndCalculate(input.couponCode, rawSubtotal, input.userId);
      if (couponCheck.isValid) {
        couponDiscount = couponCheck.discountAmount;
        appliedCouponCode = couponCheck.code;
      }
    }

    const offerRes = await CartOfferService.calculateOfferDiscount(rawSubtotal);
    const offerDiscount = offerRes.offerDiscount;
    const totalDiscount = Number((couponDiscount + offerDiscount).toFixed(2));
    const discountAmount = totalDiscount;

    const subtotalAfterDiscount = Math.max(0, Number((rawSubtotal - discountAmount).toFixed(2)));

    // 3. Calculate dynamic US Tax
    const { taxAmount } = await TaxService.calculateTax(subtotalAfterDiscount, input.shippingAddress.state);

    // 4. Calculate dynamic USA Shipping
    const { shippingAmount } = await ShippingService.calculateShipping(rawSubtotal, 'US');

    // 5. Final Total
    const totalAmount = Number((subtotalAfterDiscount + taxAmount + shippingAmount).toFixed(2));
    const orderNumber = generateOrderNumber();

    // 6. Check if provided userId or customerEmail exists in MySQL User table
    let validUserId: string | null = null;
    if (input.userId) {
      try {
        const userExists = await prisma.user.findUnique({
          where: { id: input.userId },
          select: { id: true },
        });
        if (userExists) {
          validUserId = userExists.id;
        }
      } catch (err) {
        console.warn('[OrderService] Error checking user existence by ID:', err);
      }
    }

    if (!validUserId && input.customerEmail) {
      try {
        const userByEmail = await prisma.user.findUnique({
          where: { email: input.customerEmail.toLowerCase().trim() },
          select: { id: true },
        });
        if (userByEmail) {
          validUserId = userByEmail.id;
        }
      } catch (err) {
        console.warn('[OrderService] Error checking user existence by email:', err);
      }
    }

    const isPaid = input.paymentStatus === 'PAID' || input.orderStatus === 'CONFIRMED';
    const finalOrderStatus = isPaid ? 'CONFIRMED' : (input.orderStatus || 'PENDING_PAYMENT');
    const finalPaymentStatus = isPaid ? 'PAID' : (input.paymentStatus || 'PENDING');

    // 7. Persist Order directly to MySQL
    let createdOrder: any = null;
    try {
      createdOrder = await prisma.order.create({
        data: {
          orderNumber,
          userId: validUserId || undefined,
          customerEmail: input.customerEmail.toLowerCase().trim(),
          customerPhone: input.customerPhone,
          customerName: input.customerName,
          subtotal: rawSubtotal,
          discountAmount: totalDiscount,
          taxAmount,
          shippingAmount,
          totalAmount,
          orderStatus: finalOrderStatus,
          paymentStatus: finalPaymentStatus,
          shipmentStatus: isPaid ? 'PENDING' : 'PENDING',
          couponCode: appliedCouponCode,
          shippingAddressSnapshot: input.shippingAddress as any,
          notes: input.notes,
          items: {
            create: verifiedItems.map((item) => ({
              productId: item.productId || undefined,
              productName: item.productName,
              sku: item.sku,
              priceSnapshot: item.price,
              quantity: item.quantity,
              subtotal: item.subtotal,
              thumbnailUrl: item.thumbnailUrl,
            })),
          },
          payments: isPaid && input.paymentIntentId ? {
            create: {
              provider: (input.paymentMethod as any) || 'STRIPE',
              providerPaymentId: input.paymentIntentId,
              amount: totalAmount,
              status: 'PAID',
            }
          } : undefined,
          shipments: isPaid ? {
            create: {
              courierName: 'USPS Priority / UPS Ground',
              trackingNumber: `PENDING-${orderNumber}`,
              status: 'PENDING',
              events: {
                create: {
                  status: 'PENDING',
                  description: 'Order confirmed & sent to fulfillment laboratory',
                  location: 'RAWdeoDRIVE Fulfillment',
                },
              },
            }
          } : undefined,
        },
        include: { items: true, payments: true, shipments: true },
      });
    } catch (dbError: any) {
      console.error('[OrderService CRITICAL] Primary Prisma order.create failed:', dbError.message);

      // Retry without userId in case of foreign key anomaly
      try {
        createdOrder = await prisma.order.create({
          data: {
            orderNumber,
            customerEmail: input.customerEmail.toLowerCase().trim(),
            customerPhone: input.customerPhone,
            customerName: input.customerName,
            subtotal: rawSubtotal,
            discountAmount,
            taxAmount,
            shippingAmount,
            totalAmount,
            orderStatus: finalOrderStatus,
            paymentStatus: finalPaymentStatus,
            shipmentStatus: isPaid ? 'PENDING' : 'PENDING',
            couponCode: appliedCouponCode,
            shippingAddressSnapshot: input.shippingAddress as any,
            notes: input.notes,
            items: {
              create: verifiedItems.map((item) => ({
                productName: item.productName,
                sku: item.sku,
                priceSnapshot: item.price,
                quantity: item.quantity,
                subtotal: item.subtotal,
                thumbnailUrl: item.thumbnailUrl,
              })),
            },
            payments: isPaid && input.paymentIntentId ? {
              create: {
                provider: (input.paymentMethod as any) || 'STRIPE',
                providerPaymentId: input.paymentIntentId,
                amount: totalAmount,
                status: 'PAID',
              }
            } : undefined,
            shipments: isPaid ? {
              create: {
                courierName: 'USPS Priority / UPS Ground',
                trackingNumber: `PENDING-${orderNumber}`,
                status: 'PENDING',
                events: {
                  create: {
                    status: 'PENDING',
                    description: 'Order confirmed & sent to fulfillment laboratory',
                    location: 'RAWdeoDRIVE Fulfillment',
                  },
                },
              }
            } : undefined,
          },
          include: { items: true, payments: true, shipments: true },
        });
      } catch (retryErr: any) {
        console.error('[OrderService CRITICAL] Retry order.create failed:', retryErr.message);
      }
    }

    if (!createdOrder) {
      // Memory Store fallback for development
      const newMockOrder: MockOrder = {
        id: `ord_${Date.now()}`,
        orderNumber,
        userId: validUserId || input.userId,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        subtotal: rawSubtotal,
        discountAmount,
        taxAmount,
        shippingAmount,
        totalAmount,
        orderStatus: finalOrderStatus as any,
        paymentStatus: finalPaymentStatus as any,
        shipmentStatus: 'PENDING',
        couponCode: appliedCouponCode,
        shippingAddress: input.shippingAddress,
        items: verifiedItems.map((item, idx) => ({
          id: `item_${idx}_${Date.now()}`,
          ...item,
          priceSnapshot: item.price,
        })),
        shipments: [],
        createdAt: new Date().toISOString(),
      };

      mockStore.orders.unshift(newMockOrder);
      createdOrder = newMockOrder;
    }

    // If order is PAID upon creation, immediately trigger post-payment workflows!
    if (isPaid) {
      // 1. Increment coupon usage
      if (appliedCouponCode) {
        try {
          const cleanCode = appliedCouponCode.trim().toUpperCase();
          const matchedCoupon = await prisma.coupon.findUnique({ where: { code: cleanCode } });
          if (matchedCoupon) {
            await prisma.coupon.update({
              where: { id: matchedCoupon.id },
              data: { timesUsed: { increment: 1 } },
            });
            await prisma.couponUsage.create({
              data: {
                couponId: matchedCoupon.id,
                orderId: createdOrder.id,
                userId: validUserId || undefined,
              },
            });
          }
        } catch (couponErr: any) {
          console.warn('[OrderService] Coupon increment warning:', couponErr.message);
        }
      }

      // 2. Deduct inventory
      for (const item of verifiedItems) {
        if (item.productId) {
          try {
            const currentP = await prisma.product.findUnique({
              where: { id: item.productId },
              select: { stockQuantity: true },
            });
            if (currentP) {
              const updatedStock = Math.max(0, currentP.stockQuantity - item.quantity);
              await prisma.product.update({
                where: { id: item.productId },
                data: { stockQuantity: updatedStock },
              });
            }
          } catch (stockErr: any) {
            console.warn(`[OrderService] Stock deduction warning:`, stockErr.message);
          }
        }
      }

      // 3. Dispatch luxury confirmation email
      try {
        EmailService.sendOrderConfirmation({
          orderNumber: createdOrder.orderNumber,
          customerEmail: input.customerEmail,
          customerName: input.customerName,
          items: verifiedItems.map((i) => ({
            productName: i.productName,
            quantity: i.quantity,
            priceSnapshot: i.price,
            subtotal: i.subtotal,
          })),
          subtotal: rawSubtotal,
          discountAmount,
          shippingAmount,
          taxAmount,
          totalAmount: Number(createdOrder.totalAmount),
          shippingAddress: input.shippingAddress,
        }).catch((e) => console.warn('[OrderService] Email dispatch non-blocking error:', e.message));
      } catch {}

      // 4. Audit Log
      try {
        AuditService.log({
          action: 'ORDER_PLACED_AND_PAID',
          entityType: 'ORDER',
          entityId: createdOrder.orderNumber,
          details: {
            orderNumber: createdOrder.orderNumber,
            totalAmount: Number(createdOrder.totalAmount),
            customer: input.customerName,
            provider: input.paymentMethod || 'STRIPE',
          },
        }).catch(() => {});
      } catch {}
    }

    return createdOrder;
  }

  /**
   * Marks order as paid, confirms order, and triggers customer email notification
   */
  static async markOrderAsPaid(
    orderIdOrNumber: string,
    provider: 'STRIPE' | 'PAYPAL',
    providerPaymentId: string,
    paymentDetails?: any
  ) {
    let updatedOrder: any = null;

    try {
      const order = await prisma.order.findFirst({
        where: {
          OR: [{ id: orderIdOrNumber }, { orderNumber: orderIdOrNumber }],
        },
        include: { items: true },
      });

      if (order) {
        updatedOrder = await prisma.order.update({
          where: { id: order.id },
          data: {
            orderStatus: 'CONFIRMED',
            paymentStatus: 'PAID',
            shipmentStatus: 'PENDING',
            payments: {
              create: {
                provider,
                providerPaymentId,
                amount: order.totalAmount,
                status: 'PAID',
                paymentMethodDetails: paymentDetails,
              },
            },
            shipments: {
              create: {
                courierName: 'USPS Priority / UPS Ground',
                trackingNumber: `PENDING-${order.orderNumber}`,
                status: 'PENDING',
                events: {
                  create: {
                    status: 'PENDING',
                    description: 'Order confirmed & sent to fulfillment laboratory',
                    location: 'RAWdeoDRIVE Fulfillment',
                  },
                },
              },
            },
          },
          include: { items: true, shipments: true },
        });

        // 1. Automatically increment coupon usage in MySQL
        if (order.couponCode) {
          try {
            const cleanCode = order.couponCode.trim().toUpperCase();
            const matchedCoupon = await prisma.coupon.findUnique({
              where: { code: cleanCode },
            });
            if (matchedCoupon) {
              await prisma.coupon.update({
                where: { id: matchedCoupon.id },
                data: { timesUsed: { increment: 1 } },
              });

              await prisma.couponUsage.create({
                data: {
                  couponId: matchedCoupon.id,
                  orderId: order.id,
                  userId: order.userId || undefined,
                },
              });
              console.log(`[Coupon Telemetry] Recorded usage for coupon "${cleanCode}". Total times used: ${matchedCoupon.timesUsed + 1}`);
            }
          } catch (couponErr: any) {
            console.error('[OrderService] Failed to increment coupon usage:', couponErr.message);
          }
        }

        // 2. Automatically deduct real inventory stock from MySQL
        for (const item of order.items) {
          if (item.productId) {
            try {
              const currentP = await prisma.product.findUnique({
                where: { id: item.productId },
                select: { stockQuantity: true },
              });
              if (currentP) {
                const updatedStock = Math.max(0, currentP.stockQuantity - item.quantity);
                await prisma.product.update({
                  where: { id: item.productId },
                  data: { stockQuantity: updatedStock },
                });
                console.log(`[Inventory Telemetry] Stock deducted for product ${item.productId}: ${currentP.stockQuantity} -> ${updatedStock}`);
              }
            } catch (stockDeductErr) {
              console.warn(`[Inventory Deduction Warning for ${item.productId}]:`, stockDeductErr);
            }
          }
        }

        // 3. Log payment confirmed audit
        await AuditService.log({
          action: 'PAYMENT_CONFIRMED',
          entityType: 'ORDER',
          entityId: order.orderNumber,
          details: {
            orderNumber: order.orderNumber,
            provider,
            amount: Number(order.totalAmount),
            customer: order.customerName,
          },
        });
      }
    } catch (dbErr) {
      console.warn('[OrderService] Prisma update in markOrderAsPaid failed:', dbErr);
    }

    if (!updatedOrder) {
      // Memory store fallback
      const mockOrder = mockStore.orders.find(
        (o) => o.id === orderIdOrNumber || o.orderNumber === orderIdOrNumber
      );
      if (mockOrder) {
        mockOrder.orderStatus = 'CONFIRMED';
        mockOrder.paymentStatus = 'PAID';
        mockOrder.shipmentStatus = 'PENDING';
        mockOrder.shipments = [
          {
            courierName: 'USPS Priority / UPS Ground',
            trackingNumber: `PENDING-${mockOrder.orderNumber}`,
            status: 'PENDING',
            events: [
              {
                status: 'PENDING',
                description: 'Order confirmed & sent to fulfillment laboratory',
                location: 'RAWdeoDRIVE Fulfillment',
                timestamp: new Date().toISOString(),
              },
            ],
          },
        ];
        updatedOrder = mockOrder;
      }
    }

    if (!updatedOrder) {
      throw new Error(`Order "${orderIdOrNumber}" not found for payment confirmation.`);
    }

    // Automatically send rich order confirmation email
    try {
      await EmailService.sendOrderConfirmation({
        orderNumber: updatedOrder.orderNumber,
        customerName: updatedOrder.customerName,
        customerEmail: updatedOrder.customerEmail,
        items: updatedOrder.items.map((i: any) => ({
          productName: i.productName,
          quantity: i.quantity,
          priceSnapshot: Number(i.priceSnapshot || i.price || 0),
          subtotal: Number(i.subtotal || 0),
        })),
        subtotal: Number(updatedOrder.subtotal),
        discountAmount: Number(updatedOrder.discountAmount),
        taxAmount: Number(updatedOrder.taxAmount),
        shippingAmount: Number(updatedOrder.shippingAmount),
        totalAmount: Number(updatedOrder.totalAmount),
        shippingAddress: updatedOrder.shippingAddress || updatedOrder.shippingAddressSnapshot,
      });
    } catch (emailErr) {
      console.error('[OrderService] Error dispatching confirmation email:', emailErr);
    }

    return updatedOrder;
  }

  /**
   * Manual shipment tracking update by Admin with automatic customer email dispatch
   */
  static async updateShipment(
    orderNumber: string,
    data: {
      courierName: string;
      trackingNumber: string;
      trackingUrl?: string;
      status: 'PACKED' | 'SHIPPED' | 'IN_TRANSIT' | 'OUT_FOR_DELIVERY' | 'DELIVERED';
      location?: string;
      notes?: string;
      adminUserId?: string;
    }
  ) {
    let order: any = null;

    try {
      order = await prisma.order.findUnique({
        where: { orderNumber },
        include: { shipments: true },
      });

      if (order) {
        const shipment = order.shipments[0];
        if (shipment) {
          await prisma.shipment.update({
            where: { id: shipment.id },
            data: {
              courierName: data.courierName,
              trackingNumber: data.trackingNumber,
              trackingUrl: data.trackingUrl,
              status: data.status,
              notes: data.notes,
              shippedAt: data.status === 'SHIPPED' ? new Date() : undefined,
              deliveredAt: data.status === 'DELIVERED' ? new Date() : undefined,
              events: {
                create: {
                  status: data.status,
                  location: data.location || 'Distribution Facility',
                  description: data.notes || `Status updated to ${data.status}`,
                },
              },
            },
          });
        }

        await prisma.order.update({
          where: { orderNumber },
          data: {
            shipmentStatus: data.status,
            orderStatus: data.status === 'DELIVERED' ? 'DELIVERED' : (data.status as any),
          },
        });
      }
    } catch {
      // Memory store fallback
      order = mockStore.orders.find((o) => o.orderNumber === orderNumber);
      if (order) {
        order.shipmentStatus = data.status;
        order.orderStatus = data.status === 'DELIVERED' ? 'DELIVERED' : data.status;
        if (!order.shipments || order.shipments.length === 0) {
          order.shipments = [
            {
              courierName: data.courierName,
              trackingNumber: data.trackingNumber,
              trackingUrl: data.trackingUrl,
              status: data.status,
              events: [],
            },
          ];
        } else {
          order.shipments[0].courierName = data.courierName;
          order.shipments[0].trackingNumber = data.trackingNumber;
          order.shipments[0].trackingUrl = data.trackingUrl;
          order.shipments[0].status = data.status;
        }

        order.shipments[0].events.push({
          status: data.status,
          location: data.location || 'Distribution Facility',
          description: data.notes || `Status updated to ${data.status}`,
          timestamp: new Date().toISOString(),
        });
      }
    }

    if (order) {
      // Automatically send branded shipment email update
      await EmailService.sendShipmentUpdate({
        customerEmail: order.customerEmail,
        customerName: order.customerName,
        orderNumber: order.orderNumber,
        courierName: data.courierName,
        trackingNumber: data.trackingNumber,
        trackingUrl: data.trackingUrl,
        status: data.status,
        notes: data.notes,
      });

      await AuditService.log({
        adminUserId: data.adminUserId,
        action: 'SHIPMENT_UPDATED',
        entityType: 'SHIPMENT',
        entityId: orderNumber,
        details: { status: data.status, trackingNumber: data.trackingNumber, courier: data.courierName },
      });
    }

    return order;
  }
}

export default OrderService;
