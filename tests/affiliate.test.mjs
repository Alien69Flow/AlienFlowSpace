import test from 'node:test';
import assert from 'node:assert/strict';
import { isAffiliateUrl, withAffiliate } from '../src/lib/affiliate.ts';

test('affiliate rule keeps AWS Braket and other non-affiliate links out of sponsored', () => {
  assert.equal(isAffiliateUrl('https://aws.amazon.com/braket/'), false);
  assert.equal(isAffiliateUrl('https://aws.amazon.com/es/braket/'), false);
  assert.equal(isAffiliateUrl('https://web3.bitget.com/'), false);
  assert.equal(isAffiliateUrl('https://newshare.bwb.global/'), false);
  assert.equal(isAffiliateUrl('https://crypto.com/onchain'), false);
  assert.equal(isAffiliateUrl('https://www.google.com/'), false);
});

test('affiliate rule keeps Amazon storefronts and existing partner programmes sponsored', () => {
  for (const url of [
    'https://www.amazon.com/dp/B000000001',
    'https://amazon.es/dp/B000000001',
    'https://amazon.co.uk/gp/product/B000000001',
    'https://amzn.to/example',
    'https://www.temu.com/goods.html',
    'https://printify.com/app/store',
    'https://www.printful.com/',
    'https://www.etsy.com/shop/example',
    'https://partner.bitget.com/bg/Alien',
    'https://crypto.com/app/una5xskncn',
    'https://try.elevenlabs.io/Alien',
    'https://www.coinbase.com/join/EC2PSZT?src',
  ]) {
    assert.equal(isAffiliateUrl(url), true, `${url} should be affiliate`);
  }
});

test('Amazon tag is never added to AWS Braket', () => {
  assert.equal(withAffiliate('https://aws.amazon.com/braket/'), 'https://aws.amazon.com/braket/');
});
