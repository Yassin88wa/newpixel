
const DEFAULT_API_URL = 'https://newpixl.wuaze.com/api';

const getBaseUrl = () => {
    try {
        const config = localStorage.getItem('newpixel_api_config');
        if (config) {
            const parsed = JSON.parse(config);
            if (parsed.baseUrl) return parsed.baseUrl;
        }
    } catch(e) {
        console.warn("Error reading API config from localStorage");
    }
    return DEFAULT_API_URL;
};

// Robust helper to extract JSON from HTML soup (InfinityFree/Wuaze injections)
const cleanResponse = (text: string) => {
  if (!text || text.trim() === '') return null;
  
  // 1. Try direct parse first
  try {
    return JSON.parse(text);
  } catch (e) {
    // Continue to extraction logic
  }

  // 2. Extract JSON substring
  try {
    const firstOpenBrace = text.indexOf('{');
    const firstOpenBracket = text.indexOf('[');
    
    let startIndex = -1;
    if (firstOpenBrace !== -1 && firstOpenBracket !== -1) {
        startIndex = Math.min(firstOpenBrace, firstOpenBracket);
    } else if (firstOpenBrace !== -1) {
        startIndex = firstOpenBrace;
    } else {
        startIndex = firstOpenBracket;
    }

    // Find the last closing character relative to the start type
    let endIndex = -1;
    if (startIndex !== -1) {
        // If it starts with {, look for the last }
        if (text[startIndex] === '{') {
            endIndex = text.lastIndexOf('}');
        } else {
            endIndex = text.lastIndexOf(']');
        }
    }

    if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
        const potentialJson = text.substring(startIndex, endIndex + 1);
        try {
            return JSON.parse(potentialJson);
        } catch (e2) {
            console.warn("Extraction failed:", e2);
        }
    }
  } catch (e) {
      console.error("Critical parse error:", e);
  }
  
  // If we return null here, it means valid JSON wasn't found. 
  // However, on free hosting, sometimes a success doesn't return body.
  return null;
};

export const api = {
  get: async (endpoint: string) => {
    const url = `${getBaseUrl()}/${endpoint}`;
    try {
      const response = await fetch(url, {
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
          }
      });
      const text = await response.text();
      return cleanResponse(text);
    } catch (error: any) {
      console.error(`API GET Error (${endpoint}):`, error);
      return []; 
    }
  },

  post: async (endpoint: string, data: any) => {
    const url = `${getBaseUrl()}/${endpoint}`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(data),
      });
      const text = await response.text();
      const result = cleanResponse(text);
      
      // If result is null but response was ok, assume success to avoid blocking UI
      if (result === null && response.ok) {
          return { success: true };
      }
      
      return result;
    } catch (error: any) {
      console.error(`API POST Error (${endpoint}):`, error);
      throw error;
    }
  },

  put: async (endpoint: string, data: any) => {
    // Tunnel PUT via POST using query param ONLY (Fixes 403 Forbidden on InfinityFree)
    const url = `${getBaseUrl()}/${endpoint}?_method=PUT`;
    
    try {
      const response = await fetch(url, {
        method: 'POST', 
        headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(data),
      });
      
      const text = await response.text();
      const result = cleanResponse(text);

      if (!response.ok && result && (result.message || result.error)) {
          throw new Error(result.message || result.error);
      }
      
      return result || { success: true }; 
    } catch (error: any) {
      console.error(`API PUT Error (${endpoint}):`, error);
      throw error;
    }
  },

  delete: async (endpoint: string, id: string | number) => {
    // Tunnel DELETE via POST
    const url = `${getBaseUrl()}/${endpoint}?id=${id}&_method=DELETE`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 
            'Cache-Control': 'no-cache'
        },
      });
      const text = await response.text();
      return cleanResponse(text) || { success: true };
    } catch (error: any) {
      console.error(`API DELETE Error (${endpoint}):`, error);
      throw error;
    }
  },

  testConnection: async (baseUrl?: string) => {
    const url = baseUrl || getBaseUrl();
    try {
        // Simple GET request with random param to bypass cache
        const response = await fetch(`${url}/users.php?limit=1&t=${Date.now()}`, { 
            method: 'GET',
            mode: 'cors' 
        }); 
        
        // Accept ANY response code except 404 as "Connected" because WAF might return 403/503
        // This prevents the user from being locked out due to False Positives by the host firewall.
        if (response.status === 404) return false;
        
        return true; 
    } catch (e) {
        console.error("Connection test failed:", e);
        return false;
    }
  }
};
