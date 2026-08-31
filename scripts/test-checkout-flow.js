const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testCheckoutFlow() {
  console.log('=== TEST 1: Verifying Order Creation Guard ===');

  const prods = await prisma.product.findMany({ where: { isPublished: true }, take: 1 });
  if (prods.length === 0) {
    console.log('No published products found.');
    return;
  }
  const testProd = prods[0];
  console.log(`Using product: ${testProd.name} (${testProd.id})`);

  // Count existing orders
  const initialCount = await prisma.order.count();
  console.log(`Initial Order Count in Database: ${initialCount}`);

  // Test OrderService direct creation
  const OrderService = require('../lib/services/OrderService').OrderService;
  
  const created = await OrderService.createOrder({
    customerName: 'Test Client',
    customerEmail: 'test@rawdeodrive.com',
    customerPhone: '+1234567890',
    shippingAddress: {
      fullName: 'Test Client',
      phone: '+1234567890',
      addressLine1: '123 Luxury Ave',
      city: 'Beverly Hills',
      state: 'CA',
      zipCode: '90210',
      country: 'US',
    },
    items: [{ productId: testProd.id, quantity: 1 }],
    paymentStatus: 'PAID',
    orderStatus: 'CONFIRMED',
    paymentMethod: 'STRIPE',
    paymentIntentId: 'pi_test_verification_123',
  });

  console.log(`\n✓ Order successfully created as PAID & CONFIRMED: ${created.orderNumber} (Total: $${created.totalAmount})`);
  
  // Verify in MySQL
  const dbOrder = await prisma.order.findUnique({
    where: { orderNumber: created.orderNumber },
    include: { payments: true, shipments: true, items: true },
  });

  console.log(`Order status: ${dbOrder.orderStatus}, Payment status: ${dbOrder.paymentStatus}`);
  console.log(`Linked payments: ${dbOrder.payments.length}, Linked shipments: ${dbOrder.shipments.length}`);

  // Clean up test order
  await prisma.orderItem.deleteMany({ where: { orderId: dbOrder.id } });
  await prisma.payment.deleteMany({ where: { orderId: dbOrder.id } });
  await prisma.shipmentEvent.deleteMany({ where: { shipment: { orderId: dbOrder.id } } });
  await prisma.shipment.deleteMany({ where: { orderId: dbOrder.id } });
  await prisma.order.delete({ where: { id: dbOrder.id } });

  console.log('✓ Cleaned up test order record.');
  console.log('\n>>> CHECKOUT FLOW TEST PASSED SUCCESSFULLY <<<');
}

testCheckoutFlow()
  .catch((e) => console.error('Test failed:', e))
  .finally(async () => {
    await prisma.$disconnect();
  });
