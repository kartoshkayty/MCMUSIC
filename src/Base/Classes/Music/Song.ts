import { SongOptions } from "../../Interfaces/Music/SongOptions";

class Song implements SongOptions {
  public title: string;
  public customerId: string;
  public thumbnailUrl: string;
  public duration: string;
  public trackId: string;
  public albumId: string;

  constructor({
    title,
    customerId,
    thumbnailUrl,
    duration,
    trackId,
    albumId,
  }: SongOptions) {
    this.title = title;
    this.customerId = customerId;
    this.thumbnailUrl = thumbnailUrl;
    this.duration = duration;
    this.trackId = trackId;
    this.albumId = albumId;
  }
}

export { Song };
