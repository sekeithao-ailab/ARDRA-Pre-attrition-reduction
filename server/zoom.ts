/**
 * Zoom API Integration for ARDRA
 * Handles Server-to-Server OAuth and meeting creation
 */

interface ZoomTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface ZoomMeetingSettings {
  auto_recording?: "cloud" | "local" | "none";
  participants_video?: boolean;
  host_video?: boolean;
  join_before_host?: boolean;
  mute_upon_entry?: boolean;
  waiting_room?: boolean;
}

interface ZoomMeetingRequest {
  topic: string;
  type?: number; // 2 = scheduled meeting
  start_time: string; // ISO 8601 format
  duration: number; // in minutes
  timezone?: string;
  settings?: ZoomMeetingSettings;
}

interface ZoomMeetingResponse {
  id: number;
  uuid: string;
  host_id: string;
  topic: string;
  type: number;
  start_time: string;
  duration: number;
  timezone: string;
  join_url: string;
  start_url: string;
  password?: string;
}

// Token cache
let cachedToken: string | null = null;
let tokenExpiresAt: number = 0;

/**
 * Get Zoom access token using Server-to-Server OAuth
 * Caches token and refreshes when expired
 */
export async function getZoomAccessToken(): Promise<string> {
  const accountId = process.env.ZOOM_ACCOUNT_ID;
  const clientId = process.env.ZOOM_CLIENT_ID;
  const clientSecret = process.env.ZOOM_CLIENT_SECRET;

  if (!accountId || !clientId || !clientSecret) {
    throw new Error("Zoom credentials not configured. Set ZOOM_ACCOUNT_ID, ZOOM_CLIENT_ID, and ZOOM_CLIENT_SECRET.");
  }

  // Check if we have a valid cached token (with 60s buffer)
  const now = Date.now();
  if (cachedToken && tokenExpiresAt > now + 60000) {
    return cachedToken;
  }

  // Fetch new token
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  
  const response = await fetch(
    `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${accountId}`,
    {
      method: "POST",
      headers: {
        "Authorization": `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded"
      }
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error("[Zoom] Token fetch failed:", response.status, errorText);
    throw new Error(`Failed to get Zoom access token: ${response.status}`);
  }

  const data: ZoomTokenResponse = await response.json();
  
  cachedToken = data.access_token;
  tokenExpiresAt = now + (data.expires_in * 1000);
  
  console.log("[Zoom] Access token refreshed, expires in", data.expires_in, "seconds");
  
  return cachedToken;
}

/**
 * Create a Zoom meeting
 */
export async function createZoomMeeting(
  userId: string = "me",
  meeting: ZoomMeetingRequest
): Promise<ZoomMeetingResponse> {
  const baseUrl = process.env.ZOOM_BASE_URL || "https://api.zoom.us/v2";
  
  const makeRequest = async (token: string): Promise<Response> => {
    return fetch(`${baseUrl}/users/${userId}/meetings`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        topic: meeting.topic,
        type: meeting.type || 2, // Scheduled meeting
        start_time: meeting.start_time,
        duration: meeting.duration,
        timezone: meeting.timezone || "America/New_York",
        settings: {
          auto_recording: meeting.settings?.auto_recording || "cloud",
          participants_video: meeting.settings?.participants_video ?? false,
          host_video: meeting.settings?.host_video ?? true,
          join_before_host: meeting.settings?.join_before_host ?? false,
          mute_upon_entry: meeting.settings?.mute_upon_entry ?? true,
          waiting_room: meeting.settings?.waiting_room ?? true,
          ...meeting.settings
        }
      })
    });
  };

  let token = await getZoomAccessToken();
  let response = await makeRequest(token);

  // If 401, refresh token and retry once
  if (response.status === 401) {
    console.log("[Zoom] Token expired, refreshing...");
    cachedToken = null;
    tokenExpiresAt = 0;
    token = await getZoomAccessToken();
    response = await makeRequest(token);
  }

  if (!response.ok) {
    const errorText = await response.text();
    console.error("[Zoom] Meeting creation failed:", response.status, errorText);
    throw new Error(`Failed to create Zoom meeting: ${response.status} - ${errorText}`);
  }

  const data: ZoomMeetingResponse = await response.json();
  
  console.log("[Zoom] Meeting created:", data.id, data.topic);
  
  return data;
}

/**
 * Create an ARDRA cohort meeting with standard settings
 */
export async function createCohortMeeting(
  cohortId: string,
  cohortType: string,
  startTime: Date,
  duration: number = 30,
  coachUserId?: string
): Promise<{
  meetingId: string;
  joinUrl: string;
  startUrl: string;
  startTime: string;
  duration: number;
  topic: string;
}> {
  const topic = `ARDRA ${cohortType} - Cohort ${cohortId}`;
  
  const meeting = await createZoomMeeting(coachUserId || "me", {
    topic,
    type: 2,
    start_time: startTime.toISOString(),
    duration,
    settings: {
      auto_recording: "cloud",
      participants_video: false,
      host_video: true,
      mute_upon_entry: true,
      waiting_room: true
    }
  });

  return {
    meetingId: String(meeting.id),
    joinUrl: meeting.join_url,
    startUrl: meeting.start_url,
    startTime: meeting.start_time,
    duration: meeting.duration,
    topic: meeting.topic
  };
}

/**
 * Check if Zoom integration is enabled
 */
export function isZoomEnabled(): boolean {
  return !!(
    process.env.ZOOM_ACCOUNT_ID &&
    process.env.ZOOM_CLIENT_ID &&
    process.env.ZOOM_CLIENT_SECRET
  );
}
