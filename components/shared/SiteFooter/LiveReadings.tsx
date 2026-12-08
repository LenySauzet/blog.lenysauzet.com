'use client';

import { useSyncExternalStore } from 'react';

import siteConfig from '@/config/site';
import { browserName } from '@/lib/browser';

const PENDING = '-';

const pending = () => PENDING;

const unchanging = () => () => {};

const onEverySecond = (change: () => void) => {
  let timer = 0;
  const tick = () => {
    change();
    timer = window.setTimeout(tick, 1000 - (Date.now() % 1000));
  };
  timer = window.setTimeout(tick, 1000 - (Date.now() % 1000));
  return () => window.clearTimeout(timer);
};

const onResize = (change: () => void) => {
  window.addEventListener('resize', change);
  return () => window.removeEventListener('resize', change);
};

const currentSecond = () => Math.floor(Date.now() / 1000);

const time = new Intl.DateTimeFormat('en-GB', {
  hour: 'numeric',
  minute: '2-digit',
  second: '2-digit',
  timeZone: siteConfig.author.timeZone,
});

export function Clock() {
  const second = useSyncExternalStore(onEverySecond, currentSecond, () => null);
  return second === null ? PENDING : time.format(second * 1000);
}

export function Dimensions() {
  return useSyncExternalStore(onResize, () => `${window.innerWidth}x${window.innerHeight}`, pending);
}

export function Browser() {
  return useSyncExternalStore(unchanging, () => browserName(navigator.userAgent), pending);
}
