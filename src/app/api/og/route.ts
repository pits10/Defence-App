import { NextRequest, NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import { OGPData } from '@/lib/types';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json(
      { error: 'URL parameter is required' },
      { status: 400 }
    );
  }

  // Validate URL
  try {
    new URL(url);
  } catch {
    return NextResponse.json(
      { error: 'Invalid URL format' },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; DefensePulse/1.0; +https://defensepulse.app)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch URL: ${response.status}` },
        { status: 502 }
      );
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) {
      return NextResponse.json(
        { error: 'URL does not return HTML content' },
        { status: 400 }
      );
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Extract OGP data
    const ogpData: OGPData = {
      title: null,
      siteName: null,
      image: null,
      description: null,
      publishedAt: null,
    };

    // Title: og:title > twitter:title > <title>
    ogpData.title =
      $('meta[property="og:title"]').attr('content') ||
      $('meta[name="twitter:title"]').attr('content') ||
      $('title').text() ||
      null;

    // Site name: og:site_name > domain extraction
    ogpData.siteName =
      $('meta[property="og:site_name"]').attr('content') ||
      (() => {
        try {
          const hostname = new URL(url).hostname;
          return hostname.replace(/^www\./, '');
        } catch {
          return null;
        }
      })();

    // Image: og:image > twitter:image
    const imageUrl =
      $('meta[property="og:image"]').attr('content') ||
      $('meta[name="twitter:image"]').attr('content') ||
      null;

    // Convert relative URLs to absolute
    if (imageUrl) {
      try {
        ogpData.image = new URL(imageUrl, url).href;
      } catch {
        ogpData.image = imageUrl;
      }
    }

    // Description: og:description > meta description
    ogpData.description =
      $('meta[property="og:description"]').attr('content') ||
      $('meta[name="description"]').attr('content') ||
      null;

    // Published date: various meta tags
    ogpData.publishedAt =
      $('meta[property="article:published_time"]').attr('content') ||
      $('meta[name="date"]').attr('content') ||
      $('meta[name="DC.date.issued"]').attr('content') ||
      $('time[datetime]').first().attr('datetime') ||
      null;

    // Validate publishedAt is a valid date
    if (ogpData.publishedAt) {
      const date = new Date(ogpData.publishedAt);
      if (isNaN(date.getTime())) {
        ogpData.publishedAt = null;
      } else {
        ogpData.publishedAt = date.toISOString();
      }
    }

    // Trim strings
    if (ogpData.title) ogpData.title = ogpData.title.trim();
    if (ogpData.siteName) ogpData.siteName = ogpData.siteName.trim();
    if (ogpData.description) ogpData.description = ogpData.description.trim();

    return NextResponse.json(ogpData);
  } catch (error) {
    console.error('OGP fetch error:', error);

    if (error instanceof Error) {
      if (error.name === 'TimeoutError' || error.name === 'AbortError') {
        return NextResponse.json(
          { error: 'Request timeout' },
          { status: 504 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to fetch OGP data' },
      { status: 500 }
    );
  }
}
