// app/api/geolocation/ip/route.js
import { getClientIP, getGeolocationFromIP } from '@/lib/IPGeolocation';

export async function GET(req) {
  try {
    const clientIP = getClientIP(req);
    
    if (!clientIP) {
      return Response.json({
        success: false,
        error: 'Could not determine client IP'
      }, { status: 400 });
    }

    const location = await getGeolocationFromIP(clientIP);
    
    if (!location) {
      return Response.json({
        success: false,
        error: 'Could not determine location from IP'
      }, { status: 404 });
    }

    return Response.json({
      success: true,
      location: {
        latitude: location.latitude,
        longitude: location.longitude,
        city: location.city,
        region: location.region,
        country: location.country,
        country_code: location.country_code,
        source: location.source
      }
    });
  } catch (error) {
    console.error('❌ IP Geolocation API error:', error);
    return Response.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
}
