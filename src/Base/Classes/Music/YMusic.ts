import request, { Response } from "request";
import {
  GetTrackUrlOptions,
  GetTrackUrlResponse,
  MakeRequestOptions,
  ParseCookieOptions,
  StorageAPIResponse,
  Track,
  TrackAPIResponse,
  Tracks,
  YMusicOptions,
} from "../../Interfaces/Music/YMusicOptions";
import { randomBytes } from "crypto";
import https from "node:https";
import { Readable } from "stream";

class YMusic {
  private session_id: string;

  constructor({ session_id }: YMusicOptions) {
    this.session_id = session_id;
  }

  public async search(rawQuery: string): Promise<{ tracks: Tracks }> {
    const query = encodeURI(rawQuery);

    const resultsRes = await this.makeRequest({
      url: `https://music.yandex.ru/handlers/music-search.jsx?text=${query}&type=tracks&ncrnd=${Math.random()}&clientNow=${new Date().getTime()}&lang=ru&external-domain=music.yandex.ru&overembed=false`,
      method: "GET",
      authorization: true,
      cookies: [],
      headers: {
        "X-Retpath-Y": "https%3A%2F%2Fmusic.yandex.ru%2Fhome",
      },
    });

    const resultsResBody = JSON.parse(resultsRes.body) as { tracks: Tracks };

    return resultsResBody;
  }

  public async getStream(url: string): Promise<Readable> {
    return new Promise((resolve) => {
      https.get(url, (response) => {
        const stream = new Readable();

        stream.wrap(response);

        resolve(stream);
      });
    });
  }

  public async getTrackInfo({
    trackId,
    albumId,
  }: GetTrackUrlOptions): Promise<GetTrackUrlResponse> {
    const response = await this.makeRequest({
      url: `https://music.yandex.ru/handlers/track.jsx?track=${trackId}:${albumId}&lang=ru&external-domain=music.yandex.ru&overembed=false&ncrnd=${Math.random()}`,
      method: "GET",
      authorization: true,
      cookies: [],
      headers: {},
    });

    const responseBody = JSON.parse(response.body) as GetTrackUrlResponse;

    return responseBody;
  }

  public async getTrackUrl({
    trackId,
    albumId,
  }: GetTrackUrlOptions): Promise<string> {
    const APIRes = await this.makeRequest({
      method: "GET",
      url: `https://music.yandex.ru/api/v2.1/handlers/track/${trackId}:${albumId}/web-home_new-search_suggest-album-main/download/m?hq=0&external-domain=music.yandex.ru&overembed=no&__t=${new Date().getTime()}`,
      authorization: true,
      headers: {
        "X-Retpath-Y": "https%3A%2F%2Fmusic.yandex.ru%2Fhome",
      },
      cookies: [],
    });

    const APIResBody = JSON.parse(APIRes.body) as TrackAPIResponse;

    const storageRes = await this.makeRequest({
      method: "GET",
      url: `https:${
        APIResBody.src
      }&format=json&external-domain=music.yandex.ru&overembed=no&__t=${new Date().getTime()}`,
      cookies: [],
      authorization: false,
      headers: {},
    });

    const storageResBody = JSON.parse(storageRes.body) as StorageAPIResponse;
    const randomString = randomBytes(16).toString("hex");

    const url = `https://${storageResBody.host}/get-mp3/${randomString}/${storageResBody.ts}${storageResBody.path}?track-id=${trackId}&play=false`;

    return url;
  }

  private async makeRequest({
    url,
    headers,
    cookies,
    authorization,
    method,
  }: MakeRequestOptions): Promise<Response> {
    return new Promise((resolve) => {
      const parsedCookies = this.parseCookie({ cookies, authorization });

      request(
        url,
        {
          method,
          headers: {
            ...headers,
            Cookie: parsedCookies,
          },
        },
        (_, response) => {
          resolve(response);
        },
      );
    });
  }

  private parseCookie({ cookies, authorization }: ParseCookieOptions): string {
    let finalCookies: string[] = [];

    for (const cookie of cookies) {
      finalCookies.push(`${cookie.name}=${cookie.value};`);
    }

    if (authorization) {
      finalCookies.push(`Session_id=${this.session_id};`);
    }

    return finalCookies.join(" ");
  }
}

export { YMusic };
