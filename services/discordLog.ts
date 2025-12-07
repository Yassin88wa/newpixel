
export const WEBHOOK_URL = "https://discord.com/api/webhooks/1443534752664522877/d66Ixz-8HzTv_v_Eq6P5f91WqxiD_CsWTjPf_e0CVk_rfSI2ZOAMazR52AN33Q8lDCKA";
export const USER_LOGS_WEBHOOK_URL = "https://discord.com/api/webhooks/1443538493052555310/4BfbWH4gwpsrZlfJ8gNSOMLPnjCyU8JDXVGY9_Jueq0RLTQx59DVWKAgGE9438K9vRoi";
export const LOGIN_WEBHOOK_URL = USER_LOGS_WEBHOOK_URL; 
export const QUIZ_WEBHOOK_URL = "https://discord.com/api/webhooks/1443539067080806452/HBwwAgSRPVI1MuFfjN5nUbFwcCcdyMYa2YeDuDGdqkck_r0ZAl0CcmNFcWiFNh7i43fV";

// New Specific Webhooks
export const MAINTENANCE_WEBHOOK_URL = "https://discord.com/api/webhooks/1443579302527369282/jGbduOpFoEO3co5KpcJ4jJG_bTZRCqZYiutaVQed22sfMyzTx9bh5TNDenpS6QngpyZY";
export const EDIT_WEBHOOK_URL = "https://discord.com/api/webhooks/1443579466826776709/_btfQkc6NEN8izld70PnXyzV58jfnYdPZNn7qHRjcW6_Zg2OOm3-YtZ7NuYvDrj9_qLj";
export const DELETE_WEBHOOK_URL = "https://discord.com/api/webhooks/1443579669185036348/ArL8v02G6tfCMQ7noLlnkZ__DFM9LncwOHpl8uCdjcDTdj2unvmHskOnvjTTmasO0DqF";

type LogType = 'info' | 'success' | 'warning' | 'error' | 'admin';

export const logToDiscord = async (
  title: string, 
  description: string, 
  type: LogType = 'info', 
  fields: { name: string; value: string; inline?: boolean }[] = [],
  targetWebhook?: string
) => {
  // Get Webhook from settings if changed, otherwise use default or target
  let webhook = targetWebhook || WEBHOOK_URL;
  
  if (!targetWebhook) {
      try {
          const settings = JSON.parse(localStorage.getItem('newpixel_settings') || '{}');
          if (settings.integration?.discordWebhook) {
              webhook = settings.integration.discordWebhook;
          }
      } catch (e) {
          console.error("Error reading settings", e);
      }
  }

  // Map types to Discord Colors (Decimal)
  const colors = {
      info: 3447003,      // Blue
      success: 3066993,   // Green
      warning: 16776960,  // Yellow
      error: 15158332,    // Red
      admin: 10181046     // Purple
  };

  const payload = {
      username: "NewPixel Logs",
      avatar_url: "https://cdn-icons-png.flaticon.com/512/906/906343.png",
      embeds: [
          {
              title: title,
              description: description,
              color: colors[type],
              fields: fields,
              footer: {
                  text: "NewPixel Dashboard System • " + new Date().toLocaleTimeString(),
              },
              timestamp: new Date().toISOString()
          }
      ]
  };

  try {
      await fetch(webhook, {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
      });
  } catch (error) {
      console.error("Failed to send log to Discord", error);
  }
};
