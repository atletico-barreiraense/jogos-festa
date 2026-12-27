import { describe, expect, it } from 'vitest';
import { ehIphone, navegadorDeOutroApp } from './iphone';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36';

describe('iPhone', () => {
  it('reconhece iPhone e iPad, e não confunde com Mac ou Android', () => {
    expect(ehIphone(IPHONE, 'iPhone', 5)).toBe(true);
    expect(ehIphone(MAC, 'MacIntel', 5)).toBe(true);  // iPad
    expect(ehIphone(MAC, 'MacIntel', 0)).toBe(false); // Mac de verdade
    expect(ehIphone(ANDROID, 'Linux armv81', 5)).toBe(false);
  });
  it('reconhece o navegador de dentro de outros apps', () => {
    expect(navegadorDeOutroApp(IPHONE + ' Instagram 350.0')).toBe(true);
    expect(navegadorDeOutroApp(IPHONE)).toBe(false);
  });
});
