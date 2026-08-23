const assert = require('assert');

console.log('🧪 Running RAWdeoDRIVE™ Commerce Calculation & Security Test Suite...\n');

// 1. Test Price & Subtotal Calculation
function calculateCartSubtotal(items) {
  return Number(
    items
      .reduce((sum, item) => sum + (item.salePrice || item.price) * item.quantity, 0)
      .toFixed(2)
  );
}

const testItems = [
  { price: 48.0, salePrice: 42.0, quantity: 2 }, // S3X Cophee: $84.00
  { price: 52.0, salePrice: 45.0, quantity: 1 }, // Primus Cophee: $45.00
];

const subtotal = calculateCartSubtotal(testItems);
assert.strictEqual(subtotal, 129.0, 'Subtotal should be $129.00');
console.log('✅ Test 1: Cart Subtotal Calculation Passed ($129.00)');

// 2. Test Percentage Coupon with Max Cap
function applyPercentageCoupon(subtotal, percent, maxCap) {
  let discount = (subtotal * percent) / 100;
  if (maxCap && discount > maxCap) {
    discount = maxCap;
  }
  return Number(discount.toFixed(2));
}

// 15% of $129 is $19.35 (below $30 cap)
const discount1 = applyPercentageCoupon(129.0, 15, 30.0);
assert.strictEqual(discount1, 19.35, 'Discount should be $19.35');
console.log('✅ Test 2: Percentage Coupon Calculation Passed ($19.35)');

// 15% of $300 is $45.00 -> should cap at $30.00
const discountCapped = applyPercentageCoupon(300.0, 15, 30.0);
assert.strictEqual(discountCapped, 30.0, 'Discount should be capped at $30.00');
console.log('✅ Test 3: Percentage Coupon Maximum Cap Passed ($30.00)');

// 3. Test Free Shipping Threshold ($75.00 USD)
function calculateShipping(subtotalAfterDiscount, threshold = 75.0, baseRate = 7.95) {
  if (subtotalAfterDiscount >= threshold) {
    return 0.0;
  }
  return baseRate;
}

const freeShip = calculateShipping(109.65); // $129 - $19.35 = $109.65 >= $75
assert.strictEqual(freeShip, 0.0, 'Shipping should be $0.00 for orders >= $75');
console.log('✅ Test 4: Complimentary USA Shipping Threshold Passed ($0.00)');

const standardShip = calculateShipping(42.0); // $42 < $75
assert.strictEqual(standardShip, 7.95, 'Shipping should be $7.95 for orders < $75');
console.log('✅ Test 5: Standard Domestic Flat Shipping Rate Passed ($7.95)');

// 4. Test 8.0% US Sales Tax Calculation
function calculateTax(subtotalAfterDiscount, rate = 8.0) {
  return Number(((subtotalAfterDiscount * rate) / 100).toFixed(2));
}

const tax = calculateTax(109.65, 8.0);
assert.strictEqual(tax, 8.77, 'Tax on $109.65 at 8% should be $8.77');
console.log('✅ Test 6: Dynamic US Sales Tax Calculation Passed ($8.77)');

// 5. Test Final Order Total Calculation
const finalTotal = Number((109.65 + freeShip + tax).toFixed(2));
assert.strictEqual(finalTotal, 118.42, 'Final total should equal $118.42');
console.log('✅ Test 7: Full Order Financial Reconcilation Passed ($118.42)');

// 6. Test Order Number Format
function generateOrderNumber() {
  const year = new Date().getFullYear();
  const randomSuffix = Math.floor(100000 + Math.random() * 900000);
  return `RDD-${year}-${randomSuffix}`;
}

const orderNum = generateOrderNumber();
assert.match(orderNum, /^RDD-202[0-9]-[0-9]{6}$/, 'Order number must match RDD-YYYY-XXXXXX format');
console.log(`✅ Test 8: Order Reference Generation Passed (${orderNum})`);

// 7. Test Strict NO COD Policy
const allowedPaymentMethods = ['STRIPE', 'PAYPAL'];
function isPaymentMethodAllowed(method) {
  return allowedPaymentMethods.includes(method);
}

assert.strictEqual(isPaymentMethodAllowed('COD'), false, 'Cash on delivery MUST NOT be allowed');
assert.strictEqual(isPaymentMethodAllowed('STRIPE'), true, 'Stripe is allowed');
assert.strictEqual(isPaymentMethodAllowed('PAYPAL'), true, 'PayPal is allowed');
console.log('✅ Test 9: Strict NO Cash on Delivery (COD) Policy Passed');

console.log('\n🎉 ALL 9 COMMERCE CALCULATION & SECURITY TESTS PASSED SUCCESSFULLY!\n');
