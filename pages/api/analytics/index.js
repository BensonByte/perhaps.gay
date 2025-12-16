/**
 * @Author: BensonByte
 * @Date:   12/14/25 02:52:04 C4T
 * @Last Modified by:   BensonByte
 * @Last Modified time: 12/14/25 20:57:23 C0T
 */
import { db } from '@/lib/db';
import serverAuth from '@/lib/serverAuth';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);

    if (!currentUser) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { period = '30d', targetUserId } = req.query;

    // Determine if viewing own analytics or collaborator's
    let effectiveUserId = currentUser.id;

    if (targetUserId && targetUserId !== currentUser.id) {
      // Check if user is a collaborator on the target page
      const collaboration = await db.collaborator.findUnique({
        where: {
          pageOwnerId_collaboratorId: {
            pageOwnerId: targetUserId,
            collaboratorId: currentUser.id,
          },
        },
      });

      if (!collaboration) {
        return res.status(403).json({ error: 'You are not a collaborator on this page' });
      }

      effectiveUserId = targetUserId;
    }

    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    let groupByFormat = 'day';

    switch (period) {
      case '24h':
        startDate.setHours(now.getHours() - 24);
        groupByFormat = 'hour';
        break;
      case '7d':
        startDate.setDate(now.getDate() - 7);
        groupByFormat = 'day';
        break;
      case '30d':
        startDate.setDate(now.getDate() - 30);
        groupByFormat = 'day';
        break;
      case '90d':
        startDate.setDate(now.getDate() - 90);
        groupByFormat = 'week';
        break;
      default:
        startDate.setDate(now.getDate() - 30);
    }

    // Get all page views for the period
    const pageViews = await db.pageView.findMany({
      where: {
        userId: effectiveUserId,
        timestamp: {
          gte: startDate,
        },
      },
      orderBy: {
        timestamp: 'asc',
      },
    });

    // Get all link clicks for the period
    const linkClicks = await db.linkClick.findMany({
      where: {
        userId: effectiveUserId,
        timestamp: {
          gte: startDate,
        },
      },
      include: {
        link: {
          select: {
            id: true,
            title: true,
            url: true,
          },
        },
      },
      orderBy: {
        timestamp: 'asc',
      },
    });

    // Get user's links with click counts
    const links = await db.link.findMany({
      where: {
        userId: effectiveUserId,
        archived: false,
      },
      select: {
        id: true,
        title: true,
        url: true,
        clicks: true,
      },
      orderBy: {
        clicks: 'desc',
      },
      take: 10,
    });

    // Calculate stats
    const totalViews = pageViews.length;
    const totalClicks = linkClicks.length;
    const uniqueVisitors = new Set(
      pageViews.map((v) => v.ipAddress || 'unknown')
    ).size;

    // Get previous period for comparison
    const previousStart = new Date(startDate);
    const periodDays = Math.ceil((now - startDate) / (1000 * 60 * 60 * 24));
    previousStart.setDate(previousStart.getDate() - periodDays);

    const previousViews = await db.pageView.count({
      where: {
        userId: effectiveUserId,
        timestamp: {
          gte: previousStart,
          lt: startDate,
        },
      },
    });

    const previousClicks = await db.linkClick.count({
      where: {
        userId: effectiveUserId,
        timestamp: {
          gte: previousStart,
          lt: startDate,
        },
      },
    });

    // Calculate percentage changes
    const viewsChange =
      previousViews > 0
        ? Math.round(((totalViews - previousViews) / previousViews) * 100)
        : totalViews > 0
        ? 100
        : 0;
    const clicksChange =
      previousClicks > 0
        ? Math.round(((totalClicks - previousClicks) / previousClicks) * 100)
        : totalClicks > 0
        ? 100
        : 0;

    // Group views by time period
    const viewsByTime = groupByTimePeriod(
      pageViews,
      groupByFormat,
      startDate,
      now
    );
    const clicksByTime = groupByTimePeriod(
      linkClicks,
      groupByFormat,
      startDate,
      now
    );

    // Aggregate by country
    const countryCounts = {};
    pageViews.forEach((view) => {
      const country = view.country || 'Unknown';
      countryCounts[country] = (countryCounts[country] || 0) + 1;
    });
    const topCountries = Object.entries(countryCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([country, count]) => ({
        country,
        count,
        percentage: totalViews > 0 ? Math.round((count / totalViews) * 100) : 0,
      }));

    // Aggregate by device
    const deviceCounts = {};
    pageViews.forEach((view) => {
      const device = view.device || 'Unknown';
      deviceCounts[device] = (deviceCounts[device] || 0) + 1;
    });
    const devices = Object.entries(deviceCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([device, count]) => ({
        device,
        count,
        percentage: totalViews > 0 ? Math.round((count / totalViews) * 100) : 0,
      }));

    // Aggregate by browser
    const browserCounts = {};
    pageViews.forEach((view) => {
      const browser = view.browser || 'Unknown';
      browserCounts[browser] = (browserCounts[browser] || 0) + 1;
    });
    const browsers = Object.entries(browserCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([browser, count]) => ({
        browser,
        count,
        percentage: totalViews > 0 ? Math.round((count / totalViews) * 100) : 0,
      }));

    // Aggregate by referrer
    const referrerCounts = {};
    pageViews.forEach((view) => {
      const referrer = view.referrer ? getDomain(view.referrer) : 'Direct';
      referrerCounts[referrer] = (referrerCounts[referrer] || 0) + 1;
    });
    const topReferrers = Object.entries(referrerCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([referrer, count]) => ({
        referrer,
        count,
        percentage: totalViews > 0 ? Math.round((count / totalViews) * 100) : 0,
      }));

    // Top links by clicks in period
    const linkClickCounts = {};
    linkClicks.forEach((click) => {
      if (click.link) {
        const key = click.link.id;
        if (!linkClickCounts[key]) {
          linkClickCounts[key] = {
            id: click.link.id,
            title: click.link.title,
            url: click.link.url,
            count: 0,
          };
        }
        linkClickCounts[key].count++;
      }
    });
    const topLinksByPeriod = Object.values(linkClickCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return res.status(200).json({
      stats: {
        totalViews,
        totalClicks,
        uniqueVisitors,
        viewsChange,
        clicksChange,
      },
      viewsByTime,
      clicksByTime,
      topCountries,
      devices,
      browsers,
      topReferrers,
      topLinks: links.slice(0, 5),
      topLinksByPeriod,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return res.status(500).json({ error: 'Failed to fetch analytics' });
  }
}

function groupByTimePeriod(items, format, startDate, endDate) {
  const grouped = {};

  // Initialize all time slots with 0
  const slots = getTimeSlots(format, startDate, endDate);
  slots.forEach((slot) => {
    grouped[slot] = 0;
  });

  // Count items per slot
  items.forEach((item) => {
    const key = formatTimestamp(item.timestamp, format);
    if (grouped.hasOwnProperty(key)) {
      grouped[key]++;
    }
  });

  return Object.entries(grouped).map(([label, count]) => ({
    label,
    count,
  }));
}

function getTimeSlots(format, startDate, endDate) {
  const slots = [];
  const current = new Date(startDate);

  while (current <= endDate) {
    slots.push(formatTimestamp(current, format));

    if (format === 'hour') {
      current.setHours(current.getHours() + 1);
    } else if (format === 'day') {
      current.setDate(current.getDate() + 1);
    } else if (format === 'week') {
      current.setDate(current.getDate() + 7);
    }
  }

  return slots;
}

function formatTimestamp(date, format) {
  const d = new Date(date);

  if (format === 'hour') {
    return d.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
  } else if (format === 'day') {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } else if (format === 'week') {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function getDomain(url) {
  try {
    const hostname = new URL(url).hostname;
    return hostname.replace('www.', '');
  } catch {
    return url;
  }
}
