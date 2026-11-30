const test = require("node:test");
const assert = require("node:assert/strict");
const { validationResult } = require("express-validator");
const Service = require("../models/serviceModel");
const { priceValidation } = require("../utils/validator/serviceValidation");

const validatePrice = async (required, price) => {
  const req = {
    body: price === undefined ? {} : { price: String(price) },
  };
  await priceValidation(required).run(req);
  return validationResult(req).array();
};

test("service creation rejects zero and negative prices with a clear message", async () => {
  for (const price of [0, -1]) {
    const errors = await validatePrice(true, price);
    assert.equal(errors[0]?.msg, "سعر الخدمة يجب أن يكون أكبر من صفر");
  }
});

test("service updates reject zero and negative prices with a clear message", async () => {
  for (const price of [0, -1]) {
    const errors = await validatePrice(false, price);
    assert.equal(errors[0]?.msg, "سعر الخدمة يجب أن يكون أكبر من صفر");
  }
});

test("service price validation accepts positive prices and omitted update prices", async () => {
  assert.deepEqual(await validatePrice(true, 0.01), []);
  assert.deepEqual(await validatePrice(false, 0.01), []);
  assert.deepEqual(await validatePrice(false), []);
});

test("service model rejects zero or negative prices outside the request validators", async () => {
  for (const price of [0, -1]) {
    const service = new Service({
      name: "Test service",
      description: "Test description",
      price,
      minQuantity: 1,
      image: "https://example.com/image.jpg",
    });

    await assert.rejects(service.validate(), (error) => {
      assert.equal(
        error.errors.price.message,
        "سعر الخدمة يجب أن يكون أكبر من صفر",
      );
      return true;
    });
  }
});
