import { test } from "node:test";
import assert from "node:assert/strict";
import puppeteer from "puppeteer-extra";
import scrape, { getReviews, parseJsonp, extractDataFromApiResponse, buildProductJson } from "../../index.js";
import { get } from "../../src/reviews.js";
import * as parsers from "../../src/parsers.js";
import * as transform from "../../src/transform.js";

test("the public entry exposes the helpers used by the crawler", () => {
  assert.equal(getReviews, get);
  assert.equal(parseJsonp, parsers.parseJsonp);
  assert.equal(extractDataFromApiResponse, parsers.extractDataFromApiResponse);
  assert.equal(buildProductJson, transform.buildProductJson);
});

test("the default scraper still rejects a missing product ID before launching a browser", async () => {
  await assert.rejects(scrape(), /valid product id/);
});

test("explicitly requesting zero reviews skips feedback requests", async t => {
  const page = { on() {}, goto: async () => {}, evaluate: async () => ({ feedbackComponent: { totalValidNum: 25 } }) };
  t.mock.method(puppeteer, "launch", async () => ({ newPage: async () => page, close: async () => {} }));
  const fetch = t.mock.method(globalThis, "fetch", async () => ({ ok: false }));
  const product = await scrape("fixture", { reviewsCount: 0 });
  assert.deepEqual(product.reviews, []);
  assert.equal(fetch.mock.callCount(), 0);
});
