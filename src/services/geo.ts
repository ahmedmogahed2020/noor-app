import { isNative } from './platform';

export class GeoError extends Error {}

/** يطلب إذن الموقع ويعيد الإحداثيات الحالية */
export async function getCurrentLocation(): Promise<{ lat: number; lng: number }> {
  const { Geolocation } = await import('@capacitor/geolocation');
  try {
    if (isNative()) {
      const perm = await Geolocation.checkPermissions();
      if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
        const req = await Geolocation.requestPermissions({ permissions: ['location', 'coarseLocation'] });
        if (req.location !== 'granted' && req.coarseLocation !== 'granted') {
          throw new GeoError('لم يتم منح إذن الوصول إلى الموقع. يمكنك تفعيله من إعدادات الجهاز أو اختيار مدينتك يدويًا.');
        }
      }
    } else if (!('geolocation' in navigator)) {
      throw new GeoError('المتصفح لا يدعم تحديد الموقع. اختر مدينتك يدويًا.');
    }
    const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 20000, maximumAge: 10 * 60 * 1000 });
    return { lat: Number(pos.coords.latitude.toFixed(4)), lng: Number(pos.coords.longitude.toFixed(4)) };
  } catch (e) {
    if (e instanceof GeoError) throw e;
    const msg = String((e as { message?: string })?.message ?? '').toLowerCase();
    if (msg.includes('denied') || msg.includes('permission'))
      throw new GeoError('تم رفض إذن الموقع. فعّله من إعدادات الجهاز أو اختر مدينتك يدويًا.');
    if (msg.includes('timeout'))
      throw new GeoError('انتهت مهلة تحديد الموقع. تأكد من تشغيل خدمة الموقع ثم حاول مجددًا.');
    throw new GeoError('تعذّر تحديد موقعك الحالي. تأكد من تشغيل خدمة الموقع أو اختر مدينتك يدويًا.');
  }
}
