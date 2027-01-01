import { NextRequest, NextResponse } from 'next/server';
import { getMenuForInstance, MenuItem } from '../../order/[instance]/mockData';
import { serverConfig } from '@/lib/config';
import {
  StoreStatus,
  checkStoreOpenStatus,
  fetchNocoRecords,
  sanitizeInstanceName,
} from '@/lib/nocodb';

export const dynamic = 'force-dynamic';

// Category-specific service hours (e.g. Breakfast 08:00 - 11:00 at Riwaq)
function getCategoryServiceHours(
  instance: string,
  categoryId: string,
  timezone: string = 'Asia/Qatar'
): { isAvailable: boolean; serviceHours?: string } {
  if (!instance.includes('riwaq') && !instance.includes('qnl')) {
    return { isAvailable: true };
  }

  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const [rawH, currM] = formatter.format(new Date()).split(':').map(Number);
    const currH = rawH === 24 ? 0 : rawH;
    const currMin = currH * 60 + currM;

    if (categoryId === 'breakfast') {
      const isOpen = currMin >= 8 * 60 && currMin < 11 * 60;
      return { isAvailable: isOpen, serviceHours: isOpen ? undefined : '08:00 - 11:00 AM' };
    }

    if (categoryId === 'salads_wraps') {
      const isOpen = currMin >= 10 * 60 && currMin < 19 * 60;
      return {
        isAvailable: isOpen,
        serviceHours: isOpen ? undefined : 'Dès 10:00 / From 10:00',
      };
    }

    if (['appetizers', 'pizzas', 'mains', 'burgers_pasta'].includes(categoryId)) {
      const isOpen = currMin >= 11 * 60 && currMin < 19 * 60;
      return {
        isAvailable: isOpen,
        serviceHours: isOpen ? undefined : 'Dès 11:00 / From 11:00',
      };
    }

    return { isAvailable: true };
  } catch {
    return { isAvailable: true };
  }
}

// Dynamic menu API connected to NocoDB with local fallback
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const cleanInstance =
    sanitizeInstanceName(searchParams.get('instance')) || 'bos_cafe_moq';

  let storeStatus: StoreStatus = {
    isOpen: true,
    reason: 'open',
    message: 'Service ouvert',
    openingTime: '08:00',
    closingTime: '23:30',
    timezone: 'Asia/Qatar',
  };
  let restaurantInfo: Record<string, any> | null = null;

  try {
    // Fetch restaurant metadata and menu items in parallel for lower latency
    const [restRes, menuRes] = await Promise.all([
      fetchNocoRecords(serverConfig.tables.restaurants, {
        where: `(instance_name,eq,${cleanInstance})`,
        limit: 1,
      }),
      fetchNocoRecords(serverConfig.tables.menu, {
        where: `(instance_name,eq,${cleanInstance})`,
        limit: 100,
      }),
    ]);

    if (restRes.ok && restRes.records.length > 0) {
      const r = restRes.records[0];
      restaurantInfo = {
        name: r.restaurant_name,
        city: r.city,
        country: r.country,
        currency: r.currency,
        coverImage: r.cover_image,
        logoUrl: r.logo_url,
        primaryColor: r.primary_color,
      };
      storeStatus = checkStoreOpenStatus(
        r.is_accepting_orders,
        r.opening_time,
        r.closing_time,
        r.timezone || 'Asia/Qatar'
      );
    }

    if (menuRes.ok && menuRes.records.length > 0) {
      const localMenu = getMenuForInstance(cleanInstance);
      const localItemMap = new Map(localMenu.items.map((i) => [i.id, i]));

      const items: MenuItem[] = menuRes.records.map((row: any) => {
        const localItem = localItemMap.get(row.item_id);
        const catId = row.category || 'all';
        const catSchedule = getCategoryServiceHours(
          cleanInstance,
          catId,
          storeStatus.timezone
        );
        const rawAvailable = row.is_available !== 0 && row.is_available !== false;
        const isItemAvailable = rawAvailable && catSchedule.isAvailable;

        return {
          id: row.item_id || `item-${row.Id}`,
          categoryId: catId,
          name: {
            ar: row.name_ar || row.Title || '',
            fr: row.name_fr || row.Title || '',
            en: row.name_en || row.Title || '',
          },
          description: {
            ar: row.description_ar || '',
            fr: row.description_fr || '',
            en: row.description_en || '',
          },
          price: Number(row.price) || 0,
          image:
            row.image_url ||
            'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
          calories: Number(row.calories) || undefined,
          prepTime: row.prep_time || '3-5 min',
          isChefPick: row.is_chef_pick === 1 || row.is_chef_pick === true,
          isPopular: row.is_popular === 1 || row.is_popular === true,
          isAvailable: isItemAvailable,
          serviceHours: catSchedule.serviceHours,
          optionGroups: localItem?.optionGroups,
        };
      });

      return NextResponse.json(
        {
          success: true,
          source: 'nocodb_live',
          instance: cleanInstance,
          storeStatus,
          restaurant: restaurantInfo
            ? { ...localMenu.restaurantInfo, ...restaurantInfo, isOpen: storeStatus.isOpen }
            : localMenu.restaurantInfo,
          categories: localMenu.categories,
          total_items: items.length,
          items,
        },
        { headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    }
  } catch (error) {
    console.error('[api/menu] NocoDB fetch failed, falling back to local:', error);
  }

  // Local fallback if NocoDB is empty or unavailable
  const menuData = getMenuForInstance(cleanInstance);
  const itemsWithSchedule = menuData.items.map((item) => {
    const catSchedule = getCategoryServiceHours(
      cleanInstance,
      item.categoryId,
      storeStatus.timezone
    );
    return {
      ...item,
      isAvailable: item.isAvailable !== false && catSchedule.isAvailable,
      serviceHours: catSchedule.serviceHours,
    };
  });

  return NextResponse.json(
    {
      success: true,
      source: 'local_fallback',
      instance: cleanInstance,
      storeStatus,
      restaurant: restaurantInfo
        ? { ...menuData.restaurantInfo, ...restaurantInfo, isOpen: storeStatus.isOpen }
        : menuData.restaurantInfo,
      categories: menuData.categories,
      total_items: itemsWithSchedule.length,
      items: itemsWithSchedule,
    },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } }
  );
}
