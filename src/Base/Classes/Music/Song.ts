import { SongOptions } from "../../Interfaces/Music/SongOptions";

class Song implements SongOptions {
  public title: string;
  public customerId: string;
  public thumbnailUrl: string;
  public duration: string;
  public url: string;

  constructor({ title, customerId, thumbnailUrl, duration, url }: SongOptions) {
    this.title = title;
    this.customerId = customerId;
    this.thumbnailUrl = thumbnailUrl;
    this.duration = duration;
    this.url = url;
  }
}

export { Song };
