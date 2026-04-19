// lib/geolocation.js
import IPGeolocation from '@/models/IPGeolocation';
import dbConnect from '@/lib/db';

/**
 * Get client IP address from request headers
 */
export function getClientIP(req) {
  const forwarded = req.headers.get('x-forwarded-for');
  const realIP = req.headers.get('x-real-ip');
  const cfConnectingIP = req.headers.get('cf-connecting-ip'); // Cloudflare
  
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  if (realIP) {
    return realIP;
  }
  
  if (cfConnectingIP) {
    return cfConnectingIP;
  }
  
  return null;
}

/**
 * Get geolocation from IP with caching
 */
export async function getGeolocationFromIP(ip) {
  if (!ip || ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || ip.startsWith('10.')) {
      console.log('⚠️ Local IP detected, using fallback IP');

      ip = '8.8.8.8'; // Google DNS (safe public IP)
    }
    

  try {
    await dbConnect();

    // Check cache first
    const cached = await IPGeolocation.findOne({ 
      ip,
      expiresAt: { $gt: new Date() }
    });

    if (cached) {
      console.log('✅ Geolocation found in cache for IP:', ip);
      return {
        latitude: cached.latitude,
        longitude: cached.longitude,
        city: cached.city,
        region: cached.region,
        country: cached.country,
        country_code: cached.country_code,
        postal: cached.postal,
        timezone: cached.timezone,
        source: 'cache'
      };
    }

    // Cache miss - fetch from API
    console.log('📡 Fetching geolocation from API for IP:', ip);
    
    // Using ipapi.co (free tier: 30,000 requests/month, no API key required)
    const response = await fetch(`https://ipapi.co/${ip}/json/`, {
      headers: {
        'User-Agent': 'ReadX-Platform/1.0'
      }
    });

    if (!response.ok) {
      console.error('❌ Geolocation API error:', response.status);
      
      // Try fallback API: ip-api.com (free, 45 requests/min)
      const fallbackResponse = await fetch(`http://ip-api.com/json/${ip}`);
      
      if (fallbackResponse.ok) {
        const fallbackData = await fallbackResponse.json();
        
        if (fallbackData.status === 'success') {
          const geoData = {
            ip,
            latitude: fallbackData.lat,
            longitude: fallbackData.lon,
            city: fallbackData.city,
            region: fallbackData.regionName,
            country: fallbackData.country,
            country_code: fallbackData.countryCode,
            postal: fallbackData.zip,
            timezone: fallbackData.timezone
          };

          // Save to cache
          await IPGeolocation.findOneAndUpdate(
            { ip },
            geoData,
            { upsert: true, new: true }
          );

          console.log('✅ Geolocation cached from fallback API');
          return { ...geoData, source: 'api' };
        }
      }
      
      return null;
    }

    const data = await response.json();

    // Check for API errors
    if (data.error) {
      console.error('❌ Geolocation API error:', data.reason);
      return null;
    }

    // Validate data
    if (!data.latitude || !data.longitude) {
      console.error('❌ Invalid geolocation data received');
      return null;
    }

    const geoData = {
      ip,
      latitude: data.latitude,
      longitude: data.longitude,
      city: data.city,
      region: data.region,
      country: data.country_name,
      country_code: data.country_code,
      postal: data.postal,
      timezone: data.timezone
    };

    // Save to cache (MongoDB)
    await IPGeolocation.findOneAndUpdate(
      { ip },
      geoData,
      { upsert: true, new: true }
    );

    console.log('✅ Geolocation cached successfully');
    
    return { ...geoData, source: 'api' };

  } catch (error) {
    console.error('❌ Error fetching geolocation:', error);
    return null;
  }
}

/**
 * Calculate distance between two points using Haversine formula
 * Returns distance in meters
 */
export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}
