import { Headers } from "request";
import { Cookie } from "../../Classes/Other/Cookie";

interface YMusicOptions {
  session_id: string;
}

interface GetTrackUrlOptions {
  trackId: string;
  albumId: string;
}

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface MakeRequestOptions {
  url: string;
  method: Method;
  headers: Headers;
  cookies: Cookie[];
  authorization: boolean;
}

interface ParseCookieOptions {
  cookies: Cookie[];
  authorization: boolean;
}

interface TrackAPIResponse {
  codec: string;
  bitrate: number;
  src: string;
  gain: boolean;
  preview: boolean;
}

interface StorageAPIResponse {
  s: string;
  ts: string;
  path: string;
  host: string;
}

interface Cover {
  type: string;
  uri: string;
  prefix: string;
}

interface Artist {
  id: number;
  name: string;
  various: boolean;
  composer: boolean;
  available: boolean;
  cover: Cover;
  genres: any[];
  disclaimers: any[];
}

interface Album {
  id: number;
  title: string;
  metaType: string;
  year: number;
  releaseDate: string;
}

interface Track {
  id: number;
  title: string;
  durationMs: number;
  artists: Artist[];
  albums: Album[];
  coverUri: string;
}

interface Lyric {
  majorId: number;
  majorName: string;
  writers: string;
  fullLyrics: string;
}

interface GetTrackUrlResponse {
  track: Track;
  lyricsAvailable: boolean;
  lyric: Lyric[];
}

interface Tracks {
  items: Track[];
  total: number;
  perPage: number;
  order: number;
}

export {
  YMusicOptions,
  GetTrackUrlOptions,
  MakeRequestOptions,
  ParseCookieOptions,
  TrackAPIResponse,
  StorageAPIResponse,
  Track,
  Tracks,
  GetTrackUrlResponse,
};
