// Centralized server-side configuration (never import in client components)

function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

export const serverConfig = {
  get sessionSecret(): string {
    const secret = process.env.SESSION_SECRET?.trim();
    if (secret && secret.length >= 32) {
      return secret;
    }
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'SESSION_SECRET environment variable must be set (min 32 chars) in production.'
      );
    }
    // Dev-only deterministic fallback so local dev never crashes if .env.local is missing
    return 'dev-only-insecure-session-secret-change-in-production-32chars';
  },

  get nocodbBaseUrl(): string {
    const url = process.env.NOCODB_BASE_URL?.trim();
    if (!url) {
      throw new Error('NOCODB_BASE_URL environment variable is not configured.');
    }
    return trimTrailingSlash(url);
  },

  get nocodbToken(): string {
    const token = process.env.NOCODB_TOKEN?.trim();
    if (!token) {
      throw new Error('NOCODB_TOKEN environment variable is not configured.');
    }
    return token;
  },

  tables: {
    get restaurants(): string {
      return process.env.NOCODB_TABLE_RESTAURANTS?.trim() || 'mnq99g2rb63ja4i';
    },
    get menu(): string {
      return process.env.NOCODB_TABLE_MENU?.trim() || 'mo1b63dokvbmjyg';
    },
    get orders(): string {
      return process.env.NOCODB_TABLE_ORDERS?.trim() || 'mni5io8ofzftnc4';
    },
    get reviews(): string {
      return process.env.NOCODB_TABLE_REVIEWS?.trim() || 'mqw391sapk15dji';
    },
    get loyalty(): string {
      return process.env.NOCODB_TABLE_LOYALTY?.trim() || 'mf6bfp23nt9wzdh';
    },
    get coupons(): string {
      return process.env.NOCODB_TABLE_COUPONS?.trim() || 'maodjecat9aqle6';
    },
    get leads(): string {
      return process.env.NOCODB_TABLE_LEADS?.trim() || 'mowwx61li7jbd83';
    },
  },

  n8n: {
    get baseUrl(): string {
      return trimTrailingSlash(
        process.env.N8N_WEBHOOK_BASE_URL?.trim() ||
          'https://n8n.srv821341.hstgr.cloud/webhook'
      );
    },
    webhookUrl(
      pathKey:
        | 'login'
        | 'createOrder'
        | 'updateStatus'
        | 'updateReward'
        | 'wifiLead'
        | 'aiFoodVision'
        | 'saveCardEmail'
        | 'cashierStamp'
    ): string {
      const pathMap = {
        login: process.env.N8N_LOGIN_WEBHOOK_PATH?.trim() || 'login-manager',
        createOrder:
          process.env.N8N_CREATE_ORDER_WEBHOOK_PATH?.trim() || 'create-table-order',
        updateStatus:
          process.env.N8N_UPDATE_STATUS_WEBHOOK_PATH?.trim() || 'update-order-status',
        updateReward:
          process.env.N8N_UPDATE_REWARD_WEBHOOK_PATH?.trim() || 'update-reward-v2',
        wifiLead:
          process.env.N8N_WIFI_LEAD_WEBHOOK_PATH?.trim() || 'save-wifi-lead-v2',
        aiFoodVision:
          process.env.N8N_AI_FOOD_VISION_WEBHOOK_PATH?.trim() || 'ai-food-vision-v4',
        saveCardEmail:
          process.env.N8N_SAVE_CARD_EMAIL_WEBHOOK_PATH?.trim() || 'save-card-email',
        cashierStamp:
          process.env.N8N_CASHIER_STAMP_WEBHOOK_PATH?.trim() || 'whatsapp-incoming-v3',
      };
      const cleanPath = pathMap[pathKey].replace(/^\/+/, '');
      return `${this.baseUrl}/${cleanPath}`;
    },
  },

  get defaultKdsPins(): Record<string, string> {
    const raw = process.env.DEFAULT_KDS_PINS_JSON?.trim();
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const result: Record<string, string> = {};
        for (const [k, v] of Object.entries(parsed)) {
          if (typeof v === 'string' || typeof v === 'number') {
            result[k.trim().toLowerCase()] = String(v).trim();
          }
        }
        return result;
      }
    } catch {
      console.error('[config] Invalid DEFAULT_KDS_PINS_JSON format');
    }
    return {};
  },

  get adminEmailDomains(): string[] {
    const raw = process.env.ADMIN_EMAIL_DOMAINS?.trim() || 'jdaproai.com';
    return raw
      .split(',')
      .map((d) => d.trim().toLowerCase())
      .filter(Boolean);
  },

  get ordersDbPath(): string | undefined {
    return process.env.ORDERS_DB_PATH?.trim() || undefined;
  },
};
