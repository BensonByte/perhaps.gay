import LRU from 'lru-cache';

export function rateLimit({ interval, uniqueTokenPerInterval = 500 }) {
  const tokenCache = new LRU({
    max: uniqueTokenPerInterval,
    ttl: interval,
  });

  return {
    check: (res, limit, token) =>
      new Promise((resolve, reject) => {
        const tokenCount = tokenCache.get(token) || [0];
        if (tokenCount[0] === 0) {
          tokenCache.set(token, tokenCount);
        }
        tokenCount[0] += 1;

        const currentUsage = tokenCount[0];
        const isRateLimited = currentUsage >= limit;
        res.setHeader('X-RateLimit-Limit', limit);
        res.setHeader(
          'X-RateLimit-Remaining',
          isRateLimited ? 0 : limit - currentUsage
        );
        res.setHeader(
          'X-RateLimit-Reset',
          new Date(Date.now() + interval).toISOString()
        );

        return isRateLimited ? reject() : resolve();
      }),
  };
}
